import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../src/models/User.js';
import { Workspace } from '../src/models/Workspace.js';
import { Project } from '../src/models/Project.js';
import { CapturedRequest } from '../src/models/CapturedRequest.js';
import { Scan } from '../src/models/Scan.js';
import { Report } from '../src/models/Report.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const users = await User.find();
    console.log(`Found ${users.length} users. Migrating...`);

    for (const user of users) {
      // Check if user already has a personal workspace
      let workspace = await Workspace.findOne({ 'members.user': user._id, name: `${user.username || 'Personal'} Workspace` });
      
      if (!workspace) {
        workspace = new Workspace({
          name: `${user.username || 'Personal'} Workspace`,
          description: 'Default personal workspace migrated from old schema.',
          members: [{
            user: user._id,
            role: 'owner'
          }]
        });
        await workspace.save();
        console.log(`Created workspace ${workspace.name} for user ${user._id}`);
      }

      // Update all projects previously owned by this user
      // Note: the schema previously used 'owner' instead of 'workspace', but mongoose will still let us query by owner if we disable strict mode, or we can use raw mongo collections.
      // To be safe against strict mode throwing errors since we removed 'owner' from the schema:
      const projectCollection = mongoose.connection.collection('projects');
      const pResult = await projectCollection.updateMany(
        { owner: user._id },
        { $set: { workspace: workspace._id }, $unset: { owner: "", collaborators: "" } }
      );
      console.log(`Updated ${pResult.modifiedCount} projects for ${user._id}`);

      // Update captured requests
      const requestCollection = mongoose.connection.collection('capturedrequests');
      const rResult = await requestCollection.updateMany(
        { user: user._id },
        { $set: { workspace: workspace._id }, $unset: { user: "" } }
      );
      console.log(`Updated ${rResult.modifiedCount} captured requests for ${user._id}`);

      // Update scans
      const scanCollection = mongoose.connection.collection('scans');
      const sResult = await scanCollection.updateMany(
        { createdBy: user._id },
        { $set: { workspace: workspace._id }, $unset: { createdBy: "" } }
      );
      console.log(`Updated ${sResult.modifiedCount} scans for ${user._id}`);

      // Update reports
      const reportCollection = mongoose.connection.collection('reports');
      const repResult = await reportCollection.updateMany(
        { generatedBy: user._id },
        { $set: { workspace: workspace._id }, $unset: { generatedBy: "" } }
      );
      console.log(`Updated ${repResult.modifiedCount} reports for ${user._id}`);
    }

    console.log('Migration complete.');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();

import { Project } from '../models/Project.js';
import { CapturedRequest } from '../models/CapturedRequest.js';
import { CapturedResponse } from '../models/CapturedResponse.js';
import { Scan } from '../models/Scan.js';
import { Report } from '../models/Report.js';

export class DashboardService {
  async getDashboardData(workspaceId) {
    const [projects, requests, scans, reports, recentProjects, recentScans, responses] = await Promise.all([
      Project.countDocuments({ workspace: workspaceId, status: 'active' }),
      CapturedRequest.countDocuments({ workspace: workspaceId }),
      Scan.find({ workspace: workspaceId }),
      Report.countDocuments({ workspace: workspaceId }),
      Project.find({ workspace: workspaceId }).sort({ updatedAt: -1 }).limit(5),
      Scan.find({ workspace: workspaceId }).sort({ createdAt: -1 }).limit(6),
      CapturedResponse.find({ workspace: workspaceId }).sort({ createdAt: -1 }).limit(200)
    ]);
    
    const summary = scans.reduce((acc, scan) => {
      Object.entries(scan.summary || {}).forEach(([key, value]) => { acc[key] = (acc[key] || 0) + value; });
      return acc;
    }, { critical: 0, high: 0, medium: 0, low: 0, info: 0 });
    
    const overTime = await CapturedRequest.aggregate([
      { $match: { workspace: workspaceId } },
      { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 14 }
    ]);

    // Calculate a basic workspace health score (0-100)
    // 100 - (critical * 10) - (high * 5) - (medium * 2) - (low * 1)
    let healthScore = 100 - (summary.critical * 10) - (summary.high * 5) - (summary.medium * 2) - (summary.low * 1);
    healthScore = Math.max(0, Math.min(100, healthScore)); // Clamp between 0-100
    
    return {
      stats: { 
        projects, 
        requests, 
        scans: scans.length, 
        reports, 
        vulnerabilities: Object.values(summary).reduce((a, b) => a + b, 0),
        healthScore
      },
      severity: Object.entries(summary).map(([name, value]) => ({ name, value })),
      requestsOverTime: overTime.map((item) => ({ date: item._id, count: item.count })),
      recentProjects,
      recentScans,
      systemStatus: {
        api: 'online',
        database: 'online',
        scanner: 'ready',
        responseSamples: responses.length
      }
    };
  }
}

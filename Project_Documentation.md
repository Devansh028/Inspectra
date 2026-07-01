Note:-(Mandatory Functionality to be there in Each and Every Project, With out this features no projects will be marked as done)
1)MVC Architecture in Backend
2)JWT (Session Management)
3)React-Vite for Frontend projects
4)Protected Routes
5)Use UI Libraries for Good UI and Make UX better 
(Tailwind CSS, ShadCN, Bootstrap, Material UI)

# INSPECTRA Documentation

**Project Description:**
INSPECTRA is a comprehensive, web-based security testing and analysis platform designed to help developers and security professionals discover, track, and remediate vulnerabilities in web applications. Functioning similarly to industry-standard penetration testing tools, it features a Proxy for intercepting traffic, a Scanner for automated vulnerability detection, a Repeater for manual request manipulation, and an Intruder for automated payload-based attacks. Through a modern React interface backed by a robust Node.js Express server, INSPECTRA streamlines the entire security auditing workflow from initial reconnaissance to final report generation.

**Scenario:**
INSPECTRA is tailored for cybersecurity professionals and developers who need an integrated environment to test web applications for security flaws. It allows users to manage multiple workspaces, capture live HTTP requests, manipulate and resend payloads to test for vulnerabilities (like SQL Injection or XSS), and generate detailed PDF reports of their findings. Real-time capabilities, enabled by Socket.IO, ensure that logs and captured traffic are streamed instantly to the user's dashboard for immediate analysis.

**System Requirements:** 

To ensure smooth development, deployment, and usage of the INSPECTRA Web Application, certain system prerequisites must be met. These requirements are categorized into software, setup, and hardware specifications, all of which contribute to building a robust and scalable application.

1. Software Requirements
These are the essential tools and platforms required to develop, test, and run the application efficiently.
* **Operating System:** Windows 10/11, macOS, or Linux — Supports cross-platform development and testing.
* **Node.js (v16 or above):** Provides the runtime environment for building and managing frontend logic and Powers the server-side logic and handles API routing. 👉 Download Node.js
* **npm (v8 or above):** A package manager required to install dependencies for React and related libraries.
* **React.js:** A JavaScript library for building dynamic and responsive user interfaces.
* **Browser:** Google Chrome / Firefox (latest version) — For rendering and testing the UI in real-time.
* **Express.js:** A lightweight web framework for building RESTful APIs.
* **MongoDB:** A NoSQL database used to store structured and unstructured data related to ActivityLog, ApiToken, CapturedRequest, CapturedResponse, CollectionItem, Evidence, IntruderAttack, Log, Notification, Payload, Project, Report, Scan, Session, SiteMapNode, TargetScope, User, and Workspace collections. 👉 Download MongoDB
* **Postman:** Tool for testing APIs during development.
* **Visual Studio Code:** Preferred code editor with built-in Git and terminal support.
* **Git & GitHub:** For version control and collaborative development.

2. Hardware Requirements
Describes the minimum and recommended specifications needed to support the development and usage of the application.
* **Processor:** Intel Core i5 (8th Gen or above) / AMD Ryzen 5 or better — Ensures fast compilation and multitasking during development.
* **RAM:** Minimum 8 GB (16 GB recommended) — For handling development servers, IDEs, and browser testing simultaneously.
* **Storage:** At least 1 GB free space — Required for package installations, MongoDB setup, and local project files.
* **Display:** 1366x768 or higher — Recommended for optimal coding experience and application layout visualization.

### Epic 1 :- Project Architecture: 1hr
Project architecture defines the structured design of components, their interactions, and technologies used to build and deliver the application. Let's dive deep into this project's architecture

**Technical Architecture: (Sample)** 
INSPECTRA utilizes a MERN-stack architecture augmented with Vite for the frontend build. The application connects the React-based client with the Express.js server via REST APIs and WebSockets (Socket.IO). 

*In-detail explanation:*
The React frontend sends HTTP requests (handled by Axios) to the Express backend. The backend routing layer forwards these requests to controllers, which contain the business logic. The controllers then interact with the MongoDB database using Mongoose models. Additionally, real-time events (like incoming proxy requests) are emitted back to the client using WebSockets, providing a live updating interface.

**ER Diagram:(Sample)**
The database relies on a structured document model mapping Users to Workspaces/Projects, and Projects to Scans, Logs, and Reports.

*In-detail explanation:*
A `User` can have multiple `Projects` and `Workspaces`. A `Project` contains `TargetScopes`, `CapturedRequests`, and `Scans`. `Scans` generate `Logs` and `Evidences` if a vulnerability is detected. `Reports` are generated by aggregating data from these `Scans` and `Evidences`.

**User Flow(Sample)**
*In-detail explanation:*
1. User registers/logs in and is authenticated via JWT.
2. User creates a new Workspace and Project.
3. User navigates to the Proxy or Scanner section to initiate traffic capture.
4. Traffic is captured and stored in MongoDB; real-time notifications appear in the dashboard.
5. User forwards captured requests to the Repeater to manually test endpoints.
6. Finally, the User generates a PDF report summarizing the vulnerabilities found.

**Features**
- **Authentication:** Secure JWT-based login and session tracking.
- **Proxy Server:** Man-in-the-middle capability to intercept HTTP/HTTPS traffic.
- **Repeater & Decoder:** Tools for manual request modification and data encoding/decoding.
- **Automated Scanner:** Scans URLs for common vulnerabilities.
- **Intruder:** Automated fuzzing and brute-force testing.
- **Reporting:** Export test results in professional PDF format.

**Roles and responsibilities**
- **User (Security Analyst):** Interacts with the GUI, configures scans, and reviews results.
- **Frontend App:** Renders data using React, manages state using Context API, handles socket connections.
- **Backend Server:** Manages APIs, executes security scans/proxies via node-fetch, handles database queries.
- **Database (MongoDB):** Securely stores logs, vulnerabilities, and requests.

**MVC Pattern**

*MVC Architecture Pattern*
The backend application is designed using the Model-View-Controller (MVC) architectural pattern, a widely adopted software design approach that promotes separation of concerns by organizing the application into three distinct layers: Model, Controller, and View (Routing Layer). This architecture improves code organization, maintainability, scalability, and collaboration among development teams.

*Model Layer (Data Layer)*
The Model Layer is responsible for managing the application's data and business entities. It defines the structure, relationships, validation rules, and constraints for the data stored in the database.
In this project, the Model layer is implemented using Mongoose, an Object Data Modeling (ODM) library for MongoDB. Mongoose provides schema-based data modeling, enabling developers to define data structures and perform database operations efficiently.
The responsibilities of the Model layer include:
- Defining database schemas and data models.
- Managing relationships between collections.
- Performing CRUD (Create, Read, Update, Delete) operations.
- Applying data validation and business rules.
- Interacting directly with the MongoDB database.
By centralizing data-related logic within the Model layer, the application ensures data consistency and simplifies database management.

*Controller Layer (Business Logic Layer)*
The Controller Layer acts as the bridge between incoming client requests and the application's data models. It contains the core business logic of the application and coordinates the flow of data between the routing layer and the database.

When a request is received, the controller:
- Accepts and processes the request data.
- Validates and transforms input where necessary.
- Invokes appropriate Model methods to perform database operations.
- Applies business rules and application logic.
- Formats and sends the appropriate response back to the client.
This separation ensures that business logic remains independent of routing and database implementation details, resulting in cleaner and more maintainable code.

*View Layer (Routing Layer)*
In a backend REST API application, there is typically no traditional View layer responsible for rendering user interfaces. Instead, the Routing Layer serves a similar role by defining API endpoints, receiving HTTP requests, and directing them to the appropriate controller functions. While it is not a true View in the classical MVC sense, it acts as the entry point for client interactions with the backend application.
The routing layer is responsible for:
- Defining RESTful API endpoints.
- Mapping HTTP methods (GET, POST, PUT, PATCH, DELETE) to controller functions.
- Managing middleware execution such as authentication, authorization, validation, and logging.
- Forwarding requests to the appropriate controllers.
This layer serves as the entry point for all client interactions with the backend system and ensures proper request handling and endpoint organization.

*Request Flow in MVC Architecture*
The typical request lifecycle within the application follows these steps:
1. The client sends an HTTP request to a specific API endpoint.
2. The Route receives the request and forwards it to the corresponding Controller.
3. The Controller processes the request and invokes the necessary Model operations.
4. The Model interacts with the MongoDB database and returns the requested data.
5. The Controller formats the result and sends a response back through the Route.
6. The client receives the final response.
This structured workflow ensures clear responsibilities and efficient communication between application layers.

### Epic 2:- Project Setup And Configuration. 30mins

**Creating project folder**
1. Create a new folder with your project name `inspectra`.
2. Inside that folder create two new folders.
3. Name one as **client**.
4. Name another one as **server**.
5. Now open that folder in VS Code.

**Client setup (installing react app)**
Open the client folder in the terminal of VScode.
```bash
npm create vite@latest . -- --template react
```
Select React framework from the given options.
Select a framework:
│  React
Select JavaScript variant from the given options.
Select a variant:
│  JavaScript
Now lets navigate to the client folder by giving the following command.
```bash
cd client
```
To install all the packages run the following command.
```bash
npm install
```
To start the React server type the following command.
```bash
npm run dev
```

**Server setup (npm init)**
Open server folder in terminal of VScode.
```bash
cd server
npm init -y
```
Create files:
- `server.js`

Create folders:
- `models`
- `controllers`
- `routes`

### Epic 3 :- Backend Development: 8hrs
*Reference video with voiceover or screen shots for backend code*

**Note:- Proper Explanation needs to be there for each and every third-party-API consumed.**

**Third-Party Libraries & APIs Consumed (Backend):**
- **JSON Web Token (JWT):** Used for stateless session management and protected routes. The server signs tokens upon login and validates them in authentication middleware for subsequent requests.
- **Bcrypt.js:** Utilized to hash user passwords securely before storing them in MongoDB, protecting against credential theft.
- **Socket.IO:** Facilitates real-time, bi-directional communication between the Express server and the React frontend. Crucial for streaming logs and live intercept data instantly to the UI.
- **Node-Fetch:** A light-weight module that brings `window.fetch` to Node.js. It is used extensively in the scanner, repeater, and proxy modules to forward HTTP requests to target applications.
- **PDFKit:** Consumed to programmatically generate professional, downloadable PDF reports based on vulnerability scans and activity logs.

### Epic 4 :- Database Development 2hrs
*Reference video with voiceover or screen shots for Database code*
- Defined multiple complex MongoDB schemas for users, projects, requests, responses, and settings using Mongoose. Relationships are heavily utilized using `ObjectId` references to link projects to specific users and captured requests to specific projects.

### Epic 5:- Front-End Development. 8hrs
*Reference video with voiceover or screen shots for frontend code*

**Note:- Proper Explanation needs to be there for each and every third-party-API consumed.**

**Third-Party Libraries & APIs Consumed (Frontend):**
- **React-Router-Dom:** Used to handle client-side routing and protected routes (using the `<Protected>` component wrapper that checks authentication state).
- **Axios:** Consumed for making HTTP requests to our Node backend. Chosen over native fetch for automatic JSON transformation and better error handling.
- **Tailwind CSS & Lucide React:** Used for rapid, utility-first UI styling and consistent iconography, achieving the modern aesthetic required for the dashboard.
- **Framer Motion:** Added for smooth micro-interactions and transitions between routes, enhancing the overall User Experience.
- **Monaco Editor:** Embedded into the frontend to provide a VS-Code-like editing experience for modifying raw HTTP requests and payloads within the Repeater and Proxy.

### Epic 6:- Project Execution. 30mins
**Steps for Project execution**

**Step 1: Set Up the Frontend (React App):**
a) Open a terminal and navigate into the client folder:
```bash
cd client
```
b) Once installation is done, start the React development server:
```bash
npm run dev
```
c) The app should now be running on:
http://localhost:5173

**Step 2: Set Up the Backend (Express Server)**
a) Open a new terminal tab/window or split the terminal.
b) Navigate into the server folder:
```bash
cd server
```
c) Install dependencies:
```bash
npm install
```

**Step 3: Configure Environment Variables**
Inside the server folder, create a new file named `.env` (no file extension).
In that `.env` file, add your MongoDB connection string and other secrets:
```env
MONGO_URI=mongodb://localhost:27017/inspectra
JWT_SECRET=your_super_secret_key
```

**Step 4: Start the Backend Server:**
Inside the same server folder, run the backend server using:
```bash
npm run dev
```
*(assuming dev script runs nodemon src/server.js)*
The server should start on:
http://localhost:5000

---
**Output ScreenShots with explanation:**
*(Add screenshots here)*

**Demo video link**
*(Add video link here)*

**Code drive link**
*(Add code link here)*

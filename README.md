# Inspectra Enterprise

**Inspectra** is an AI-Powered Web Security Testing Platform designed to help security engineers, penetration testers, and developers intercept, analyze, and automate web application security testing.

## Overview
Inspectra provides a comprehensive suite of offensive security tools seamlessly integrated into a modern web interface.

### Core Modules
- **Dashboard**: Command center with realtime traffic graphing and severity distribution.
- **Proxy**: Man-in-the-middle HTTP/HTTPS traffic interception with split-pane docking.
- **Repeater**: Unlimited tab request editor for manual testing and replay.
- **Intruder**: Automated payload fuzzing engine with concurrent attack pools.
- **Scanner**: Intelligent vulnerability detection (SQLi, XSS, Path Traversal, etc.).
- **Reports**: Automated PDF/HTML compliance and vulnerability report generation.
- **Decoder**: Advanced encoding/decoding utilities (Base64, Hex, URL, HTML, Hash generation).

## Enterprise Architecture
- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Monaco Editor.
- **Backend**: Node.js 20, Express, MongoDB (Mongoose), Socket.IO (Real-time).
- **Security**: JWT Rotation, Helmet, Rate Limiting, Role-Based Access Control, Sanitization.
- **Infrastructure**: Multi-stage Docker orchestration, Winston Daily Rotate Logs, Graceful Shutdowns.

## Quick Start (Development)
```bash
# Clone the repository
git clone https://github.com/organization/inspectra.git
cd inspectra

# Start the stack (MongoDB, Redis, API, Client)
docker-compose -f docker-compose.dev.yml up --build
```
Navigate to `http://localhost:5173` to access the platform.

## Contributing
Please see `ARCHITECTURE.md` for a deep dive into the system design before submitting PRs.

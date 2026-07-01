# Software Architecture

Inspectra is built on a modern MERN stack optimized for real-time security testing. The architecture emphasizes modularity, ensuring that new security modules (like Intruder or Scanner) can plug into the existing system with minimal friction.

## Frontend Architecture

The frontend is a React 18 Single Page Application (SPA) built with Vite. 

- **State Management**: We avoid heavy state libraries (like Redux) in favor of decoupled React Contexts (`AuthContext`, `WorkspaceContext`, `ThemeContext`, `SocketContext`).
- **Layout & Routing**: Managed by `react-router-dom`. The primary wrapper is `AppLayout.jsx`, providing the resizable navigation sidebar, global search, and notification drawer.
- **Dockable Interface**: Critical modules like `Proxy` and `Repeater` utilize a custom `SplitPane.jsx` engine to enable IDE-like resizable, dockable layouts.
- **Code Editors**: The `@monaco-editor/react` library powers the syntax-highlighted request/response editors. We enforce dynamic OS-level theme switching injected directly into Monaco's mounting hooks.

## Backend Architecture

The backend is an Express Node.js application built for scale.

- **Routing & Controllers**: The application is segmented by domain (`routes/proxyRoutes.js` -> `controllers/proxyController.js`).
- **Services**: Business logic is decoupled into services (`services/scannerService.js`, `intruder/intruderService.js`) to keep controllers thin.
- **Real-time Engine**: `Socket.IO` manages bidirectional communication. It is heavily utilized for pushing captured proxy traffic, scanner progress updates, and notifications directly to connected clients based on their active `Workspace` room.
- **Data Layer**: Mongoose handles MongoDB object modeling. We utilize aggressive compound indexes scoped by `workspace: 1` to ensure multi-tenant query performance remains O(log N).

## Background Processing (Redis)
The application natively supports a graceful fallback Redis architecture. When `REDIS_URI` is provided, `connectRedis()` instantiates a connection pool used for:
1. Distributed Rate Limiting.
2. High-throughput Scanner/Intruder Queues.
3. WebSocket state management across scaled backend nodes.

## Authentication & Security
- **JWT Rotation**: Short-lived Access Tokens (15m) combined with long-lived Refresh Tokens (7d).
- **Helmet & CORS**: Strict header security policies.
- **Global Error Interception**: `middleware/errorHandler.js` intercepts all thrown errors, standardizing the JSON payload and securely omitting stack traces in production.

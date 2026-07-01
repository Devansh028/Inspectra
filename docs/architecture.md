# Inspectra Architecture

Inspectra is split into a React/Vite client and an Express/MongoDB server. The client owns the authenticated operator console and connects to the server through REST APIs plus Socket.io events. The server follows MVC boundaries with controllers, routes, middleware, Mongoose models, and domain services for scanner, proxy, repeater, decoder, intruder, reports, and logging.

## Runtime Flow

1. The React app authenticates users through `/api/auth/*` and stores access and refresh tokens in local storage.
2. Axios adds JWT bearer tokens to protected API calls and refreshes access tokens automatically when possible.
3. Express validates input, applies Helmet, CORS, rate limiting, MongoDB sanitization, and XSS filtering.
4. Mongoose persists users, projects, captures, scans, reports, logs, and payload lists.
5. Socket.io broadcasts proxy captures, scanner progress, intruder progress, logs, notifications, and dashboard updates.

## Core Modules

- Dashboard aggregates project, capture, scan, report, severity, and time-series data.
- Proxy starts and stops an HTTP proxy, captures requests and responses, and persists history.
- Repeater sends custom requests and stores the request-response pair.
- Decoder performs encoding, decoding, and JWT inspection.
- Scanner checks secure headers, HTTPS, cookies, server disclosure, CORS, OPTIONS, and directory listing signals.
- Intruder injects payloads into request markers using sequential and cluster-bomb modes.
- Reports generate JSON, HTML, and PDF deliverables from completed scans.

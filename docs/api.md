# Inspectra API

Swagger UI is served at `http://localhost:5000/api/docs` after the backend starts.

## Main Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `GET /api/dashboard`
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `PATCH /api/projects/:id/archive`
- `GET /api/proxy/status`
- `POST /api/proxy/start`
- `POST /api/proxy/stop`
- `GET /api/proxy/history`
- `GET /api/proxy/export`
- `POST /api/proxy/replay/:id`
- `POST /api/tools/repeater/send`
- `POST /api/tools/decoder/transform`
- `POST /api/tools/decoder/jwt`
- `POST /api/tools/scanner/start`
- `GET /api/tools/scanner`
- `GET /api/tools/scanner/:id`
- `POST /api/tools/intruder/start`
- `POST /api/tools/reports`
- `GET /api/tools/reports`
- `GET /api/tools/reports/:id/download`
- `GET /api/tools/search`
- `PUT /api/tools/settings`

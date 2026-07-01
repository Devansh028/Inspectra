# Deployment Guide

Inspectra is containerized and engineered to run seamlessly across local networks, staging environments, and production clusters.

## Prerequisites
- **Docker Engine** v24+
- **Docker Compose** v2+

## Production Deployment

The primary `docker-compose.yml` is configured for production. It provisions:
1. **MongoDB**: Persistent database bound to `inspectra_data` volume.
2. **Redis**: In-memory data structure store for background queues.
3. **Inspectra API**: Node.js backend running on port 3000.
4. **Inspectra Client**: Nginx web server hosting the compiled Vite application on port 80 (mapped to 5173).

### Step-by-Step

1. **Configure Environment Variables**:
   Copy `.env.example` to `.env` in the root directory. You MUST change `JWT_SECRET` and `JWT_REFRESH_SECRET` in a production environment, otherwise the application will purposefully crash on boot.

2. **Start the Stack**:
   ```bash
   docker-compose up -d --build
   ```

3. **Verify Health**:
   The API provides monitoring endpoints. Check the health status via:
   ```bash
   curl http://localhost:3000/api/v1/health
   curl http://localhost:3000/api/v1/status
   ```

### Reverse Proxy Configuration
In an enterprise environment, do not expose port 5173 directly. Place a load balancer or reverse proxy (such as NGINX, HAProxy, or AWS ALB) in front of the `inspectra-client` container, terminating TLS/SSL certificates at the edge.

### Logs
Application logs are automatically rotated daily and stored in the `/server/src/logs` volume mapping. You can also view container stdout via:
```bash
docker-compose logs -f inspectra-server
```

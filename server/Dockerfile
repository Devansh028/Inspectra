FROM node:20-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci

COPY . .

# In a more complex backend, we might run a build step (e.g. tsc for TypeScript or Babel)
# But since this is pure ES Modules, we just prune dev dependencies.
RUN npm prune --production

FROM node:20-alpine

WORKDIR /usr/src/app

# Copy production node_modules
COPY --from=builder /usr/src/app/node_modules ./node_modules
# Copy application code
COPY --from=builder /usr/src/app/src ./src
COPY --from=builder /usr/src/app/package.json ./

# Add healthcheck tools
RUN apk add --no-cache curl

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["npm", "start"]

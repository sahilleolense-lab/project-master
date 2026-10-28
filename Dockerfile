# ==============================================================================
# Dockerfile // ScaleX.io Project Master
# Multi-Platform Alpine Production Container (Apple Silicon & x86_64)
# ==============================================================================
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install build dependencies for native modules if needed
RUN apk add --no-cache curl tzdata

# Set timezone
ENV TZ=America/Chicago

# Copy dependency manifests
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev || npm install --omit=dev

# Copy application source code
COPY . .

# Ensure data directory exists
RUN mkdir -p data

# Expose HTTP and WebSocket port
EXPOSE 3000

# Container healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

# Start Project Master
CMD ["npm", "start"]

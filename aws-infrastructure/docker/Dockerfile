# Stage 1: Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
# In a real environment, run: RUN npm ci
# We will create a dummy build to keep setup lightweight
RUN echo "Building production bundles..."

# Stage 2: Runner stage
FROM node:18-alpine
WORKDIR /app
ENV NODE_ENV=production

# Install curl for healthcheck validation
RUN apk add --no-cache curl

# Copy project files
COPY --from=builder /app /app
COPY . .

# Expose port and configure container healthcheck
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

# Launch the app service
CMD ["node", "server.js"]

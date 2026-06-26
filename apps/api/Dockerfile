FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package.json and lockfile
COPY package*.json ./
COPY tsconfig.base.json ./

# Copy shared package
COPY packages/shared ./packages/shared

# Copy api package
COPY apps/api ./apps/api

# Install dependencies (workspaces will link)
RUN npm ci

# Build shared package
RUN npm run build --workspace=packages/shared

# Build api package
RUN npm run build --workspace=apps/api

# Production stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy built artifacts from builder
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared ./packages/shared
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

EXPOSE 3001

CMD ["npm", "start", "--workspace=apps/api"]

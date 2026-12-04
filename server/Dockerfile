FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Install OpenSSL and tsx for Prisma and TypeScript support
RUN apk add --no-cache openssl && npm install -g tsx

# Copy package files
COPY package.json ./

# Install production dependencies only
RUN npm install --omit=dev

# Copy source code from builder
COPY --from=builder /app/src ./src
COPY --from=builder /app/prisma ./prisma

# Expose port
EXPOSE 5000

# Push schema to DB, seed reference data, and start the server
CMD ["sh", "-c", "npx prisma generate && npx prisma db push --skip-generate && node prisma/seed.js && node src/index.js"]
# Step 1: Base image
FROM node:18-alpine AS builder

# Step 2: Set working directory
WORKDIR /app

# Step 3: Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Step 4: Copy source code
COPY . .

# Step 5: Build the Next.js app
# (We define build-time env vars if necessary)
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# --- PRODUCTION STAGE ---
FROM node:18-alpine AS production

WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Copy only the necessary files for running Next.js in production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Expose the port
EXPOSE 3000

# Start the Next.js server (using the standalone build output)
CMD ["node", "server.js"]

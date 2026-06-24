# Step 1: Base image
FROM node:18-alpine AS builder

# Step 2: Set working directory inside the container
WORKDIR /app

# Step 3: Copy package files first to leverage Docker layer caching
COPY package*.json ./

# Step 4: Install all dependencies (including devDependencies needed for build)
RUN npm install

# Step 5: Copy the rest of your application code
COPY . .

# Step 6: Build the NestJS application
RUN npm run build

# --- PRODUCTION STAGE ---
FROM node:18-alpine AS production

WORKDIR /app

# Only copy package files to install production dependencies
COPY package*.json ./
RUN npm install --only=production

# Copy the built code from the "builder" stage above
COPY --from=builder /app/dist ./dist

# Expose the port the app runs on
EXPOSE 3002

# Command to start the application
CMD ["node", "dist/main"]

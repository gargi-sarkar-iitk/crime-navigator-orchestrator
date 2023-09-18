# Stage 1: Build
FROM node:18-alpine AS builder

# Set the base directory
ARG BASE_DIR="/var/crime-navigator-orchestrator/"

# Create the base directory inside the container
WORKDIR ${BASE_DIR}

# Copy the package.json and package-lock.json files
COPY package*.json ./

# Install production dependencies
RUN npm install --only=production

# Copy the application code
COPY . .

# Build the application
RUN npm run build

# Stage 2: Runtime
FROM node:18-alpine

# Set the base directory
ARG BASE_DIR="/var/crime-navigator-orchestrator/"

# Create the base directory inside the container
WORKDIR ${BASE_DIR}

# Copy the built application from the builder stage
COPY --from=builder ${BASE_DIR} ${BASE_DIR}

# Start the application
CMD ["npm", "start"]

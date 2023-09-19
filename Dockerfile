# Stage 1: Build
FROM node:18-alpine AS builder

# Set the base directory
ARG BASE_DIR

# Create the base directory inside the container
WORKDIR ${BASE_DIR}

# Copy the package.json and package-lock.json files
COPY --chown=node:node package.json .

# Install production dependencies
RUN npm install --production

# Stage 2: Set Runtime
FROM node:18-alpine

# Set the base directory
ARG BASE_DIR

# Set unprivileged user
ARG USER=node

# Create the base directory inside the container
WORKDIR ${BASE_DIR}

# Copy the built application from the builder stage
COPY --chown=$USER:$USER . ${BASE_DIR}/
COPY --from=builder --chown=$USER:$USER ${BASE_DIR}/node_modules ${BASE_DIR}/node_modules

# Start the application
CMD ["npm", "start"]
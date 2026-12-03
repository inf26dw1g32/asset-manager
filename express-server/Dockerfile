# Uses Node.js 24
FROM node:24-bookworm-slim

# Sets the application folder
WORKDIR /asset-manager

# Copies dependency files
COPY package.json package-lock.json ./

# Installs application dependencies
RUN npm ci --omit=dev

# Copies the application
COPY . .

# Documents the application port
EXPOSE 8080

# Starts the server
CMD ["node", "index.js"]

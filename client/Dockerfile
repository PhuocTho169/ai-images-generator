FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose port
EXPOSE 5173

# Start vite dev server with hot-reload
CMD ["npx", "vite", "--host", "0.0.0.0"]

# Use official Node.js image
FROM node:18

# Set working directory inside container
WORKDIR /app

# Copy dependencies files first
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy rest of the project files
COPY . .

# Expose port your app listens on
EXPOSE 4000

# Start the server
CMD ["npm", "start"]
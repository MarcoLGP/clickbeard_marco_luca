FROM node:24-alpine

WORKDIR /app

# Copy package and lock file
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build TypeScript
RUN npm run build

EXPOSE 3333

# Start script
# Before starting, it will try to run migrations (good practice for simple setups, though not ideal for complex ones)
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]

FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 8080 9229
CMD ["sh", "-c", "node src/server.js --host \"$HOST\" --port \"$PORT\" --cache \"$CACHE_DIR\""]

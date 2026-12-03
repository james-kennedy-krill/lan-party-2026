FROM node:24-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends blender \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.mjs generate.py ./
COPY public/ ./public/
RUN mkdir /app/data && chown node:node /app/data

ENV HOST=0.0.0.0 PORT=8080
EXPOSE 8080
USER node
CMD ["node", "server.mjs"]

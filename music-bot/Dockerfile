FROM oven/bun:1-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
    ca-certificates \
    ffmpeg \
    python3 \
    curl \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json bun.lock ./

RUN bun install --production

COPY tsconfig.json ./
COPY src ./src
COPY scripts ./scripts

RUN bun run ytdlp

ENV NODE_ENV=production
ENV TZ=Asia/Tashkent

CMD ["bun", "src/bot.ts"]

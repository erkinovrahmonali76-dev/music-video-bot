FROM oven/bun:1-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates ffmpeg \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --production
COPY tsconfig.json ./
COPY src ./src
COPY scripts ./scripts
RUN bun run ytdlp          # yt-dlp image ichiga oldindan yuklanadi
ENV NODE_ENV=production
CMD ["bun", "src/bot.ts"]

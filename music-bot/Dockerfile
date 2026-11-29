FROM oven/bun:1-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json ./
COPY src ./src

RUN mkdir -p /app/data && chown -R bun:bun /app

ENV NODE_ENV=production \
    TZ=Asia/Tashkent \
    DATA_DIR=/app/data

USER bun
EXPOSE 10000
CMD ["bun", "src/bot.ts"]

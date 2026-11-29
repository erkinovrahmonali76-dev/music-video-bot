[README (1).md](https://github.com/user-attachments/files/35580200/README.1.md)
# Music Video Bot (Telegram audio library)

A Bun/TypeScript Telegram bot with an HTTP health service for Render Web Service. It saves Telegram audio file IDs and lets each user list/re-send their own uploaded audio. It does not download/rip music from third-party streaming/video sites.

## Files

- `Dockerfile` — Render/Docker image build
- `docker-compose.yml` — local container run with persistent SQLite volume
- `src/bot.ts` — Telegram API polling and HTTP health endpoints
- `src/config.ts` — environment validation
- `src/database.ts` — SQLite user/audio library
- `src/utils.ts` — text helpers

## Required environment

- `BOT_TOKEN` — token from BotFather (secret)
- `ADMIN_ID` — your numeric Telegram ID (recommended; `/stats` restricted to this ID)
- `BOT_NAME` — optional
- `PORT` — Render supplies this; local default 10000
- `DATA_DIR` — default `./data`; container uses `/app/data`
- `SUPPORT_USERNAME` — optional support account without `@`

Never commit `.env` or expose your bot token.

## Deploy to Render Web Service

1. Push the contents of this project folder to the **repository root** (not nested folders).
2. Render → New → Web Service → connect repository.
3. Environment: Docker. Root Directory: leave blank if files are in repository root.
4. Add `BOT_TOKEN`, `ADMIN_ID`, `BOT_NAME`, `SUPPORT_USERNAME` in Environment.
5. Deploy.
6. Check the Render URL `/health` and `/status`.

Render Free web services sleep when idle and use ephemeral storage. Telegram polling may become unavailable while the service sleeps, and SQLite data may be lost on redeploy/restart. A persistent disk is generally a paid feature. This is not guaranteed 24/7 hosting.

## Run locally with Docker

Copy `.env.example` to `.env`, edit values, then:

```bash
docker compose up --build -d
docker compose logs -f bot
```

Health endpoints:
- `/` and `/health` — service health JSON
- `/status` — bot status, user count, saved audio count

Bot commands:
- `/start`
- `/help`
- `/myfiles`
- `/play <id>`
- `/stats` (admin only)

Use only audio you own or have permission to share.

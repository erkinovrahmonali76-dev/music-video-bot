
import { Bot, Keyboard } from "grammy";
import { config } from "./config";

const bot = new Bot(config.token);

const PORT = Number(process.env.PORT || 10000);

// Bot menyusi
const mainKeyboard = new Keyboard()
  .text("🎵 Musiqa")
  .row()
  .text("ℹ️ Bot haqida")
  .text("👨‍💻 Admin")
  .resized();

// HTTP server — Render Web Service uchun
const server = Bun.serve({
  hostname: "0.0.0.0",
  port: PORT,

  fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/") {
      return new Response(
        "🎵 Musiqa Bot ishlayapti!",
        {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
          },
        }
      );
    }

    if (url.pathname === "/health") {
      return Response.json({
        status: "ok",
        service: "musiqa-bot",
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      });
    }

    if (url.pathname === "/status") {
      return Response.json({
        status: "online",
        bot: config.name,
        platform: "Render",
      });
    }

    return new Response("404 - Not Found", {
      status: 404,
    });
  },
});

console.log(`🌐 HTTP server: ${server.url}`);
console.log(`🩺 Health: ${server.url}health`);

// /start
bot.command("start", async (ctx) => {
  await ctx.reply(
    `🎵 ${config.name} ga xush kelibsiz!\n\n` +
      `Botdan foydalanish uchun menyudan kerakli bo'limni tanlang.`,
    {
      reply_markup: mainKeyboard,
    }
  );
});

// Musiqa tugmasi
bot.hears("🎵 Musiqa", async (ctx) => {
  await ctx.reply(
    "🎵 Musiqa bo'limi\n\n" +
      "Musiqa funksiyasi keyingi modul orqali ulanadi."
  );
});

// Bot haqida
bot.hears("ℹ️ Bot haqida", async (ctx) => {
  await ctx.reply(
    `🤖 ${config.name}\n\n` +
      "Telegram musiqiy bot.\n" +
      "Bot xizmatidan foydalanishingiz mumkin."
  );
});

// Admin
bot.hears("👨‍💻 Admin", async (ctx) => {
  await ctx.reply(
    "👨‍💻 Admin bilan bog'lanish:\n" +
      "Administrator kontaktini konfiguratsiyaga qo'shish mumkin."
  );
});

// Noma'lum xabar
bot.on("message:text", async (ctx) => {
  await ctx.reply(
    "👇 Menyudan kerakli bo'limni tanlang.",
    {
      reply_markup: mainKeyboard,
    }
  );
});

// Xatolarni boshqarish
bot.catch((err) => {
  console.error("❌ Telegram bot xatosi:", err);
});

// Botni ishga tushirish
async function startBot() {
  try {
    await bot.start({
      onStart: (botInfo) => {
        console.log(
          `✅ Bot ishga tushdi: @${botInfo.username}`
        );
      },
    });
  } catch (error) {
    console.error("❌ Bot ishga tushmadi:", error);
  }
}

// Telegram pollingni boshlash
void startBot();

// Toza shutdown
function shutdown(signal: string) {
  console.log(`🛑 ${signal} signal olindi. Yopilmoqda...`);

  bot.stop();
  server.stop();

  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

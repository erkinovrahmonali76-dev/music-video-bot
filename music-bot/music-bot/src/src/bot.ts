import { Bot, Keyboard } from "grammy";
import { config } from "./config";

const bot = new Bot(config.token);

const keyboard = new Keyboard()
  .text("🎵 Musiqa")
  .text("ℹ️ Bot haqida")
  .row()
  .text("👤 Admin")
  .resized();

bot.command("start", async (ctx) => {
  await ctx.reply(
    `🎵 ${config.name} ga xush kelibsiz!\n\nKerakli bo'limni tanlang:`,
    { reply_markup: keyboard }
  );
});

bot.hears("🎵 Musiqa", async (ctx) => {
  await ctx.reply("🎵 Musiqa bo'limi. Funksiyalarni shu yerga ulash mumkin.");
});

bot.hears("ℹ️ Bot haqida", async (ctx) => {
  await ctx.reply(`${config.name}\nMusiqa bot.`);
});

bot.hears("👤 Admin", async (ctx) => {
  await ctx.reply("Admin bilan bog'lanish uchun administratorga murojaat qiling.");
});

bot.catch((err) => {
  console.error("Bot xatosi:", err);
});

bot.start({
  onStart: () => {
    console.log(`${config.name} ishga tushdi!`);
  }
});

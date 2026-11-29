import { config } from "./config";
import { registerUser, userCount, audioCount, saveAudio, getRecentAudio, getAudioById, db } from "./database";
import { safeText, displayAudioName } from "./utils";

const API = `https://api.telegram.org/bot${config.token}`;
const keyboard = {
  keyboard: [[{ text: "🎵 Audio kutubxonam" }, { text: "ℹ️ Bot haqida" }], [{ text: "👨‍💻 Yordam" }]],
  resize_keyboard: true,
  is_persistent: true,
};
let polling = false;
let pollingError: string | null = null;
let botUsername = "";
let offset = 0;

async function telegram(method: string, body?: unknown, timeoutMs = 35000): Promise<any> {
  const response = await fetch(`${API}/${method}`, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = await response.json() as { ok?: boolean; result?: any; description?: string };
  if (!response.ok || !data.ok) throw new Error(data.description || `Telegram API ${method} failed (${response.status})`);
  return data.result;
}
async function sendMessage(chatId: number, text: string, extra: Record<string, unknown> = {}) {
  return telegram("sendMessage", { chat_id: chatId, text, ...extra });
}
function isAdmin(userId: number) { return config.adminId > 0 && userId === config.adminId; }

async function handleUpdate(update: any) {
  const message = update.message;
  if (!message?.chat?.id || !message?.from) return;
  const chatId = Number(message.chat.id);
  const userId = Number(message.from.id);
  registerUser(userId, message.from.username, safeText(message.from.first_name, 100));
  const text = safeText(message.text, 4000);

  if (text === "/start" || text.startsWith("/start ")) {
    await sendMessage(chatId, `🎵 ${config.name} ga xush kelibsiz!\n\nBot audio fayllaringizni Telegram ichida saqlash va qayta yuborishga yordam beradi.\n\nAudio fayl yuboring — u kutubxonangizga saqlanadi.`, { reply_markup: keyboard });
    return;
  }
  if (text === "/help") {
    await sendMessage(chatId, "📌 Buyruqlar:\n/start — boshlash\n/myfiles — oxirgi saqlangan audios\n/play ID — saqlangan audio yuborish\n/help — yordam", { reply_markup: keyboard });
    return;
  }
  if (text === "/stats" && isAdmin(userId)) {
    await sendMessage(chatId, `📊 Bot statistikasi\n👥 Foydalanuvchilar: ${userCount()}\n🎵 Saqlangan audio: ${audioCount()}\n🤖 Bot: @${botUsername || "unknown"}`);
    return;
  }
  if (text === "/myfiles" || text === "🎵 Audio kutubxonam") {
    const items = getRecentAudio(userId);
    if (!items.length) {
      await sendMessage(chatId, "📭 Hali audio saqlamagansiz. O'zingizga tegishli yoki foydalanishga ruxsat berilgan audio faylni botga yuboring.");
      return;
    }
    const listing = items.map(item => `${item.id}. ${displayAudioName(item.title, item.performer, item.file_name)}`).join("\n");
    await sendMessage(chatId, `🎵 Oxirgi audio fayllaringiz:\n\n${listing}\n\nQayta olish uchun /play ID buyrug'ini yuboring. Masalan: /play ${items[0].id}`);
    return;
  }
  if (text.startsWith("/play ")) {
    const id = Number(text.slice(6).trim());
    if (!Number.isSafeInteger(id) || id < 1) { await sendMessage(chatId, "ID noto'g'ri. /myfiles orqali audio ID ni ko'ring."); return; }
    const audio = getAudioById(userId, id);
    if (!audio) { await sendMessage(chatId, "Bu audio topilmadi yoki sizga tegishli emas. /myfiles ni tekshiring."); return; }
    await telegram("sendAudio", { chat_id: chatId, audio: audio.file_id, caption: displayAudioName(audio.title, audio.performer, audio.file_name) });
    return;
  }
  if (text === "ℹ️ Bot haqida") {
    await sendMessage(chatId, `${config.name}\n\nAudio fayllarni Telegram ichida shaxsiy kutubxonaga saqlash va qayta yuborish uchun. Faqat o'zingizga tegishli yoki ulashishga ruxsat berilgan fayllardan foydalaning.`);
    return;
  }
  if (text === "👨‍💻 Yordam") {
    const support = config.supportUsername ? `\nAdmin: @${config.supportUsername}` : "";
    await sendMessage(chatId, `Yordam: audio faylni botga yuboring. /myfiles bilan ko'ring, /play ID bilan qayta yuboring.${support}`);
    return;
  }

  const audio = message.audio;
  const voice = message.voice;
  const document = message.document;
  const docLooksAudio = document && (
    (document.mime_type || "").startsWith("audio/") ||
    /\.(mp3|m4a|aac|wav|ogg|flac|opus)$/i.test(document.file_name || "")
  );
  const audioItem = audio ?? (docLooksAudio ? document : null);
  if (audioItem) {
    const title = safeText(audio?.title, 160);
    const performer = safeText(audio?.performer, 160);
    const fileName = safeText(audio?.file_name ?? document?.file_name, 160);
    saveAudio(userId, audioItem.file_id, audioItem.file_unique_id, title, performer, fileName);
    await sendMessage(chatId, `✅ Audio kutubxonangizga saqlandi.\n🎵 ${displayAudioName(title, performer, fileName)}\n\nKo'rish: /myfiles`);
    return;
  }
  if (voice) {
    await sendMessage(chatId, "🎙️ Ovozli xabar qabul qilindi. Bu bot hozir audio fayllarni (music/audio) saqlaydi; voice xabarlar kutubxonaga qo'shilmaydi.");
    return;
  }
  if (text && !text.startsWith("/")) {
    await sendMessage(chatId, "Bu bot audio kutubxonasi sifatida ishlaydi. Audio fayl yuboring yoki /help buyrug'ini ko'ring.", { reply_markup: keyboard });
  }
}

async function pollingLoop() {
  let backoffMs = 1500;
  while (polling) {
    try {
      const updates = await telegram("getUpdates", { offset, timeout: 25, allowed_updates: ["message"] }, 35000) as any[];
      pollingError = null;
      backoffMs = 1500;
      for (const update of updates) {
        offset = Math.max(offset, Number(update.update_id) + 1);
        try { await handleUpdate(update); }
        catch (error) { console.error("Update handler error:", error); }
      }
    } catch (error) {
      pollingError = error instanceof Error ? error.message : String(error);
      console.error("Telegram polling error:", pollingError);
      await new Promise(resolve => setTimeout(resolve, backoffMs));
      backoffMs = Math.min(backoffMs * 2, 30000);
    }
  }
}

const httpServer = Bun.serve({
  hostname: "0.0.0.0",
  port: config.port,
  fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === "/" || path === "/health" || path === "/healthz") {
      return Response.json({ service: config.name, status: polling ? "running" : "starting", polling, uptimeSeconds: Math.floor(process.uptime()), error: pollingError, time: new Date().toISOString() });
    }
    if (path === "/status") {
      return Response.json({ status: polling && !pollingError ? "ok" : "degraded", botUsername, users: userCount(), savedAudio: audioCount() });
    }
    return new Response("Not found", { status: 404 });
  },
});

async function main() {
  const me = await telegram("getMe");
  botUsername = me.username || "";
  console.log(`Bot account verified: @${botUsername}`);
  // Remove any webhook before polling. This bot uses polling only.
  await telegram("deleteWebhook", { drop_pending_updates: false });
  polling = true;
  console.log(`HTTP health service listening at ${httpServer.url}`);
  console.log("Telegram polling started");
  void pollingLoop();
}

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received; shutting down.`);
  polling = false;
  httpServer.stop(true);
  try { db.close(); } catch {}
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

main().catch(error => {
  console.error("Startup failed:", error);
  void shutdown("STARTUP_ERROR");
});

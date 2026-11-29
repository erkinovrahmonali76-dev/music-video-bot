import "dotenv/config";

export const config = {
  token: process.env.BOT_TOKEN || "",
  adminId: Number(process.env.ADMIN_ID || 0),
  name: process.env.BOT_NAME || "Musiqa Bot"
};

if (!config.token) {
  throw new Error("BOT_TOKEN .env faylida mavjud emas!");
}

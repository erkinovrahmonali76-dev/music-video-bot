function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} environment variable is required`);
  return value;
}

export const config = {
  token: required("BOT_TOKEN"),
  adminId: Number(process.env.ADMIN_ID || 0),
  name: process.env.BOT_NAME?.trim() || "Musiqa Bot",
  port: Number(process.env.PORT || 10000),
  dataDir: process.env.DATA_DIR?.trim() || "./data",
  supportUsername: process.env.SUPPORT_USERNAME?.trim() || "",
};

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error("PORT must be a valid port number");
}
if (process.env.ADMIN_ID && (!Number.isSafeInteger(config.adminId) || config.adminId <= 0)) {
  throw new Error("ADMIN_ID must be a positive Telegram numeric ID");
}

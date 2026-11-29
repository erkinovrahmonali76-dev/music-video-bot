export function safeText(value: unknown, maxLength = 300): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLength);
}
export function displayAudioName(title?: string | null, performer?: string | null, fileName?: string | null): string {
  const name = [title, performer].filter(Boolean).join(" — ") || fileName || "Audio fayl";
  return safeText(name, 160);
}

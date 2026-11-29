import { $ } from "bun";

try {
  await $`yt-dlp --version`;
  console.log("yt-dlp mavjud!");
} catch {
  console.log("yt-dlp topilmadi.");
  console.log("Serverda yt-dlp o'rnatilganligini tekshiring.");
}

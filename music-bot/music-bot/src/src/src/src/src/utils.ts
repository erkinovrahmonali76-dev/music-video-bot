export function formatNumber(number: number): string {
  return number.toLocaleString("uz-UZ");
}

export function isValidUrl(text: string): boolean {
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

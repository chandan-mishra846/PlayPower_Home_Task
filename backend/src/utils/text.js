export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

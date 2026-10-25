import { randomBytes } from "crypto";

export function createId() {
  return randomBytes(12).toString("hex");
}

export function sameId(left, right) {
  return String(left) === String(right);
}

export function slugify(title) {
  const base = String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "stay"}-${randomBytes(3).toString("hex")}`;
}

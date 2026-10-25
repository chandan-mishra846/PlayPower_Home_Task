import { httpError } from "../utils/httpError.js";
import { cleanText } from "../utils/text.js";

export function requireBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw httpError(400, "Request body must be a JSON object");
  }
  return body;
}

export function requireText(value, field, { min, max }) {
  const text = cleanText(value);
  if (text.length < min || text.length > max) {
    throw httpError(400, `${field} must be between ${min} and ${max} characters`);
  }
  return text;
}

export function optionalText(value, field, max) {
  if (value === undefined) return undefined;
  const text = cleanText(value);
  if (text.length > max) throw httpError(400, `${field} must be at most ${max} characters`);
  return text;
}

export function requireNumber(value, field, { min, max, integer = false }) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw httpError(400, `${field} must be a number`);
  }
  if (integer && !Number.isInteger(value)) {
    throw httpError(400, `${field} must be a whole number`);
  }
  if (value < min || value > max) {
    throw httpError(400, `${field} must be between ${min} and ${max}`);
  }
  return value;
}

export function optionalNumber(value, field, options) {
  if (value === undefined || value === null || value === "") return undefined;
  return requireNumber(value, field, options);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function requireEmail(value) {
  const email = cleanText(value).toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) {
    throw httpError(400, "Enter a valid email address");
  }
  return email;
}

export function requirePassword(value, field = "Password") {
  if (typeof value !== "string" || value.length < 8 || value.length > 72) {
    throw httpError(400, `${field} must be between 8 and 72 characters`);
  }
  if (!/[a-zA-Z]/.test(value) || !/\d/.test(value)) {
    throw httpError(400, `${field} must include a letter and a number`);
  }
  return value;
}

export function isImageRef(value) {
  if (typeof value !== "string" || value.length < 1 || value.length > 500) return false;
  if (value.startsWith("/media/") || value.startsWith("/images/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function requireImages(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 30) {
    throw httpError(400, "Add between 1 and 30 image URLs");
  }
  if (value.some((item) => !isImageRef(item))) {
    throw httpError(400, "Images must be http(s) URLs or /media paths");
  }
  return value;
}

export function optionalImages(value) {
  if (value === undefined) return undefined;
  return requireImages(value);
}

export function requireStringList(value, field) {
  if (!Array.isArray(value)) throw httpError(400, `${field} must be a list`);
  if (value.length > 50) throw httpError(400, `${field} can include at most 50 items`);
  return value.map((item) => {
    const text = cleanText(item);
    if (text.length < 1 || text.length > 80) {
      throw httpError(400, `Each ${field.toLowerCase()} item must be between 1 and 80 characters`);
    }
    return text;
  });
}

import { randomBytes } from "crypto";
import jwt from "jsonwebtoken";
import { AUTH_COOKIE } from "../constants.js";

let ephemeralSecret;

export function assertAuthConfig() {
  if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET?.trim()) {
    throw new Error("JWT_SECRET is required in production");
  }
}

export function jwtSecret() {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET is required in production");
  }
  if (!ephemeralSecret) {
    ephemeralSecret = randomBytes(32).toString("hex");
    console.warn("JWT_SECRET is not set. Using an ephemeral development secret. Sessions reset when the server restarts.");
  }
  return ephemeralSecret;
}

export function signToken(userId, tokenVersion = 0) {
  return jwt.sign({ sub: String(userId), ver: tokenVersion }, jwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, jwtSecret());
}

export function expiresInMs(value = process.env.JWT_EXPIRES_IN || "7d") {
  const match = /^(\d+)([dhms])$/.exec(value);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const amount = Number(match[1]);
  const unit = { d: 86400000, h: 3600000, m: 60000, s: 1000 }[match[2]];
  return amount * unit;
}

export function authCookieOptions() {
  const production = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    path: "/",
    maxAge: expiresInMs(),
  };
}

export function clearCookieOptions() {
  const { maxAge, ...options } = authCookieOptions();
  return options;
}

export function readToken(req) {
  if (req.cookies?.[AUTH_COOKIE]) return req.cookies[AUTH_COOKIE];
  const header = req.get("authorization") || "";
  if (header.startsWith("Bearer ")) return header.slice(7).trim();
  return "";
}

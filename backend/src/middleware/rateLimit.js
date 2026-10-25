const buckets = new Map();

export function authLimiter(req, res, next) {
  if (process.env.NODE_ENV !== "production") {
    next();
    return;
  }
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const key = req.ip || "local";
  const recent = (buckets.get(key) || []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= 30) {
    res.status(429).json({ success: false, error: "Too many attempts. Try again later." });
    return;
  }
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 5000) buckets.clear();
  next();
}

import { scrubSecrets } from "../utils/httpError.js";

export function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return;
  if (error?.code === 11000) {
    res.status(409).json({ success: false, error: "That record already exists" });
    return;
  }
  if (error?.name === "CastError") {
    res.status(400).json({ success: false, error: "Invalid id" });
    return;
  }
  if (error?.name === "ValidationError") {
    res.status(400).json({ success: false, error: "The submitted data is invalid" });
    return;
  }

  const status = Number(error.status) || 500;
  if (status >= 500) console.error(scrubSecrets(error.stack || error.message));
  const message = status >= 500 && process.env.NODE_ENV === "production"
    ? "Unexpected error"
    : scrubSecrets(error.message || "Unexpected error");
  res.status(status).json({ success: false, error: message });
}

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createAuthMiddleware } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRoutes } from "./routes/authRoutes.js";
import { userRoutes } from "./routes/userRoutes.js";
import { listingRoutes } from "./routes/listingRoutes.js";
import { bookingRoutes } from "./routes/bookingRoutes.js";
import { reviewRoutes } from "./routes/reviewRoutes.js";

function allowOrigin(origin, callback) {
  const allowed = new Set([
    process.env.CLIENT_URL || "http://localhost:5173",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ]);
  if (!origin || allowed.has(origin)) callback(null, true);
  else callback(null, false);
}

export function createApp(services) {
  const app = express();
  const auth = createAuthMiddleware(services.repository);
  if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(cors({ origin: allowOrigin, credentials: true }));
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "airbnb-api", database: services.repository.mode });
  });

  app.use("/api/auth", authRoutes(services, auth));
  app.use("/api/users", userRoutes(services, auth));
  app.use("/api/listings", listingRoutes(services, auth));
  app.use("/api/bookings", bookingRoutes(services, auth));
  app.use("/api/reviews", reviewRoutes(services, auth));

  app.use("/api", (_req, res) => {
    res.status(404).json({ success: false, error: "Not found" });
  });
  app.use(errorHandler);
  return app;
}

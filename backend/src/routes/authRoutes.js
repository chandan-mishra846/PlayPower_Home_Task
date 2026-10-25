import { Router } from "express";
import { createAuthController } from "../controllers/authController.js";
import { authLimiter } from "../middleware/rateLimit.js";

export function authRoutes(services, auth) {
  const controller = createAuthController(services.auth);
  const router = Router();
  router.post("/register", authLimiter, controller.register);
  router.post("/login", authLimiter, controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", auth.requireAuth, controller.me);
  return router;
}

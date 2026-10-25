import { Router } from "express";
import { createUserController } from "../controllers/userController.js";

export function userRoutes(services, auth) {
  const controller = createUserController(services.users);
  const router = Router();
  router.get("/me", auth.requireAuth, controller.getMe);
  router.patch("/me", auth.requireAuth, controller.updateMe);
  router.patch("/me/password", auth.requireAuth, controller.changePassword);
  return router;
}

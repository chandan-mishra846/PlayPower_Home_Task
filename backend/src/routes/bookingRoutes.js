import { Router } from "express";
import { createBookingController } from "../controllers/bookingController.js";

export function bookingRoutes(services, auth) {
  const controller = createBookingController(services.bookings);
  const router = Router();
  router.post("/", auth.requireAuth, controller.create);
  router.get("/my", auth.requireAuth, controller.mine);
  router.get("/host", auth.requireAuth, controller.host);
  router.get("/:id", auth.requireAuth, controller.getById);
  router.patch("/:id/cancel", auth.requireAuth, controller.cancel);
  router.patch("/:id/status", auth.requireAuth, controller.updateStatus);
  return router;
}

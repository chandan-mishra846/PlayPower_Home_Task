import { Router } from "express";
import { createReviewController } from "../controllers/reviewController.js";

export function reviewRoutes(services, auth) {
  const controller = createReviewController(services.reviews);
  const router = Router();
  router.get("/", controller.list);
  router.post("/", auth.requireAuth, controller.create);
  return router;
}

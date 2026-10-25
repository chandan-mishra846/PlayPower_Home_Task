import { Router } from "express";
import { createListingController } from "../controllers/listingController.js";

export function listingRoutes(services, auth) {
  const controller = createListingController(services.listings);
  const router = Router();
  router.get("/", controller.list);
  router.get("/my", auth.requireAuth, controller.mine);
  router.post("/", auth.requireAuth, controller.create);
  router.get("/:id", auth.optionalAuth, controller.getById);
  router.patch("/:id", auth.requireAuth, controller.update);
  router.delete("/:id", auth.requireAuth, controller.remove);
  return router;
}

import { createAuthService } from "./authService.js";
import { createUserService } from "./userService.js";
import { createCatalogService } from "./catalogService.js";
import { createBookingService } from "./bookingService.js";
import { createReviewService } from "./reviewService.js";

export function createServices(repository) {
  const listings = createCatalogService(repository);
  const bookings = createBookingService(repository, listings);
  const reviews = createReviewService(repository, listings);
  return {
    repository,
    auth: createAuthService(repository),
    users: createUserService(repository),
    listings,
    bookings,
    reviews,
  };
}

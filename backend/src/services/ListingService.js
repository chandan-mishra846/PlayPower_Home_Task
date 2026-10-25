/**
 * Application service. Depends on the repository port (dependency inversion).
 * Knows how a listing is requested, not how it is stored.
 */
export class ListingService {
  constructor(repository) {
    this.repository = repository;
  }

  async getListing(id) {
    if (!id || typeof id !== "string") {
      const error = new Error("A listing id is required");
      error.status = 400;
      throw error;
    }
    const listing = await this.repository.findById(id);
    if (!listing) {
      const error = new Error("Listing not found");
      error.status = 404;
      throw error;
    }
    return listing;
  }
}

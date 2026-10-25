import { ListingRepository } from "./ListingRepository.js";
import { listing } from "../data/listing.js";

export class MemoryListingRepository extends ListingRepository {
  constructor(seed = listing) {
    super();
    this.seed = seed;
  }

  async findById(id) {
    if (id !== this.seed.id) return null;
    return structuredClone(this.seed);
  }
}

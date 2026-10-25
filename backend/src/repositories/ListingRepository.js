/**
 * Persistence port for listing aggregates.
 * Callers depend on this contract, not on MongoDB or memory.
 */
export class ListingRepository {
  async findById(_id) {
    throw new Error("ListingRepository.findById is not implemented");
  }
}

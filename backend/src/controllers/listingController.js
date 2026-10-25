import { asyncHandler } from "../utils/asyncHandler.js";
import { validateListingCreate, validateListingUpdate } from "../validators/listing.js";

export function createListingController(listings) {
  return {
    list: asyncHandler(async (req, res) => {
      const result = await listings.listPublic(req.query);
      res.json({ success: true, ...result });
    }),
    mine: asyncHandler(async (req, res) => {
      const result = await listings.listMine(req.user.id, req.query);
      res.json({ success: true, ...result });
    }),
    getById: asyncHandler(async (req, res) => {
      const listing = await listings.getPublic(req.params.id, req.user);
      res.json(listing);
    }),
    create: asyncHandler(async (req, res) => {
      const listing = await listings.create(req.user.id, validateListingCreate(req.body));
      res.status(201).json({ success: true, data: listing });
    }),
    update: asyncHandler(async (req, res) => {
      const listing = await listings.update(req.user.id, req.params.id, validateListingUpdate(req.body));
      res.json({ success: true, data: listing });
    }),
    remove: asyncHandler(async (req, res) => {
      const listing = await listings.remove(req.user.id, req.params.id);
      res.json({ success: true, data: listing });
    }),
  };
}

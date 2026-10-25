import { asyncHandler } from "../utils/asyncHandler.js";
import { validateBookingCreate, validateBookingStatus } from "../validators/booking.js";

export function createBookingController(bookings) {
  return {
    create: asyncHandler(async (req, res) => {
      const booking = await bookings.create(req.user.id, validateBookingCreate(req.body));
      res.status(201).json({ success: true, data: booking });
    }),
    mine: asyncHandler(async (req, res) => {
      const result = await bookings.listMine(req.user.id, req.query);
      res.json({ success: true, ...result });
    }),
    host: asyncHandler(async (req, res) => {
      const result = await bookings.listForHost(req.user.id, req.query);
      res.json({ success: true, ...result });
    }),
    getById: asyncHandler(async (req, res) => {
      const booking = await bookings.getById(req.user.id, req.params.id);
      res.json({ success: true, data: booking });
    }),
    cancel: asyncHandler(async (req, res) => {
      const booking = await bookings.cancel(req.user.id, req.params.id);
      res.json({ success: true, data: booking });
    }),
    updateStatus: asyncHandler(async (req, res) => {
      const { status } = validateBookingStatus(req.body);
      const booking = await bookings.updateStatus(req.user.id, req.params.id, status);
      res.json({ success: true, data: booking });
    }),
  };
}

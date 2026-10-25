/**
 * Listing persistence now lives in src/persistence.
 * This file no longer registers a Mongoose model, so it cannot collide with the current Listing schema.
 */
export { createRepository as connectMongo } from "../persistence/createRepository.js";

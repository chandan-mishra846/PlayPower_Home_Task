import mongoose from "mongoose";
import { createMemoryRepository } from "./memoryRepository.js";
import { createMongoRepository } from "./mongoRepository.js";
import { ensureSeedData } from "../seed/seedListing.js";

async function retireLegacyListings() {
  const collection = mongoose.connection.collection("listings");
  const result = await collection.deleteMany({ listingId: { $exists: true }, slug: { $exists: false } });
  if (result.deletedCount) {
    console.log(`Retired ${result.deletedCount} legacy listing record(s). The Candolim listing is seeded again from the project data.`);
  }
}

export async function createRepository({ memory = false } = {}) {
  const uri = memory ? "" : process.env.MONGO_URI?.trim();
  if (!uri) {
    if (process.env.NODE_ENV !== "test") {
      console.log("MONGO_URI is not set. Using in-memory storage. Add MONGO_URI to backend/.env to use MongoDB Atlas.");
    }
    const repository = createMemoryRepository();
    await ensureSeedData(repository);
    return repository;
  }

  console.log("Connecting to MongoDB…");
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  await retireLegacyListings();
  const repository = createMongoRepository();
  await ensureSeedData(repository);
  return repository;
}

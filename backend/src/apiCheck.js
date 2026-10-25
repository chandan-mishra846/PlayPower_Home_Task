process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-should-be-long-enough";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.SEED_HOST_EMAIL = "mirashya.homes@example.com";
process.env.SEED_HOST_PASSWORD = "HostDemo123!";
delete process.env.MONGO_URI;

const { createApp } = await import("./app.js");
const { createRepository } = await import("./persistence/createRepository.js");
const { createServices } = await import("./services/index.js");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function day(offset) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset)).toISOString().slice(0, 10);
}

function createClient(base) {
  let cookie = "";
  return async function request(path, { method = "GET", body } = {}) {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...(cookie ? { cookie } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const cookies = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];
    const header = cookies[0] || response.headers.get("set-cookie") || "";
    if (header) {
      const pair = header.split(";")[0];
      cookie = pair.endsWith("=") ? "" : pair;
    }
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null, header };
  };
}

function idsOf(result) {
  return result.body.data.map((booking) => booking.id);
}

const repository = await createRepository({ memory: true });
const app = createApp(createServices(repository));
const server = await new Promise((resolve) => {
  const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
});
const base = `http://127.0.0.1:${server.address().port}`;
const guest = createClient(base);
const other = createClient(base);
const host = createClient(base);
const anonymous = createClient(base);

try {
  const health = await guest("/api/health");
  assert(health.status === 200 && health.body.database === "memory", "health check failed");

  const listing = await guest("/api/listings/mirashya-ug10");
  assert(listing.status === 200, "seed listing should load");
  assert(listing.body.photos.length === 43, `expected 43 photos, received ${listing.body.photos?.length}`);
  assert(listing.body.hero.length === 5, "hero grid should stay intact");
  assert(listing.body.id === "mirashya-ug10", "public listing id should stay the slug");
  assert(!("password" in (listing.body.host || {})), "listing host must not include a password");

  const searched = await guest("/api/listings?q=Jacuzzi&city=Candolim");
  assert(searched.body.data.some((item) => item.id === "mirashya-ug10"), "search should find the seeded listing");

  const registered = await guest("/api/auth/register", {
    method: "POST",
    body: { name: "Guest One", email: "Guest.One@Example.com", password: "Guestpass1" },
  });
  assert(registered.status === 201, `register failed: ${registered.body?.error}`);
  assert(registered.body.data.user.email === "guest.one@example.com", "email should be normalized");
  assert(registered.body.data.user.password === undefined, "password must not be returned");
  assert(/httponly/i.test(registered.header), "auth cookie should be httpOnly");

  const duplicate = await guest("/api/auth/register", {
    method: "POST",
    body: { name: "Guest One", email: "guest.one@example.com", password: "Guestpass1" },
  });
  assert(duplicate.status === 409, "duplicate registration should be rejected");

  const badLogin = await anonymous("/api/auth/login", {
    method: "POST",
    body: { email: "guest.one@example.com", password: "wrong-password1" },
  });
  assert(badLogin.status === 401, "invalid credentials should be rejected");

  const me = await guest("/api/auth/me");
  assert(me.status === 200 && me.body.data.user.name === "Guest One", "session should restore the current user");

  const loggedOut = await guest("/api/auth/logout", { method: "POST" });
  assert(loggedOut.status === 200, "logout failed");
  const afterLogout = await guest("/api/auth/me");
  assert(afterLogout.status === 401, "logged out session should not access protected routes");

  const loggedIn = await guest("/api/auth/login", {
    method: "POST",
    body: { email: "guest.one@example.com", password: "Guestpass1" },
  });
  assert(loggedIn.status === 200, "login failed");

  const protectedList = await anonymous("/api/listings/my");
  const protectedBookings = await anonymous("/api/bookings/my");
  assert(protectedList.status === 401 && protectedBookings.status === 401, "private routes should require authentication");

  const profile = await guest("/api/users/me", {
    method: "PATCH",
    body: { name: "Guest Updated", phone: "+91 98765 43210", bio: "Visiting Goa." },
  });
  assert(profile.status === 200 && profile.body.data.user.name === "Guest Updated", "profile update failed");
  assert(profile.body.data.user.phone === "+91 98765 43210", "phone should be saved");

  const badPassword = await guest("/api/users/me/password", {
    method: "PATCH",
    body: { currentPassword: "nope-nope1", newPassword: "Guestpass2" },
  });
  assert(badPassword.status === 400, "wrong current password should be rejected");

  const password = await guest("/api/users/me/password", {
    method: "PATCH",
    body: { currentPassword: "Guestpass1", newPassword: "Guestpass2" },
  });
  assert(password.status === 200, "password change failed");
  const staleSession = await guest("/api/auth/me");
  assert(staleSession.status === 401, "password change should expire the old session");
  const oldPassword = await guest("/api/auth/login", {
    method: "POST",
    body: { email: "guest.one@example.com", password: "Guestpass1" },
  });
  assert(oldPassword.status === 401, "old password should stop working");
  const freshLogin = await guest("/api/auth/login", {
    method: "POST",
    body: { email: "guest.one@example.com", password: "Guestpass2" },
  });
  assert(freshLogin.status === 200, "new password should log in");

  const created = await guest("/api/listings", {
    method: "POST",
    body: {
      title: "River house in Assagao",
      description: "A quiet house with a pool and a kitchen for a longer stay.",
      location: "Assagao, Goa, India",
      pricePerNight: 4200,
      propertyType: "Entire home",
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      maxGuests: 4,
      amenities: ["Wifi", "Pool"],
      images: ["https://images.example.com/house.jpg"],
    },
  });
  assert(created.status === 201, `listing create failed: ${created.body?.error}`);
  const slug = created.body.data.id;
  const hostProfile = await guest("/api/auth/me");
  assert(hostProfile.body.data.user.isHost === true, "creating a listing should give the user host access");

  const loaded = await guest(`/api/listings/${slug}`);
  assert(loaded.status === 200 && loaded.body.title === "River house in Assagao", "created listing should load");

  const updated = await guest(`/api/listings/${slug}`, { method: "PATCH", body: { title: "River house updated" } });
  assert(updated.status === 200 && updated.body.data.title === "River house updated", "owner should be able to update");

  const otherUser = await other("/api/auth/register", {
    method: "POST",
    body: { name: "Other Guest", email: "other.guest@example.com", password: "Otherpass1" },
  });
  assert(otherUser.status === 201, "second user registration failed");
  const forbiddenUpdate = await other(`/api/listings/${slug}`, { method: "PATCH", body: { title: "Stolen listing" } });
  assert(forbiddenUpdate.status === 403, "another user must not update the listing");

  const removed = await guest(`/api/listings/${slug}`, { method: "DELETE" });
  assert(removed.status === 200 && removed.body.data.status === "deleted", "owner should be able to delete");
  const gone = await anonymous(`/api/listings/${slug}`);
  assert(gone.status === 404, "deleted listings should disappear from the public page");
  const mine = await guest("/api/listings/my?status=deleted");
  assert(mine.body.data.some((item) => item.id === slug), "soft-deleted listings should remain in the owner list");

  const ownBooking = await guest("/api/bookings", {
    method: "POST",
    body: { listingId: slug, checkIn: day(40), checkOut: day(45), guests: 2, totalAmount: 1 },
  });
  assert(ownBooking.status === 400 || ownBooking.status === 404, "a deleted or unavailable listing must not be bookable");

  const nightly = listing.body.pricing.nightlyRate;
  const stays = [{ checkIn: day(40), checkOut: day(45), guests: 2, totalAmount: 1 }];
  for (let index = 1; index < 12; index += 1) {
    const start = 46 + (index - 1) * 2;
    stays.push({ checkIn: day(start), checkOut: day(start + 2), guests: 2 });
  }
  const createdBookings = [];
  for (const stay of stays) {
    const response = await other("/api/bookings", { method: "POST", body: { listingId: "mirashya-ug10", ...stay } });
    assert(response.status === 201, `booking failed: ${response.body?.error}`);
    createdBookings.push(response.body.data);
  }
  const first = createdBookings[0];
  assert(first.nights === 5, `expected 5 nights, received ${first.nights}`);
  assert(first.totalAmount === Math.round(nightly * 5), `price should be calculated by the server, received ${first.totalAmount}`);
  assert(first.totalAmount === 28499, "seeded five-night stay should total 28499");
  assert(first.paymentStatus === "unpaid" && first.status === "confirmed", "new bookings are reserved but not marked paid");
  assert(first.listing.id === "mirashya-ug10", "booking should include the listing");
  assert(first.host.name === "Mirashya Homes", "booking should include the host");

  const overlap = await other("/api/bookings", {
    method: "POST",
    body: { listingId: "mirashya-ug10", checkIn: stays[0].checkIn, checkOut: stays[0].checkOut, guests: 1 },
  });
  assert(overlap.status === 409, "overlapping dates should be rejected");
  const reversed = await other("/api/bookings", {
    method: "POST",
    body: { listingId: "mirashya-ug10", checkIn: day(20), checkOut: day(18), guests: 1 },
  });
  assert(reversed.status === 400, "checkout before check-in should be rejected");
  const past = await other("/api/bookings", {
    method: "POST",
    body: { listingId: "mirashya-ug10", checkIn: day(-10), checkOut: day(-8), guests: 1 },
  });
  assert(past.status === 400, "past dates should be rejected");
  const tooMany = await other("/api/bookings", {
    method: "POST",
    body: { listingId: "mirashya-ug10", checkIn: day(90), checkOut: day(92), guests: 9 },
  });
  assert(tooMany.status === 400, "guest count above capacity should be rejected");
  const unauthenticated = await anonymous("/api/bookings", {
    method: "POST",
    body: { listingId: "mirashya-ug10", checkIn: day(90), checkOut: day(92), guests: 1 },
  });
  assert(unauthenticated.status === 401, "booking should require authentication");

  const activeListing = await guest("/api/listings", {
    method: "POST",
    body: {
      title: "Second host house",
      description: "Another place owned by the first guest after they became a host.",
      location: "Mapusa, Goa, India",
      pricePerNight: 3000,
      propertyType: "Entire home",
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      maxGuests: 2,
      images: ["/media/images/similar/s1.jpeg"],
    },
  });
  const selfBook = await guest("/api/bookings", {
    method: "POST",
    body: { listingId: activeListing.body.data.id, checkIn: day(40), checkOut: day(42), guests: 1 },
  });
  assert(selfBook.status === 403, "hosts must not book their own listing");

  const page1 = await other("/api/bookings/my?page=1&limit=5&sort=checkIn");
  const page2 = await other("/api/bookings/my?page=2&limit=5&sort=checkIn");
  const page3 = await other("/api/bookings/my?page=3&limit=5&sort=checkIn");
  assert(page1.body.pagination.totalItems === 12, `expected 12 bookings, received ${page1.body.pagination.totalItems}`);
  assert(page1.body.pagination.totalPages === 3, "expected 3 pages");
  assert(page1.body.pagination.hasPreviousPage === false && page1.body.pagination.hasNextPage === true, "page 1 controls are wrong");
  assert(page3.body.pagination.hasNextPage === false && page3.body.pagination.hasPreviousPage === true, "last page controls are wrong");
  assert(page1.body.data.length === 5 && page2.body.data.length === 5 && page3.body.data.length === 2, "page sizes are wrong");
  const seen = new Set([...idsOf(page1), ...idsOf(page2), ...idsOf(page3)]);
  assert(seen.size === 12, "pages should not repeat bookings");
  assert(page1.body.data[0].nights === 5, "earliest page should start with the five-night stay");
  const badPage = await other("/api/bookings/my?page=0&limit=10");
  assert(badPage.status === 400, "invalid pagination should be rejected");

  const cancelled = await other(`/api/bookings/${createdBookings[11].id}/cancel`, { method: "PATCH" });
  assert(cancelled.status === 200 && cancelled.body.data.status === "cancelled", "guest should be able to cancel");
  const history = await other(`/api/bookings/${createdBookings[11].id}`);
  assert(history.status === 200 && history.body.data.status === "cancelled", "cancelled bookings should stay in history");
  const cancelledPage = await other("/api/bookings/my?category=cancelled");
  assert(cancelledPage.body.pagination.totalItems === 1, "cancelled filter should return the cancelled stay");
  const upcoming = await other("/api/bookings/my?category=upcoming&limit=20");
  assert(upcoming.body.pagination.totalItems === 11, "upcoming should exclude the cancelled stay");

  const strangerView = await guest(`/api/bookings/${createdBookings[0].id}`);
  assert(strangerView.status === 403, "another guest must not open this booking");

  const hostLogin = await host("/api/auth/login", {
    method: "POST",
    body: { email: "mirashya.homes@example.com", password: "HostDemo123!" },
  });
  assert(hostLogin.status === 200, `seed host login failed: ${hostLogin.body?.error}`);
  const hostList = await host("/api/bookings/host?limit=20");
  assert(hostList.body.pagination.totalItems === 12, "host should see reservations for their listing");
  const guestStatus = await other(`/api/bookings/${createdBookings[0].id}/status`, {
    method: "PATCH",
    body: { status: "completed" },
  });
  assert(guestStatus.status === 403, "guests must not change host reservation status");
  const hostStatus = await host(`/api/bookings/${createdBookings[0].id}/status`, {
    method: "PATCH",
    body: { status: "completed" },
  });
  assert(hostStatus.status === 200 && hostStatus.body.data.status === "completed", "host should update reservation status");

  const earlyReview = await other("/api/reviews", {
    method: "POST",
    body: { listingId: "mirashya-ug10", bookingId: createdBookings[1].id, rating: 5, comment: "Too early" },
  });
  assert(earlyReview.status === 403, "future stays should not be reviewable yet");

  const seed = await repository.listings.findBySlug("mirashya-ug10");
  const historical = await repository.bookings.create({
    user: otherUser.body.data.user.id,
    listing: seed.id,
    host: seed.host,
    checkIn: new Date(Date.UTC(2020, 0, 1)),
    checkOut: new Date(Date.UTC(2020, 0, 4)),
    guests: 2,
    nights: 3,
    pricePerNight: nightly,
    subtotal: Math.round(nightly * 3),
    discount: 0,
    totalAmount: Math.round(nightly * 3),
    currency: "INR",
    status: "confirmed",
    paymentStatus: "unpaid",
  });
  const completed = await other("/api/bookings/my?category=completed&limit=20");
  assert(completed.body.data.some((booking) => booking.id === historical.id), "past stays should appear as completed");

  const review = await other("/api/reviews", {
    method: "POST",
    body: { listingId: "mirashya-ug10", bookingId: historical.id, rating: 5, comment: "Wonderful stay" },
  });
  assert(review.status === 201 && review.body.data.rating === 5, `review failed: ${review.body?.error}`);
  const duplicateReview = await other("/api/reviews", {
    method: "POST",
    body: { listingId: "mirashya-ug10", bookingId: historical.id, rating: 4, comment: "Again" },
  });
  assert(duplicateReview.status === 409, "duplicate reviews should be rejected");
  const strangerReview = await guest("/api/reviews", {
    method: "POST",
    body: { listingId: "mirashya-ug10", bookingId: historical.id, rating: 1, comment: "Not my stay" },
  });
  assert(strangerReview.status === 403, "another user must not review this stay");
  const reviewList = await anonymous("/api/reviews?listingId=mirashya-ug10");
  assert(reviewList.body.pagination.totalItems === 1, "listing reviews should be readable");

  const stillThere = await anonymous("/api/listings/mirashya-ug10");
  assert(stillThere.status === 200 && stillThere.body.photos.length === 43, "seed listing should still render after bookings");

  console.log("api-check ok");
} finally {
  await new Promise((resolve) => server.close(resolve));
}

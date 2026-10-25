/**
 * The only place the UI talks to the network.
 * Components receive a listing object and do not know about HTTP.
 */
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

export async function fetchListing(id) {
  const response = await fetch(`${API_BASE}/api/listings/${id}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Could not load this listing");
  }
  return response.json();
}

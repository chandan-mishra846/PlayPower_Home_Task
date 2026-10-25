/**
 * The only place the UI talks to the network.
 * Components receive a listing object and do not know about HTTP.
 */
export async function fetchListing(id) {
  const response = await fetch(`/api/listings/${id}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Could not load this listing");
  }
  return response.json();
}

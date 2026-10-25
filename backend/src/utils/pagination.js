import { httpError } from "./httpError.js";

export function parsePagination(query) {
  const pageRaw = query.page === undefined ? "1" : String(query.page);
  const limitRaw = query.limit === undefined ? "10" : String(query.limit);
  if (!/^\d+$/.test(pageRaw) || !/^\d+$/.test(limitRaw)) {
    throw httpError(400, "Pagination parameters must be positive integers");
  }
  const page = Number(pageRaw);
  const limit = Number(limitRaw);
  if (page < 1) throw httpError(400, "Page must be at least 1");
  if (limit < 1 || limit > 50) throw httpError(400, "Limit must be between 1 and 50");
  return { page, limit, skip: (page - 1) * limit };
}

export function paginationMeta({ page, limit, totalItems }) {
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  };
}

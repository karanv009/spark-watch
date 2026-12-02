/**
 * Standard paginated list response matching API contract section 13.
 */
export function paginatedResponse(items = [], total = 0, limit = 20, offset = 0) {
  return {
    items,
    total,
    limit,
    offset,
  };
}

export function pagination(query, defaultLimit = 20) {
  const limit = Math.min(Math.max(Math.trunc(Number(query.limit)) || defaultLimit, 1), 100);
  const offset = Math.min(
    Math.max(Math.trunc(Number(query.offset)) || 0, 0),
    Number.MAX_SAFE_INTEGER
  );
  return { limit, offset };
}

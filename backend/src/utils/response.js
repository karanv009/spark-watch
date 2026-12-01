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

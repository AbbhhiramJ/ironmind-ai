import { PAGINATION_DEFAULT_LIMIT, PAGINATION_MAX_LIMIT } from "../config/constants";

export function parsePagination(page?: string, limit?: string) {
  const pageNumber = Number.isFinite(Number(page)) && Number(page) > 0 ? Number(page) : 1;
  const rawLimit = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Number(limit) : PAGINATION_DEFAULT_LIMIT;
  const safeLimit = Math.min(rawLimit, PAGINATION_MAX_LIMIT);

  return {
    page: pageNumber,
    limit: safeLimit,
    offset: (pageNumber - 1) * safeLimit
  };
}


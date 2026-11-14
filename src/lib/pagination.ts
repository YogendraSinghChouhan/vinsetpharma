/** Reject unsafe offsets before they reach a query or become cache keys. */
export function parsePageParam(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 && String(page) === value
    ? page
    : 1;
}

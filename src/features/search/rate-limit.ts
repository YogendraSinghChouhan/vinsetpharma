const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;
const MAX_KEYS = 4096;

// A bounded per-instance guard. Shared database caching protects repeat searches;
// account-wide abuse limits belong in the deployment's firewall.
export function createSearchRateLimiter() {
  const clients = new Map<string, { count: number; resetAt: number }>();
  return (key: string, now = Date.now()): number => {
    const existing = clients.get(key);
    if (existing && existing.resetAt > now) {
      if (existing.count >= MAX_REQUESTS)
        return Math.ceil((existing.resetAt - now) / 1000);
      existing.count++;
      return 0;
    }
    if (clients.size >= MAX_KEYS) {
      for (const [client, value] of clients) {
        if (value.resetAt <= now) clients.delete(client);
      }
      // Do not evict a live limit to make room for an unbounded stream of keys.
      if (clients.size >= MAX_KEYS) return 60;
    }
    clients.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return 0;
  };
}

export const checkSearchRateLimit = createSearchRateLimiter();

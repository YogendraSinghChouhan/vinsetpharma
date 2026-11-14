import { describe, expect, it } from "bun:test";
import { createSearchRateLimiter } from "./rate-limit";

describe("search request budget", () => {
  it("limits bursts independently per client and resets after the window", () => {
    const check = createSearchRateLimiter();
    for (let i = 0; i < 30; i++) expect(check("one", 1000)).toBe(0);
    expect(check("one", 1500)).toBe(60);
    expect(check("two", 1500)).toBe(0);
    expect(check("one", 61_000)).toBe(0);
  });

  it("bounds memory without evicting live limits for rotating clients", () => {
    const check = createSearchRateLimiter();
    for (let i = 0; i < 4096; i++) expect(check(String(i), 0)).toBe(0);
    expect(check("new", 1000)).toBe(60);
    expect(check("new", 60_000)).toBe(0);
  });
});

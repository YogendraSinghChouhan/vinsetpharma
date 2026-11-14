import { describe, expect, it } from "bun:test";
import { parsePageParam } from "./pagination";

describe("public page parameters", () => {
  it("accepts canonical positive page numbers", () => {
    expect(parsePageParam("12")).toBe(12);
    expect(parsePageParam(["2", "3"])).toBe(2);
  });

  it("rejects unsafe offsets, fractions and alternate numeric encodings", () => {
    for (const value of [
      undefined,
      "",
      "0",
      "-2",
      "1.5",
      "1e3",
      "02",
      "Infinity",
      "9007199254740992",
    ]) {
      expect(parsePageParam(value)).toBe(1);
    }
  });
});

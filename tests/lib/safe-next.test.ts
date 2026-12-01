import { describe, expect, it } from "vitest";

import { loginHref, safeNext } from "@/lib/safe-next";
import { isGuardedPath } from "@/lib/guarded-routes";

describe("safeNext", () => {
  it.each([
    ["/checkout", "/checkout"],
    ["/products?q=asus", "/products?q=asus"],
    ["https://evil.example", "/"],
    ["//evil.example", "/"],
    ["/\\evil.example", "/"],
    // browsers strip tab/newline, so these become //example.com
    ["/\t/example.com", "/"],
    ["/\n/example.com", "/"],
    ["/\r//example.com", "/"],
    ["/\u0000/example.com", "/"],
    ["/\u007F/example.com", "/"],
    ["", "/"],
    [null, "/"],
  ])("%s -> %s", (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });

  it("encodes the next path", () => {
    expect(loginHref("/checkout?x=1")).toBe("/login?next=%2Fcheckout%3Fx%3D1");
  });
});

describe("isGuardedPath", () => {
  it("matches guarded prefixes only", () => {
    expect(isGuardedPath("/cart")).toBe(true);
    expect(isGuardedPath("/account/orders/3")).toBe(true);
    expect(isGuardedPath("/accounting")).toBe(false);
    expect(isGuardedPath("/products")).toBe(false);
  });
});

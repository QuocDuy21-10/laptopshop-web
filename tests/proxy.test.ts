// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { config, proxy } from "@/proxy";

const mockEnv = vi.hoisted(() => ({ API_PROXY_SECRET: undefined as string | undefined }));
vi.mock("@/lib/env", () => ({ env: mockEnv }));

const SECRET = "s".repeat(32);
// NextResponse.next({ request: { headers } }) exposes overridden request headers this way
const forwarded = (res: Response, name: string) => res.headers.get(`x-middleware-request-${name}`);

describe("proxy", () => {
  it("sends anonymous users to login with the full next path", () => {
    const res = proxy(new NextRequest("http://localhost:3000/checkout?step=1"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fcheckout%3Fstep%3D1",
    );
  });

  it("lets requests with an access token through", () => {
    const req = new NextRequest("http://localhost:3000/cart", {
      headers: { cookie: "access_token=x" },
    });
    expect(proxy(req).headers.get("x-middleware-next")).toBe("1");
  });

  it("guards account pages and forwards API calls", () => {
    expect(config.matcher).toEqual([
      "/cart",
      "/checkout",
      "/wishlist",
      "/account/:path*",
      "/admin/:path*",
      "/api/v1/:path*",
    ]);
  });

  it("forwards the client IP and proxy secret on API calls", () => {
    mockEnv.API_PROXY_SECRET = SECRET;
    const req = new NextRequest("http://localhost:3000/api/v1/auth/login", {
      method: "POST",
      headers: { "x-real-ip": "203.0.113.7" },
    });
    const res = proxy(req);
    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(forwarded(res, "x-client-ip")).toBe("203.0.113.7");
    expect(forwarded(res, "x-proxy-secret")).toBe(SECRET);
  });

  it("passes API calls through untouched without a secret", () => {
    mockEnv.API_PROXY_SECRET = undefined;
    const req = new NextRequest("http://localhost:3000/api/v1/cart", {
      headers: { "x-real-ip": "203.0.113.7" },
    });
    const res = proxy(req);
    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(res.headers.get("location")).toBeNull();
    expect(forwarded(res, "x-client-ip")).toBeNull();
  });
});

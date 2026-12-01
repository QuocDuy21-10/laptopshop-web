import "server-only";
import { z } from "zod";

export const env = z
  .object({
    API_ORIGIN: z.url().default("http://localhost:8080"),
    // shared with laptopshop-api so it trusts the x-client-ip header the proxy forwards
    API_PROXY_SECRET: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.string().min(32).optional(),
    ),
  })
  .parse({ API_ORIGIN: process.env.API_ORIGIN, API_PROXY_SECRET: process.env.API_PROXY_SECRET });

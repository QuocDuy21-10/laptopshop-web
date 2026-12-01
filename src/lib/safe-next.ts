const BASE = "http://n";
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/;

// only same-site paths: browsers strip tab/newline and read \ as /, so reject control chars
// and let the URL parser decide whether the value would leave the origin
export function safeNext(value?: string | null): string {
  if (!value?.startsWith("/") || CONTROL_CHARS.test(value)) return "/";
  return new URL(value, BASE).origin === BASE ? value : "/";
}

export const loginHref = (next: string) => `/login?next=${encodeURIComponent(next)}`;

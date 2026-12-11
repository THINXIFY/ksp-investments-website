/**
 * Client IP for rate limiting (OPT-02).
 *
 * Behind a reverse proxy (nginx, a load balancer, Vercel) the proxy appends the address it received the connection
 * from to the END of X-Forwarded-For; any entries before it were supplied by the client and can be forged. So the
 * address is read from the right: TRUSTED_PROXY_HOPS (default 1) is the number of trusted proxies in front of the app.
 *
 * Production requirement: the app must only be reachable through that proxy, and the proxy must append (not pass
 * through) X-Forwarded-For, e.g. nginx `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`.
 */
export function clientIp(req: Request): string {
  const hops = Math.max(1, Math.floor(Number(process.env.TRUSTED_PROXY_HOPS)) || 1);
  const chain = (req.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (chain.length) return chain[Math.max(0, chain.length - hops)];
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

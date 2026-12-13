import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export function isPrivateIp(address: string): boolean {
  if (address === "::1" || address === "0:0:0:0:0:0:0:1") return true;
  if (address.startsWith("fc") || address.startsWith("fd") || address.startsWith("fe80:")) {
    return true;
  }
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some(Number.isNaN)) return false;
  const [a, b] = parts;
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

export function validatePublicHttpsUrl(value: string): URL {
  const url = new URL(value);
  if (url.protocol !== "https:") throw new Error("Only HTTPS upstreams are allowed");
  if (url.username || url.password) throw new Error("Upstream credentials are not allowed");
  const hostname = url.hostname.toLowerCase();
  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    throw new Error("Local upstreams are not allowed");
  }
  if (isIP(hostname) && isPrivateIp(hostname)) throw new Error("Private upstreams are not allowed");
  return url;
}

export async function assertPublicDns(url: URL): Promise<void> {
  if (isIP(url.hostname)) return;
  const addresses = await lookup(url.hostname, { all: true });
  if (addresses.length === 0 || addresses.some(entry => isPrivateIp(entry.address))) {
    throw new Error("Upstream resolved to a private or unavailable address");
  }
}

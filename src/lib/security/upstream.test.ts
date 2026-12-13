import { describe, expect, it } from "vitest";
import { isPrivateIp, validatePublicHttpsUrl } from "@/lib/security/upstream";

describe("upstream request security", () => {
  it.each(["127.0.0.1", "10.1.2.3", "172.16.0.2", "192.168.1.1", "169.254.1.1", "::1"])("marks %s private", address => {
    expect(isPrivateIp(address)).toBe(true);
  });

  it("rejects local, credentialed, private, and plaintext upstreams", () => {
    expect(() => validatePublicHttpsUrl("http://example.com/api")).toThrow(/HTTPS/);
    expect(() => validatePublicHttpsUrl("https://localhost/api")).toThrow(/Local/);
    expect(() => validatePublicHttpsUrl("https://user:pass@example.com/api")).toThrow(/credentials/);
    expect(() => validatePublicHttpsUrl("https://127.0.0.1/api")).toThrow(/Private/);
  });

  it("accepts a public HTTPS endpoint for later DNS validation", () => {
    expect(validatePublicHttpsUrl("https://api.example.com/chat").hostname).toBe("api.example.com");
  });
});

import test from "node:test";
import assert from "node:assert/strict";
import { WorldservaSecurity } from "../src/security.mjs";

function request(url = "/", ip = "203.0.113.10", authorization = "") {
  return { url, method: "GET", headers: { "x-forwarded-for": ip, authorization }, socket: { remoteAddress: ip } };
}

test("allows ordinary requests within the rate limit", () => {
  const security = new WorldservaSecurity({ maxRequests: 2 });
  assert.equal(security.inspect(request("/health")).blocked, false);
  assert.equal(security.inspect(request("/api/profile")).blocked, false);
  assert.equal(security.inspect(request("/api/feed")).blocked, true);
});

test("blocks common injection signatures and records an event", () => {
  const security = new WorldservaSecurity();
  const result = security.inspect(request("/search?q=%3Cscript%3Ealert(1)%3C/script%3E"));
  assert.equal(result.blocked, true);
  assert.equal(result.reason, "xss");
  assert.equal(security.dashboard().recentEvents[0].type, "attack_signature");
});

test("temporarily blocks repeated authentication failures", () => {
  const security = new WorldservaSecurity();
  for (let i = 0; i < 8; i++) security.recordAuthFailure(request("/login"));
  const result = security.inspect(request("/login"));
  assert.equal(result.blocked, true);
  assert.equal(result.reason, "repeated_authentication_failures");
});

test("requires a long admin token and validates it", () => {
  const token = "x".repeat(40);
  const security = new WorldservaSecurity({ adminToken: token });
  assert.equal(security.authorizeAdmin(request("/", "203.0.113.10", "Bearer " + token)), true);
  assert.equal(security.authorizeAdmin(request("/", "203.0.113.10", "Bearer wrong")), false);
});

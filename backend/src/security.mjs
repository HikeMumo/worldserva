import { timingSafeEqual, createHash } from "node:crypto";

const WINDOW_MS = 60_000;
const DEFAULT_LIMIT = 180;
const AUTH_WINDOW_MS = 10 * 60_000;
const AUTH_FAILURE_LIMIT = 8;
const BLOCK_MS = 15 * 60_000;
const ATTACK_BLOCK_MS = 30 * 60_000;
const MAX_EVENTS = 500;

const ATTACK_PATTERNS = [
  { type: "sql_injection", pattern: /(?:\bunion\s+(?:all\s+)?select\b|\bor\s+1\s*=\s*1\b|\b(?:sleep|benchmark)\s*\(|(?:--|#)\s*(?:$|\s)|\bload_file\s*\()/i },
  { type: "xss", pattern: /(?:<\s*script\b|javascript\s*:|\bon\w+\s*=\s*(?:["']|alert\s*\())/i },
  { type: "path_traversal", pattern: /(?:\.\.\/(?:\.\.\/)?|%2e%2e(?:%2f|\/)|%00|\0)/i },
  { type: "command_injection", pattern: /(?:;\s*(?:cat|curl|wget|bash|sh)\b|\$\(\s*(?:curl|wget|id|whoami)\b)/i }
];

function hashIp(ip) {
  return createHash("sha256").update(String(ip)).digest("hex").slice(0, 16);
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length < 512) {
    const candidate = forwarded.split(",")[0].trim();
    if (candidate && /^[a-f0-9:.]+$/i.test(candidate)) return candidate;
  }
  return String(req.socket?.remoteAddress || "unknown");
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

export class WorldservaSecurity {
  constructor({ adminToken = process.env.WORLDSERVA_SECURITY_ADMIN_TOKEN || "", now = () => Date.now(), maxRequests = DEFAULT_LIMIT } = {}) {
    this.adminToken = adminToken;
    this.now = now;
    this.maxRequests = maxRequests;
    this.requestBuckets = new Map();
    this.authFailures = new Map();
    this.blocked = new Map();
    this.events = [];
  }

  event(type, ip, details = {}) {
    this.events.push({ at: new Date(this.now()).toISOString(), type, ip: hashIp(ip), ...details });
    if (this.events.length > MAX_EVENTS) this.events.splice(0, this.events.length - MAX_EVENTS);
    console.warn(JSON.stringify({ security: true, type, ip: hashIp(ip), ...details }));
  }

  inspect(req) {
    const now = this.now();
    const ip = getClientIp(req);
    const block = this.blocked.get(ip);
    if (block && block.until > now) {
      return { blocked: true, retryAfterSeconds: Math.ceil((block.until - now) / 1000), reason: block.reason };
    }
    if (block) this.blocked.delete(ip);

    const target = String(req.url || "/").slice(0, 4096);
    let decodedTarget = target;
    try { decodedTarget = decodeURIComponent(target); } catch { /* malformed encodings are handled by the route parser */ }
    for (const rule of ATTACK_PATTERNS) {
      if (rule.pattern.test(target) || rule.pattern.test(decodedTarget)) {
        this.blocked.set(ip, { until: now + ATTACK_BLOCK_MS, reason: rule.type });
        this.event("attack_signature", ip, { category: rule.type, method: req.method, path: target.split("?")[0].slice(0, 180) });
        return { blocked: true, retryAfterSeconds: Math.ceil(ATTACK_BLOCK_MS / 1000), reason: rule.type };
      }
    }

    let bucket = this.requestBuckets.get(ip);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + WINDOW_MS };
      this.requestBuckets.set(ip, bucket);
    }
    bucket.count += 1;
    if (bucket.count > this.maxRequests) {
      this.event("rate_limit", ip, { method: req.method, path: target.split("?")[0].slice(0, 180), count: bucket.count });
      return { blocked: true, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)), reason: "rate_limit" };
    }

    if (this.requestBuckets.size > 10_000) this.prune(now);
    return { blocked: false, ip };
  }

  recordAuthFailure(req) {
    const ip = getClientIp(req);
    const now = this.now();
    const recent = (this.authFailures.get(ip) || []).filter(timestamp => timestamp > now - AUTH_WINDOW_MS);
    recent.push(now);
    this.authFailures.set(ip, recent);
    this.event("authentication_failure", ip, { failures: recent.length });
    if (recent.length >= AUTH_FAILURE_LIMIT) {
      this.blocked.set(ip, { until: now + BLOCK_MS, reason: "repeated_authentication_failures" });
      this.event("temporary_ip_block", ip, { durationSeconds: BLOCK_MS / 1000, reason: "repeated_authentication_failures" });
    }
  }

  recordAuthSuccess(req) {
    this.authFailures.delete(getClientIp(req));
  }

  authorizeAdmin(req) {
    if (!this.adminToken || this.adminToken.length < 32) return false;
    const match = String(req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
    return Boolean(match && safeEqual(match[1], this.adminToken));
  }

  dashboard() {
    const now = this.now();
    this.prune(now);
    return {
      ok: true,
      protection: "active",
      mode: "single-instance-memory",
      thresholds: {
        requestsPerMinutePerIp: this.maxRequests,
        failedAuthenticationsBeforeBlock: AUTH_FAILURE_LIMIT,
        authenticationWindowSeconds: AUTH_WINDOW_MS / 1000,
        temporaryBlockSeconds: BLOCK_MS / 1000,
        attackSignatureBlockSeconds: ATTACK_BLOCK_MS / 1000
      },
      activeBlocks: [...this.blocked.entries()]
        .filter(([, value]) => value.until > now)
        .map(([ip, value]) => ({ ip: hashIp(ip), reason: value.reason, expiresAt: new Date(value.until).toISOString() })),
      recentEvents: this.events.slice(-100).reverse()
    };
  }

  prune(now = this.now()) {
    for (const [key, value] of this.requestBuckets) if (value.resetAt <= now) this.requestBuckets.delete(key);
    for (const [key, values] of this.authFailures) {
      const active = values.filter(timestamp => timestamp > now - AUTH_WINDOW_MS);
      if (active.length) this.authFailures.set(key, active);
      else this.authFailures.delete(key);
    }
    for (const [key, value] of this.blocked) if (value.until <= now) this.blocked.delete(key);
  }
}

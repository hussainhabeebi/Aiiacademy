// Shared helpers for the Aii Academy API (Cloudflare Pages Functions, Web Crypto only).

const enc = new TextEncoder();
const dec = new TextDecoder();

export const now = () => new Date().toISOString();

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}

// ---------- input validation ----------
export function str(v, { max = 500, required = false, name = "field" } = {}) {
  if (v === undefined || v === null) v = "";
  if (typeof v !== "string" && typeof v !== "number") throw new HttpError(400, `${name} must be text`);
  v = String(v).trim();
  if (required && !v) throw new HttpError(400, `${name} is required`);
  if (v.length > max) throw new HttpError(400, `${name} is too long (max ${max})`);
  return v;
}
export function num(v, { min = 0, max = 1e9, name = "number", def = 0 } = {}) {
  if (v === undefined || v === null || v === "") return def;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new HttpError(400, `${name} must be between ${min} and ${max}`);
  return n;
}
export function oneOf(v, list, name = "value", def) {
  if ((v === undefined || v === null || v === "") && def !== undefined) return def;
  if (!list.includes(v)) throw new HttpError(400, `${name} must be one of: ${list.join(", ")}`);
  return v;
}
export function email(v, { required = true } = {}) {
  v = str(v, { max: 200, required, name: "email" }).toLowerCase();
  if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new HttpError(400, "email is not valid");
  return v;
}
export function date(v, name = "date") {
  v = str(v, { max: 10, name });
  if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new HttpError(400, `${name} must be YYYY-MM-DD`);
  return v || null;
}
export function password(v) {
  v = typeof v === "string" ? v : "";
  if (v.length < 8) throw new HttpError(400, "password must be at least 8 characters");
  if (v.length > 200) throw new HttpError(400, "password is too long");
  return v;
}

// ---------- encoding ----------
export const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
export const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

export function randomToken(bytes = 32) {
  return hex(crypto.getRandomValues(new Uint8Array(bytes)));
}
// Easy to type on a phone: two lowercase words and four digits, e.g. "mango-river-4821".
const WORDS = "apple mango lemon grape melon guava peach berry coral pearl amber olive cedar maple lotus jasmine tiger eagle river ocean island harbor garden forest meadow valley summit desert canyon sunny breeze cloud storm rainbow comet planet rocket falcon dolphin panda koala zebra camel parrot spice pepper ginger cocoa coffee honey sugar candle lantern bridge castle tower palace market bazaar school library pencil paper marble silver golden copper velvet cotton silk ribbon banner anchor compass sail kayak canoe".split(" ");
export function randomPassword() {
  const r = crypto.getRandomValues(new Uint32Array(3));
  return `${WORDS[r[0] % WORDS.length]}-${WORDS[r[1] % WORDS.length]}-${String(r[2] % 10000).padStart(4, "0")}`;
}
export async function sha256(s) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
}
export function safeEqual(a, b) {
  a = enc.encode(String(a));
  b = enc.encode(String(b));
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] || 0) ^ (b[i] || 0);
  return diff === 0;
}

// ---------- passwords (PBKDF2-SHA256; Workers allow up to 100k iterations) ----------
const ITER = 100000;
async function pbkdf2(pw, salt, iter) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256);
}
export async function hashPassword(pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITER}$${b64(salt)}$${b64(await pbkdf2(pw, salt, ITER))}`;
}
export async function verifyPassword(pw, stored) {
  if (!stored || typeof pw !== "string") return false;
  const [kind, iter, salt, hash] = stored.split("$");
  if (kind !== "pbkdf2") return false;
  return safeEqual(b64(await pbkdf2(pw, unb64(salt), Number(iter))), hash);
}

// ---------- secret encryption (AES-GCM, key derived from the ENCRYPTION_KEY secret) ----------
async function aesKey(secret) {
  if (!secret || secret.length < 16) throw new HttpError(500, "ENCRYPTION_KEY secret is not set (min 16 characters)");
  const raw = await crypto.subtle.digest("SHA-256", enc.encode(secret));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function encrypt(secret, plain) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(secret), enc.encode(plain));
  return `${b64(iv)}:${b64(ct)}`;
}
export async function decrypt(secret, stored) {
  const [iv, ct] = stored.split(":");
  return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await aesKey(secret), unb64(ct)));
}

// ---------- cookies ----------
export function getCookie(req, name) {
  const m = (req.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}
export function setCookie(name, value, maxAge) {
  return `${name}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

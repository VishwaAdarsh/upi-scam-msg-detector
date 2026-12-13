import crypto from "node:crypto";
import type { OutputLanguage } from "./types";

export type { OutputLanguage };

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString("hex");

function getServerSecret(): string {
  return process.env.PHONE_HASH_SECRET || EPHEMERAL_SECRET;
}

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;
const OTP_RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_REQUESTS_PER_WINDOW = 3;

interface OtpRecord {
  otpHash: string;
  expiresAt: number;
  attempts: number;
  language: OutputLanguage;
}

interface VerifiedGuardRecord {
  phoneHash: string;
  maskedPhone: string;
  language: OutputLanguage;
  verifiedAt: number;
}

const otpStore = new Map<string, OtpRecord>();
const otpRateStore = new Map<string, number[]>();
const verifiedGuards = new Map<string, VerifiedGuardRecord>();

/**
 * Normalizes and validates an Indian 10-digit mobile number (+91[6-9]XXXXXXXXX).
 */
export function normalizeIndianPhone(raw: string): string | null {
  const digitsOnly = raw.replace(/[\s\-()]/g, "");
  const match = digitsOnly.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  if (!match) return null;
  return `+91${match[1]}`;
}

export function maskPhoneNumber(e164: string): string {
  // e.g. +919876543210 -> +91 ******3210
  return `${e164.slice(0, 3)} ******${e164.slice(-4)}`;
}

export function hashPhone(e164: string): string {
  return crypto
    .createHmac("sha256", getServerSecret())
    .update(e164)
    .digest("hex");
}

function hashOtp(phoneHash: string, otp: string): string {
  return crypto
    .createHmac("sha256", getServerSecret())
    .update(`${phoneHash}:${otp}`)
    .digest("hex");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (!/^[0-9a-f]+$/i.test(a) || !/^[0-9a-f]+$/i.test(b) || a.length !== b.length) {
    return false;
  }
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function issueGuardToken(phoneHash: string): string {
  const payload = `${phoneHash}.${Date.now()}`;
  const sig = crypto
    .createHmac("sha256", getServerSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyGuardToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [phoneHash, ts, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getServerSecret())
    .update(`${phoneHash}.${ts}`)
    .digest("hex");
  if (!timingSafeHexEqual(sig, expectedSig)) return null;
  return phoneHash;
}

export function requestPhoneOtp(
  rawPhone: string,
  language: OutputLanguage,
  clientIp: string
):
  | {
      ok: true;
      maskedPhone: string;
      expiresInSeconds: number;
      otpCode: string;
    }
  | { ok: false; error: string; status: 400 | 429 } {
  const normalized = normalizeIndianPhone(rawPhone);
  if (!normalized) {
    return {
      ok: false,
      error: "Enter a valid 10-digit Indian mobile number.",
      status: 400,
    };
  }

  const pHash = hashPhone(normalized);
  const rateKey = `${clientIp}:${pHash}`;
  const now = Date.now();
  const recent = (otpRateStore.get(rateKey) ?? []).filter(
    (t) => now - t < OTP_RATE_WINDOW_MS
  );

  if (recent.length >= MAX_OTP_REQUESTS_PER_WINDOW) {
    return {
      ok: false,
      error: "Too many OTP requests. Please wait 10 minutes before trying again.",
      status: 429,
    };
  }

  recent.push(now);
  otpRateStore.set(rateKey, recent);

  const otpCode = String(crypto.randomInt(100000, 1000000));
  otpStore.set(pHash, {
    otpHash: hashOtp(pHash, otpCode),
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
    language,
  });

  return {
    ok: true,
    maskedPhone: maskPhoneNumber(normalized),
    expiresInSeconds: OTP_TTL_MS / 1000,
    otpCode,
  };
}

export function verifyPhoneOtp(
  rawPhone: string,
  otpInput: string
):
  | {
      ok: true;
      maskedPhone: string;
      guardToken: string;
      language: OutputLanguage;
    }
  | { ok: false; error: string; status: 400 | 401 | 429 } {
  const normalized = normalizeIndianPhone(rawPhone);
  if (!normalized) {
    return { ok: false, error: "Invalid mobile number.", status: 400 };
  }

  const cleanOtp = otpInput.trim();
  if (!/^\d{6}$/.test(cleanOtp)) {
    return { ok: false, error: "Enter the 6-digit OTP code.", status: 400 };
  }

  const pHash = hashPhone(normalized);
  const record = otpStore.get(pHash);
  if (!record) {
    return {
      ok: false,
      error: "No active OTP found. Please request a new OTP.",
      status: 401,
    };
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(pHash);
    return {
      ok: false,
      error: "OTP has expired. Please request a new OTP.",
      status: 401,
    };
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    otpStore.delete(pHash);
    return {
      ok: false,
      error: "Too many incorrect OTP attempts. Request a new OTP.",
      status: 429,
    };
  }

  const candidateHash = hashOtp(pHash, cleanOtp);
  if (!timingSafeHexEqual(candidateHash, record.otpHash)) {
    record.attempts += 1;
    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      otpStore.delete(pHash);
      return {
        ok: false,
        error: "Too many incorrect OTP attempts. Request a new OTP.",
        status: 429,
      };
    }
    return {
      ok: false,
      error: `Incorrect OTP. ${MAX_OTP_ATTEMPTS - record.attempts} attempt(s) remaining.`,
      status: 401,
    };
  }

  // Single-use OTP: delete immediately upon verification
  otpStore.delete(pHash);

  const maskedPhone = maskPhoneNumber(normalized);
  verifiedGuards.set(pHash, {
    phoneHash: pHash,
    maskedPhone,
    language: record.language,
    verifiedAt: Date.now(),
  });

  return {
    ok: true,
    maskedPhone,
    guardToken: issueGuardToken(pHash),
    language: record.language,
  };
}

export function disconnectPhoneGuard(guardToken: string): boolean {
  const pHash = verifyGuardToken(guardToken);
  if (!pHash) return false;
  otpStore.delete(pHash);
  return verifiedGuards.delete(pHash);
}

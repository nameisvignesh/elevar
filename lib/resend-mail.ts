import { NextRequest } from 'next/server';
import { Resend } from 'resend';

export const STUDIO_EMAIL = 'elevardigitalstudio@gmail.com';
const DEFAULT_FROM = 'Elevar Studio <onboarding@resend.dev>';

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitBuckets = new Map<string, number[]>();

const CONSUMER_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
]);

function extractDomain(address: string): string {
  const match = address.match(/<([^>]+)>/);
  const email = (match ? match[1] : address).trim().toLowerCase();
  const atIdx = email.lastIndexOf('@');
  return atIdx === -1 ? '' : email.slice(atIdx + 1);
}

export function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const configuredFrom = process.env.RESEND_FROM_EMAIL?.trim() || '';
  const fromDomain = extractDomain(configuredFrom);
  const isPublicWebmail = CONSUMER_EMAIL_DOMAINS.has(fromDomain);
  const from = configuredFrom && !isPublicWebmail ? configuredFrom : DEFAULT_FROM;
  const bookingTo = STUDIO_EMAIL;
  const careerTo = STUDIO_EMAIL;

  return {
    apiKey,
    from,
    bookingTo,
    careerTo,
    resend: apiKey ? new Resend(apiKey) : null,
  };
}

export function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (char) => entities[char] || char);
}

const MAX_RATE_LIMIT_BUCKETS = 1000;

export function stripControlChars(value: string, allowNewlines = false): string {
  const pattern = allowNewlines
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;
  return value.replace(pattern, '').trim();
}

export function cleanHeaderValue(value: string): string {
  return stripControlChars(value.replace(/[\r\n]+/g, ' '), false);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254 || /[\r\n\s]/.test(email)) return false;
  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || local.length > 64 || domain.includes('..')) return false;
  if (domain.startsWith('.') || domain.endsWith('.')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    return Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isAllowedRequestOrigin(request: NextRequest): boolean {
  const fetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (fetchSite === 'cross-site') return false;

  const origin = request.headers.get('origin')?.trim();
  if (!origin) return true;

  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim().toLowerCase();
  const host = request.headers.get('host')?.split(',')[0]?.trim().toLowerCase();
  const expectedHost = forwardedHost || host;
  if (!expectedHost) return false;

  return originHost === expectedHost;
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const candidate = forwarded
    ? forwarded.split(',')[0]?.trim()
    : request.headers.get('x-real-ip')?.trim();
  if (!candidate) return 'unknown';
  const cleaned = candidate.replace(/[^0-9a-fA-F.:]/g, '').slice(0, 64);
  return cleaned || 'unknown';
}

function pruneRateLimitBuckets(now: number) {
  rateLimitBuckets.forEach((timestamps, key) => {
    const active = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
    if (active.length === 0) rateLimitBuckets.delete(key);
    else rateLimitBuckets.set(key, active);
  });

  if (rateLimitBuckets.size >= MAX_RATE_LIMIT_BUCKETS) {
    const oldestKey = rateLimitBuckets.keys().next().value;
    if (oldestKey) rateLimitBuckets.delete(oldestKey);
  }
}

export function isRateLimited(bucket: string, ip: string): boolean {
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  if (rateLimitBuckets.size >= MAX_RATE_LIMIT_BUCKETS / 2) {
    pruneRateLimitBuckets(now);
  }
  const timestamps = (rateLimitBuckets.get(key) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitBuckets.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitBuckets.set(key, timestamps);
  return false;
}

export function formatResendError(error: { name?: string; message?: string; statusCode?: number | null } | null | undefined): string {
  const raw = typeof error?.message === 'string' ? error.message.trim() : '';
  const lower = raw.toLowerCase();

  if (lower.includes('only send testing emails to your own email address')) {
    return `Resend cannot deliver to ${STUDIO_EMAIL} with the current API key yet. Verify your domain at resend.com/domains and set RESEND_FROM_EMAIL (e.g. Elevar <hello@elevardigitalstudio.in>), or use a RESEND_API_KEY from a Resend account owned by ${STUDIO_EMAIL}.`;
  }
  if (lower.includes('domain is not verified') || lower.includes('verify a domain')) {
    return `Resend sending domain is not verified: ${raw}`;
  }
  if (lower.includes('api key is invalid') || error?.statusCode === 401) {
    return 'Resend rejected RESEND_API_KEY as invalid. Please check your key in environment secrets.';
  }
  if (raw) {
    return `Resend error: ${raw.slice(0, 260)}`;
  }
  return 'Could not send email via Resend. Please verify RESEND_API_KEY and your sending domain.';
}

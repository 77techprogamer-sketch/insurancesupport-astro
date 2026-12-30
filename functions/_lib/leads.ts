// functions/_lib/leads.ts
//
// Shared plumbing for every lead-capturing Pages Function.
//
// Before this file existed, contact-submit, lead-capture and newsletter-signup
// each validated the input, tried to store it, swallowed every error and
// returned success no matter what happened. A visitor who typed a phone number
// was told "we will call you back" even when nothing had been stored and nobody
// had been told. This module is the one place that decides whether an enquiry
// actually reached a human, so the answer cannot differ between forms.
//
// An enquiry counts as delivered only when BOTH of these succeed:
//   1. it is written to the LEADS_DB D1 database, and
//   2. a notification email reaches the advisor's inbox.
// If either step fails the visitor is told, in words, to phone the practice
// instead. No success is reported for an enquiry that went nowhere.

export type LeadType = 'contact_form' | 'lead_magnet' | 'newsletter';

export interface LeadInput {
  type: LeadType;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  category?: string | null;
  message?: string | null;
  /** Anything extra worth keeping: insurer, amount band, source page, magnet slug. */
  extra?: Record<string, unknown>;
}

/** Shown to the visitor whenever we could not deliver their enquiry. */
export const CALL_FALLBACK =
  'Please call +91-9986634506 and we will take the details over the phone.';

// The inbox that already runs the practice's Google presence.
const DEFAULT_NOTIFY_TO = '77tech.progamer@gmail.com';
// Must belong to the sending domain onboarded to Cloudflare Email Service.
const DEFAULT_NOTIFY_FROM = 'leads@insurancesupport.online';

const MIN_FILL_MS = 2500;
const MAX_FORM_AGE_MS = 6 * 60 * 60 * 1000;

const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: CORS_HEADERS });
}

export function preflight(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

/** A failure the visitor is allowed to see, with the status to send back. */
export class LeadError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = 'LeadError';
    this.status = status;
  }
}

/** Turn any thrown value into the response the form should show. */
export function failure(error: unknown): Response {
  if (error instanceof LeadError) {
    return json({ success: false, error: `${error.message} ${CALL_FALLBACK}` }, error.status);
  }
  console.error('lead handler failed unexpectedly:', error);
  return json({ success: false, error: `Something went wrong on our side. ${CALL_FALLBACK}` }, 500);
}

export function getClientIP(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

// In-memory and per-isolate, so it resets on deploy and does not span the edge.
// It stops one client hammering one endpoint; it is not a substitute for
// Cloudflare's own rate limiting.
const buckets = new Map<string, { count: number; resetAt: number }>();

export function overRateLimit(bucket: string, ip: string, maxPerHour: number): boolean {
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const record = buckets.get(key);
  if (!record || now > record.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (record.count >= maxPerHour) return true;
  record.count += 1;
  return false;
}

export async function readBody(request: Request): Promise<Record<string, unknown>> {
  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    throw new LeadError('We could not read the form you sent.', 400);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new LeadError('We could not read the form you sent.', 400);
  }
  return parsed as Record<string, unknown>;
}

/**
 * Captcha without a third party or a key: a field hidden from people, and a
 * clock that says the form was actually filled in rather than posted.
 * Returns the reason when the submission looks automated, or null when it does not.
 */
export function looksAutomated(body: Record<string, unknown>): string | null {
  const honey = body._hp;
  if (typeof honey === 'string' && honey.trim() !== '') return 'honeypot field was filled';

  const started = Number(body._ts);
  if (!Number.isFinite(started) || started <= 0) return 'form timestamp missing';

  const age = Date.now() - started;
  if (age < MIN_FILL_MS) return 'submitted faster than a person can fill the form';
  if (age > MAX_FORM_AGE_MS) return 'form was stale';
  return null;
}

/** Last ten digits, so +91 99866 34506 and 099866 34506 store the same. */
export function normalizePhone(raw: unknown): string | null {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length < 10) return null;
  return digits.slice(-10);
}

export function isValidEmail(raw: unknown): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(raw ?? '').trim());
}

/** Write the enquiry to D1. Throws when it could not be stored. */
export async function storeLead(
  env: any,
  lead: LeadInput,
  request: Request,
  ip: string,
): Promise<{ id: string; createdAt: string; record: Record<string, unknown> }> {
  if (!env?.LEADS_DB) {
    throw new LeadError('Enquiry storage is not configured on this deployment.', 503);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const record = {
    id,
    type: lead.type,
    name: lead.name ?? null,
    email: lead.email ?? null,
    phone: lead.phone ?? null,
    category: lead.category ?? null,
    message: lead.message ?? null,
    ip,
    userAgent: request.headers.get('User-Agent') || 'unknown',
    referer: request.headers.get('Referer') || 'direct',
    ...(lead.extra || {}),
    createdAt,
  };

  try {
    await env.LEADS_DB.prepare(
      `INSERT INTO leads (id, type, name, email, phone, category, message, ip, user_agent, referer, data, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        lead.type,
        lead.name ?? null,
        lead.email ?? null,
        lead.phone ?? null,
        lead.category ?? null,
        lead.message ?? null,
        ip,
        record.userAgent,
        record.referer,
        JSON.stringify(record),
        createdAt,
      )
      .run();
  } catch (error) {
    console.error('D1 insert failed:', error);
    throw new LeadError('We could not record your request.', 503);
  }

  return { id, createdAt, record };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Email the enquiry to the advisor through Cloudflare Email Service.
 * Throws when the message was not accepted, so the visitor is never told a
 * notification happened when it did not.
 */
export async function notifyByEmail(
  env: any,
  subject: string,
  lines: string[],
): Promise<void> {
  const accountId = env?.CF_ACCOUNT_ID;
  const token = env?.CF_EMAIL_TOKEN;
  const to = env?.LEAD_NOTIFY_TO || DEFAULT_NOTIFY_TO;
  const from = env?.LEAD_NOTIFY_FROM || DEFAULT_NOTIFY_FROM;

  if (!accountId || !token) {
    console.error(
      'Email notification is not configured: set the CF_ACCOUNT_ID and CF_EMAIL_TOKEN secrets. See LEAD-FORMS-SETUP.md.',
    );
    throw new LeadError('We could not alert the advisor.', 503);
  }

  const text = lines.join('\n');
  const html = `<pre style="font:14px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap">${escapeHtml(text)}</pre>`;

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ to, from, subject, text, html }),
      },
    );
  } catch (error) {
    console.error('Email notification request failed:', error);
    throw new LeadError('We could not alert the advisor.', 503);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('Email notification rejected:', response.status, detail.slice(0, 500));
    throw new LeadError('We could not alert the advisor.', 503);
  }
}

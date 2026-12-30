// functions/lead-capture.ts
// Cloudflare Pages Function - lead magnet forms.
//
// This used to insert a `magnet_slug` column that schema.sql never created, and
// wrap the failure in a try/catch that swallowed it, so the visitor was shown
// the download even when the lead was never stored. It now writes only columns
// that exist, and reports success only after the lead is stored and emailed.

import {
  LeadError,
  failure,
  getClientIP,
  isValidEmail,
  json,
  looksAutomated,
  normalizePhone,
  notifyByEmail,
  overRateLimit,
  preflight,
  readBody,
  storeLead,
} from './_lib/leads';

interface Magnet {
  slug: string;
  title: string;
}

const magnets: Magnet[] = [
  { slug: 'claim-checklist', title: 'Insurance Claim Rejection Checklist and Timeline Tracker' },
  { slug: 'term-comparison', title: 'Term Insurance Claim-Proof Checklist' },
  { slug: 'health-claim-denial', title: 'Health Insurance Claim Denial: Document and Response Checklist' },
  { slug: 'irdai-complaint', title: 'Insurance Ombudsman Complaint Preparation Toolkit' },
  { slug: 'policy-review-checklist', title: 'Printable Insurance Policy Review Checklist' },
];

const MAX_PER_HOUR = 5;

// Fields the form sends for its own purposes; they are not lead data.
const INTERNAL_FIELDS = ['magnetSlug', '_hp', '_ts', 'page'];

export async function onRequestPost(context: any) {
  const { request, env } = context;
  const ip = getClientIP(request);

  try {
    if (overRateLimit('lead-magnet', ip, MAX_PER_HOUR)) {
      throw new LeadError('Too many requests from this connection. Please try again in an hour.', 429);
    }

    const body = await readBody(request);

    const automated = looksAutomated(body);
    if (automated) {
      console.warn(`lead-capture: ignored automated submission (${automated}) from ${ip}`);
      return json({ success: true, message: 'Thank you.' });
    }

    const magnetSlug = String(body.magnetSlug ?? '').trim();
    const magnet = magnets.find((m) => m.slug === magnetSlug);
    if (!magnet) throw new LeadError('We could not tell which guide you asked for.', 400);

    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const phone = normalizePhone(body.phone);

    if (!name) throw new LeadError('Please enter your name.', 400);
    if (!email) throw new LeadError('Please enter your email address.', 400);
    if (!isValidEmail(email)) throw new LeadError('Please check the email address.', 400);
    if (!phone) throw new LeadError('Please enter a valid 10-digit phone number.', 400);

    const extra: Record<string, unknown> = { magnetSlug, magnetTitle: magnet.title };
    for (const [key, value] of Object.entries(body)) {
      if (INTERNAL_FIELDS.includes(key)) continue;
      if (['name', 'email', 'phone'].includes(key)) continue;
      extra[key] = value;
    }

    const stored = await storeLead(
      env,
      {
        type: 'lead_magnet',
        name,
        email,
        phone,
        category: magnetSlug,
        message: `Lead magnet: ${magnet.title}`,
        extra,
      },
      request,
      ip,
    );

    const detailLines = Object.entries(extra)
      .filter(([key]) => !['magnetSlug', 'magnetTitle'].includes(key))
      .map(([key, value]) => `  ${key}: ${String(value ?? '')}`);

    await notifyByEmail(env, `New guide request: ${magnet.title} - ${name} (${phone})`, [
      'Someone asked for a free guide on insurancesupport.online.',
      '',
      `Guide:     ${magnet.title} (${magnetSlug})`,
      `Name:      ${name}`,
      `Email:     ${email}`,
      `Phone:     ${phone}`,
      ...detailLines,
      '',
      `Reference: ${stored.id}`,
      `Received:  ${stored.createdAt}`,
      `IP:        ${ip}`,
    ]);

    return json({
      success: true,
      magnetTitle: magnet.title,
      message: 'Lead captured successfully',
    });
  } catch (error) {
    return failure(error);
  }
}

export async function onRequestOptions() {
  return preflight();
}

// functions/contact-submit.ts
// Cloudflare Pages Function - contact and callback forms.
//
// This endpoint used to answer `success: true` unconditionally: the KV write
// pointed at a binding that was never declared, the D1 write was wrapped in a
// try/catch that swallowed its own failure, and nothing notified anyone. A
// visitor could leave a phone number, be told Hari would call, and hear nothing.
// It now reports success only after the enquiry is stored and emailed.

import {
  CALL_FALLBACK,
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

const MAX_PER_HOUR = 10;

export async function onRequestPost(context: any) {
  const { request, env } = context;
  const ip = getClientIP(request);

  try {
    if (overRateLimit('contact', ip, MAX_PER_HOUR)) {
      throw new LeadError('Too many requests from this connection. Please try again in an hour.', 429);
    }

    const body = await readBody(request);

    const automated = looksAutomated(body);
    if (automated) {
      // Answer as if it worked so a script does not retry, and record nothing.
      console.warn(`contact-submit: ignored automated submission (${automated}) from ${ip}`);
      return json({ success: true, message: 'Thank you.' });
    }

    const name = String(body.name ?? '').trim();
    const phone = normalizePhone(body.phone);
    const message = String(body.message ?? '').trim();
    const email = body.email ? String(body.email).trim().toLowerCase() : null;
    const category = body.category ? String(body.category).trim() : null;
    const insurer = body.insurer ? String(body.insurer).trim() : null;
    const amountBand = body.amountBand ? String(body.amountBand).trim() : null;
    const page = body.page ? String(body.page).trim().slice(0, 200) : null;

    if (!name) throw new LeadError('Please enter your name.', 400);
    if (!phone) throw new LeadError('Please enter a valid 10-digit phone number.', 400);
    if (!message) throw new LeadError('Please tell us what you need help with.', 400);
    if (email && !isValidEmail(email)) throw new LeadError('Please check the email address.', 400);

    const lead = {
      type: 'contact_form' as const,
      name,
      email,
      phone,
      category,
      message,
      extra: { insurer, amountBand, page },
    };

    const stored = await storeLead(env, lead, request, ip);

    await notifyByEmail(env, `New enquiry: ${category || 'General'} - ${name} (${phone})`, [
      'A new enquiry came in through insurancesupport.online.',
      '',
      `Name:      ${name}`,
      `Phone:     ${phone}`,
      `Email:     ${email || '-'}`,
      `Need:      ${category || '-'}`,
      `Insurer:   ${insurer || '-'}`,
      `Amount:    ${amountBand || '-'}`,
      `Page:      ${page || '-'}`,
      `Message:   ${message}`,
      '',
      `Reference: ${stored.id}`,
      `Received:  ${stored.createdAt}`,
      `IP:        ${ip}`,
    ]);

    return json({
      success: true,
      message: 'Your message has been sent successfully. Hari Kotian will contact you shortly.',
    });
  } catch (error) {
    return failure(error);
  }
}

export async function onRequestOptions() {
  return preflight();
}

// Kept so a browser that lands here by accident is told what the endpoint is
// for rather than getting Cloudflare's generic 405.
export async function onRequestGet() {
  return json({ success: false, error: `This endpoint accepts POST from the enquiry forms. ${CALL_FALLBACK}` }, 405);
}

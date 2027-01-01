// functions/newsletter-signup.ts
// Cloudflare Pages Function - newsletter subscription.
//
// Same defect as the enquiry endpoints: it returned success whether or not the
// row was written. A newsletter signup is not an enquiry that needs a person
// alerted, so it reports success only once the address is actually stored.

import {
  LeadError,
  failure,
  getClientIP,
  isValidEmail,
  json,
  looksAutomated,
  overRateLimit,
  preflight,
  readBody,
  storeLead,
} from './_lib/leads';

const MAX_PER_HOUR = 5;

export async function onRequestPost(context: any) {
  const { request, env } = context;
  const ip = getClientIP(request);

  try {
    if (overRateLimit('newsletter', ip, MAX_PER_HOUR)) {
      throw new LeadError('Too many requests from this connection. Please try again in an hour.', 429);
    }

    const body = await readBody(request);

    const automated = looksAutomated(body);
    if (automated) {
      console.warn(`newsletter-signup: ignored automated submission (${automated}) from ${ip}`);
      return json({ success: true, message: 'Successfully subscribed to newsletter.' });
    }

    const email = String(body.email ?? '').trim().toLowerCase();
    if (!email) throw new LeadError('Please enter your email address.', 400);
    if (!isValidEmail(email)) throw new LeadError('Please check the email address.', 400);

    await storeLead(
      env,
      {
        type: 'newsletter',
        email,
        message: 'Newsletter signup',
        extra: { source: body.page ? String(body.page).slice(0, 200) : null },
      },
      request,
      ip,
    );

    return json({ success: true, message: 'Successfully subscribed to newsletter.' });
  } catch (error) {
    return failure(error);
  }
}

export async function onRequestOptions() {
  return preflight();
}

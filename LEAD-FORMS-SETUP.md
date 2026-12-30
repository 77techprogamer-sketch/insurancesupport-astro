# Lead forms: what has to be true before this works

The four forms on the site now report success only when the enquiry was both
stored and emailed to the advisor. That means the deployment needs four things
set up before it goes live. If they are missing the forms will say
"we could not alert the advisor, please call" instead of quietly swallowing the
enquiry, which is the point, but it is not what a visitor should see on a
working site.

Do these first, then deploy.

## 1. Create the table

```
npx wrangler d1 migrations apply insurance_leads_db --remote
```

This creates `leads` if it is missing. If the table already exists, check it has
the columns the code writes:

```
npx wrangler d1 execute insurance_leads_db --remote --command "PRAGMA table_info(leads)"
```

`id, type, name, email, phone, category, message, ip, user_agent, referer, data,
created_at` are all used.

## 2. Onboard the domain for sending

Cloudflare dashboard > Compute > Email Service > Email Sending > Onboard Domain,
and pick `insurancesupport.online`.

This adds records under `cf-bounce.insurancesupport.online` plus DKIM and, if the
domain has no DMARC record yet, a `_dmarc` TXT record. It does not touch the MX
records, so the existing Namecheap mail forwarding on the domain keeps working.
Worth a look at `_dmarc` after it runs: the records Cloudflare adds set
`p=reject`, which is a policy change for the whole domain.

## 3. Verify the inbox

Email Service > Destination Addresses, add `77tech.progamer@gmail.com` and click
the link it sends. On the Workers Free plan a send is only allowed to a verified
destination address. Verified destinations also do not count against the daily
sending quota.

## 4. Give the Pages Function a way to send

Create a Cloudflare API token with the Email Sending permission, then set it on
the Pages project as an encrypted secret:

```
npx wrangler pages secret put CF_EMAIL_TOKEN --project-name insurancesupport-online
npx wrangler pages secret put CF_ACCOUNT_ID --project-name insurancesupport-online
```

`CF_ACCOUNT_ID` is the account id from the dashboard URL, not a secret, but it
lives next to the token.

Optional overrides, both defaulted in code:

| Variable | Default |
| --- | --- |
| `LEAD_NOTIFY_TO` | `77tech.progamer@gmail.com` |
| `LEAD_NOTIFY_FROM` | `leads@insurancesupport.online` (must be on the onboarded domain) |

Secrets are read at request time, so they apply without a redeploy, but the
deployment has to exist first.

## What the forms now do

Every submission goes through `functions/_lib/leads.ts`, in this order:

1. rate limit per IP, per endpoint
2. validate the fields
3. bot check: a hidden field a person cannot see, and a clock that rejects a
   form submitted in under 2.5 seconds or held open for more than six hours
4. write the row to `leads`
5. email the enquiry to `LEAD_NOTIFY_TO`

If step 4 or 5 fails the visitor is told, with the practice's phone number. A
row written but not emailed is still in the table, so nothing is lost.

Newsletter signups are stored and not emailed: a subscription is not an enquiry
that needs someone woken up. They report success only once the row is written.

# Production inquiry tracking

The production Apps Script receiver remains version 15 as last inspected on 2026-12-14. The revised receiver code is prepared but not deployed; see `google-apps-script/DEPLOY-2026-12-14.md`. Website functions support this legacy receiver with a single POST per attempt. Full structured Events v2 and persistent inquiry-ID deduplication activate only after the revised receiver is deployed.

- The existing 工作表2 tab is retained. It records page_view, whatsapp_click, quote_click, email_click, form_start, form_blocked, form_submit_attempt, form_submit_error, and form_submit_success.
- The source/button field includes error status and reason for diagnostic events.
- Verified inquiries are also stored with their full details in Form Submissions.
- Existing notification recipients remain inflatablesgame@gmail.com and lanna@yicinflatables.com.
- Email notification failure is returned as notificationSent:false after the inquiry is stored. The Pages endpoint can try an optional Resend backup without repeating the saved row.
- Browser form_submit_success events are acknowledged by /api/analytics but are not forwarded as a second inquiry. Only /api/inquiry records a verified lead and sends notifications.

## Updating the existing Apps Script

Open the bound script from the YIC Inquiry Events sheet. Update the code, save, and use Deploy > Manage deployments > Edit > New version > Deploy. Preserve the existing execution identity and access settings. Saving code alone does not update a published version.

The production receiver uses the existing Web App access model. Its URL is stored as the encrypted GOOGLE_SHEETS_WEBHOOK_URL variable in Cloudflare Pages. No new Web App credentials or extra query key are required for this compatible receiver.

## Cloudflare

The production project is yicinflatables-website; main deploys automatically with npm run build and output dist.

Existing production variables:
- GOOGLE_SHEETS_WEBHOOK_URL: encrypted receiver URL
- TURNSTILE_SECRET_KEY: encrypted server-side Turnstile key

Optional email fallback requires all three variables: RESEND_API_KEY, INQUIRY_FROM_EMAIL (verified Resend sender), and INQUIRY_BACKUP_EMAIL. These were not configured when inspected on 2026-12-12; do not invent values.

After changing a runtime variable, deploy again so the new deployment uses it.

## Validation

Open a product and click Request a quote. Check 工作表2 for quote_click and focus a form field to check form_start. These actions do not submit a lead or send notification emails. Distinguish manually generated diagnostic events from prospects.

A real delivery test requires explicit authorization and designated synthetic contact details; it sends email to the existing notification recipients. A mailto draft is not a delivered inquiry.

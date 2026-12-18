# Search and measurement

Use the existing Vercel production project and canonical www host. Content lives in content/*.mdx. Set publishedAt on first publication and updatedAt for substantive changes. Review the archive, homepage, service and other editorial dates in src/lib/site.ts and src/app/sitemap.ts when their content changes. Preserve intentional noindex entries and existing redirects. Run pnpm lint, pnpm typecheck, pnpm test and pnpm build with pnpm 9.15.9.

## IndexNow

The key file under public is a public ownership challenge. Its name must match the key in scripts/indexnow.mjs. The script has no deploy hooks in the render or build process. It reads only the production sitemap, checks the deployed revision, verifies the key and validates updated pages or permanent redirects and removals before sending one batch. It compares explicit editorial dates, so bump the date for a material change. Use an ISO timestamp for a second release on the same day.

The main branch workflow is the notification writer. It waits for the matching production revision independently of Vercel. It restores the last successful run’s public URL dates and saves them as an artifact after a successful check. The initial run after d8e06e4 seeds the already submitted dates without resending. If the artifact expires or is missing, the job stops. Restore the last verified dates before retrying, or use a reviewed one-time baseline on an unchanged deployment. Confirm any ambiguous submission before re-running a job.

For manual operation only, disable automation first. Before first use, run `node scripts/indexnow.mjs --baseline` against the current production release. Keep .indexnow.json private to the runner. It records public paths and dates only. Do not overwrite it between releases. After Vercel aliases production, use `node scripts/indexnow.mjs --check COMMIT_SHA` to preview. Use `--submit` with the same full commit SHA to submit if there is no active automation. Check for HTTP 200 or 202 and keep the new state. For a 429 honour Retry-After, and for a timeout check Bing before retrying. A 202 awaits key validation. Neither status proves indexing. Never send a sitemap full of unchanged URLs to reconstruct lost state.

## GA4

One Google tag, explicit page views and Enhanced Measurement off. Keep automatic history, outbound and form measurement off to avoid double counts and disclosure of user input. Allow only published paths, fixed labels and selected referring hosts. A missing referrer, a stripped campaign parameter or a blocked tag limits attribution. No user or submission IDs, free text, arbitrary URLs, ad signals or internal campaign tags. The GA4 event dimensions are page_type, service_name, cta_location, contact_method enquiry_category, article_slug, content_topic and service_category. Use the built-in page path to distinguish a submission on a note from one on its immediate linked service. The service carries the article slug and topic for that in-app transition only. No persistent marketing attribution is stored.

| Action | Event |
| --- | --- |
| Direct visit or changed public pathname | page_view |
| Thirty visible seconds with note text on screen and the halfway point reached | note_engaged |
| Service or case study opens | service_view or project_view |
| Service navigation from a note or other page | note_to_service_click or cta_click |
| Jump to an enquiry on a note or service | note_to_contact_click or service_cta_click |
| General contact opens or inline form starts | contact_click |
| Professional profile, project, telephone or mail link | social_click, external_project_click, phone_click or email_click |
| Failed form request | contact_submit_error |
| Contact endpoint returns a successful accepted response after provider acceptance | generate_lead |

The lead is a confirmed submission. Verify delivery, sales qualification and project value separately. Segment project and business_profile from job and collaboration. Contact interactions count steps. Use sessions containing an interaction for a rate. Do not add service_view to page_view for page totals. The previous custom events were contact_open, contact_submit_success, linkedin_click and call_click. Preserve their historical reports. Do not derive a second lead event in GA from the old names. No booking confirmation, resume download or separate note view is implemented.

## Release checks

Check the first load, a Markdown link to a service, a contact jump, browser back and forward, and a device-width change. Expect one page_view per path transition and none for just a hash. Use a local intercepted request for both rejected and accepted form responses. Never send test messages to the live email provider or count simulated leads as production enquiries.

## How to use the events

Use acquisition and page_view to choose which customer need to address. Compare note_engaged with article views before changing an opening or a worked example. Check note_to_service_click, cta_click and service_view for gaps between intent and arrival. Contact events show where to simplify the handoff. Check contact_submit_error before spending time on more traffic. Reconcile generate_lead with delivery and qualification privately. Use project_view, external_project_click and social_click to see where visitors seek proof. None of these checks requires reading a visitor’s message.

GA4 content_group describes the current page. Use page_type for all services or all notes, and service_category for problem areas. Shopify requests use the repair service. They keep the Shopify category when they arrive from a Shopify note. The public page slug in service_name identifies the destination. A technical note can remain useful without a direct sales outcome.

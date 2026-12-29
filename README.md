# PerkStack

[Production directory](https://perkstack-nu.vercel.app/) · [Admin dashboard](https://perkstack-nu.vercel.app/admin)

The directory uses Next.js App Router, TypeScript, Tailwind CSS, Motion, Lucide and Supabase PostgreSQL. Node 24 is recommended. The hosted project is linked to the PerkStack Supabase instance in US East.

## Discovery

Start on the homepage or open [Student Benefits](https://perkstack-nu.vercel.app/student-benefits), [Free AI Subscriptions](https://perkstack-nu.vercel.app/free-ai), [Free Entertainment Subscriptions](https://perkstack-nu.vercel.app/free-entertainment) or [Explore](https://perkstack-nu.vercel.app/explore). The AI page separates paid student discounts from its default selection. Use the main search to look across sections. Results can be shared by copying the filtered URL. Saved items, recent history and country preferences are specific to each browser.

## Run locally

From this folder, run `npm ci`, then `npm run dev`. Visit [localhost](http://localhost:3000). Run `npm run check`, `npm test` and `npm run build` before deployment. The webpack dev script supports systems without macOS FSEvents. Set `WATCHPACK_POLLING=true` if your shell has a low file watcher limit.

The original working folder contains a private, ignored `.env.local` configured for the live database. Changes made through that local admin dashboard affect the live catalog. The portable ZIP excludes the file. Local development without database settings requires a private lib/offers.json snapshot and disables writes. Fresh clones should configure Supabase. The seed and upgrade scripts require private snapshots. Keep those files outside version control. Vercel requires a configured database.

## Administration

Open `/admin` and sign in using the value of `ADMIN_SECRET` from the original private `.env.local` file. Keep the file private. Never send it with source code. Sessions use a signed HTTP-only cookie with a one-hour lifetime. The server applies same-origin checks and per-process throttling. For sustained public traffic, add a shared rate limit or Vercel Firewall rules to the three API routes. The admin key is for a single operator. Rotate it when changing operators, including in Vercel, then redeploy to invalidate existing sessions.

The dashboard shows the latest 200 pending submissions and reports. Check the provider’s official page, verify its eligibility rules, add a logo path or HTTPS image and record the actual review date. Use **Review as new perk** to start an entry. Only **Save perk** publishes it. Dismiss the submission after saving. **Dismiss** deletes that queue item. **Remove** deletes the listing. An unconfirmed or expired listing stays searchable with its status and has no active claim button. Use a status change when you need to retain history.

## Managing sections and expiration

Choose one primary section, optional additional sections and any relevant categories. Each shared listing keeps the same slug, bookmarks, report route and detail page across sections. Use separate listings for distinct terms such as prepaid and postpaid offers. The Featured checkbox includes a current offer in any applicable section carousel. Check the access model before publishing. A Discount requires Paid and a Free Trial requires Trial. Enter the published duration in days or months. Leave both at zero when the duration varies or is unknown. For credit programs, record the validity period and clearly label credits in the offer type.

Select Unspecified when the provider has not confirmed a requirement. The no-card and no-student-ID collections require an explicit No. Where enrollment is only one of several options, explain the alternatives under Documents and accounts. Include required plans, trial conversion, renewal price and cancellation conditions where published. Check the private provider review before changing a status.

Dates use UTC. A date alone includes that whole day. When a cutoff time is available, enter the UTC date and exact time in ISO format, for example `2027-01-07T16:00:00Z`. Listings with future starts become Upcoming and passed deadlines become Expired when the catalog is read. The detail page also disables claims at the cutoff while open. Expiring Soon covers the next 31 days. The original stored status stays editable. Review the date as well as the status when reopening an offer.

## Upgrading an original database

The live database has already been upgraded. For a separate installation of the original catalog, back up the tables and apply [expansion.sql](supabase/expansion.sql) after the existing schema. Run `node --env-file=.env.local supabase/upgrade.mjs` once from this folder with catalog edits paused. It compares original records with the private supabase/original.json snapshot and stops before writing on a conflict. Review any conflicting records manually. Existing upgraded entries and deleted legacy slugs are skipped. It uses one upsert for the batch and leaves the review queue, permissions and row-level security in place. Running it again can restore a removed expansion listing. Keep the seed and migration out of routine deployments.

## Database setup for another environment

1. Copy `.env.example` to `.env.local`. Use the Supabase URL and a publishable API key for `SUPABASE_URL` and `SUPABASE_KEY`. Generate two independent values with `openssl rand -hex 32` for the database token and admin key.
2. Apply [schema.sql](supabase/schema.sql) once in a new Supabase project's SQL editor. It creates the catalog and review queue, indexes category and date, and enables row-level security. The application uses an additional private header to authorize the server. Anonymous clients with the publishable key alone cannot read or write these records.
3. From the app folder run the following command to get the token digest.

```sh
node --env-file=.env.local -e "console.log(require('node:crypto').createHash('sha256').update(process.env.PERKSTACK_DB_TOKEN).digest('hex'))"
```

4. Substitute the printed digest in this query and run it in Supabase. Keep the raw token out of SQL.

```sql
insert into private.perkstack_config(token_hash) values ('REPLACE_WITH_DIGEST')
on conflict(singleton) do update set token_hash = excluded.token_hash;
```

5. Apply [expansion.sql](supabase/expansion.sql) for the additional indexes and section constraint. Populate offers via the dashboard or use a private lib/offers.json snapshot and run `node --env-file=.env.local supabase/seed.mjs`. The seed skips existing slugs. Re-running it can restore deleted seed offers.
6. Store the four required values in Vercel as sensitive, server-only variables and deploy this folder as a Next.js application. The [source repository](https://github.com/Shahzaman3/perkstack) uses the main branch. Vercel builds each push to `main` and publishes successful production deployments to [perkstack-nu.vercel.app](https://perkstack-nu.vercel.app). Check the deployment status on the GitHub commit or in the Vercel dashboard.

## Catalog scope

The expansion snapshot contains 143 unique listings across 28 categories, including all 108 original routes. On December 28, 2026, 142 were active and one was unconfirmed. Section totals include shared listings. The homepage counts each active record once. Counts update from live data. Newly created listings appear first under Recently Added. PerkStack records the date an official source was checked. It cannot guarantee successful redemption or detect subsequent provider changes. Repeat reviews regularly and act on user reports.

Review source, eligibility and claim URLs in the authenticated dashboard. Dollar sorting uses published values, including $13 × 24 months for Heroku, $40 × 6 months for Appwrite and the difference between Adobe’s US regular and first-year monthly rates × 12. Percentages follow those amounts. The site does not estimate the value of unpriced benefits.

Country matching includes explicit lists only. “Participating regions” indicates that local provider coverage and school eligibility must be checked. The country preference, bookmarks, recent history and theme live in the browser. The directory requires no student login.

Logos are local brand assets sourced from the official GitHub Education catalog, provider site icons, Simple Icons and Iconify’s SVG Logos collection. Inter and Manrope are bundled through Fontsource. Brand names and logos belong to their respective owners.

## Global access pass

Set X_POST_URL to the creator’s HTTPS X post URL in .env.local and Vercel Production. X_CREATOR can specify the display handle and must match the post. PASS_DAYS defaults to 30 and accepts 1–365 days. Restart locally or redeploy after edits. A missing or mismatched configuration keeps redemption locked. Changing the post invalidates existing passes.

The server compares the handle and exact post ID. Following and engagement are never checked. The URL is public and anyone with the link can unlock the catalog. A signed HTTP-only cookie grants access in that browser. Only the authorized admin endpoint returns the complete private catalog. Keep the provider audit and all database snapshots private. Earlier public Git history may still contain previously published redemption information.

To integration test locally with the private catalog snapshot and ADMIN_SECRET configured, build and run `SUPABASE_URL='' X_CREATOR=ShazXcode X_POST_URL=https://x.com/ShazXcode/status/123456789 PASS_DAYS=30 npm start -- -H 127.0.0.1 -p 3202`. Run `node tests/pass.mjs` in another terminal. The sample post is for local testing only.

## Website analytics

Apply `supabase/analytics.sql` once after the base schema. The signed-in admin dashboard reads totals and daily breakdowns for today, 7 days, 30 days or all time. Refresh the panel to fetch new activity. Dates are UTC, including today. The all-time totals cover every recorded day while the table shows the latest 30 active days.

A random browser ID in local storage is hashed on the server before counting. Each browser contributes once per selected period to each applicable unique count, even across days. Clearing storage, switching devices, private browsing or blocked storage can increase the estimate. Rotating ADMIN_SECRET also changes these hashes. The activity table stores daily counters without IP addresses, raw IDs, URLs or X accounts. Counters remain until removed. Tracking begins at deployment.

Visible public page loads and path changes count as views. Filters on the same page do not add views. X clicks measure the Open X post link on the hero and modal, excluding profile follows. Successful pass issuance counts as an unlock regardless of whether the visitor clicked through or already had the post link. The percentage uses unique unlocking browsers divided by all observed browsers. Browser events are estimates. Automated traffic, blocked requests and extensions can affect the numbers.

The server separates Vercel production from local and preview traffic. Run `node --env-file=.env.local tests/analytics.mjs` against a local build on port 3202 with the database configured and VERCEL_ENV unset. This creates non-production test activity only.

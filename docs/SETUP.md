# Connect Pricewake to cloud services

The local watchlist works without accounts. It uses the current browser and origin. Keep using http://127.0.0.1:3000 to see the same saved list. Switching to cloud mode leaves local records in that browser. It does not upload them.

## 1. Prepare the configuration

1. Open the project folder in File Explorer. Enable file name extensions under View. Right-click the existing `.env.local` and open it in Notepad. On a fresh clone, copy `.env.example` to `.env.local` first.
2. Set `NEXT_PUBLIC_APP_URL=http://127.0.0.1:3000`. Keep the generated CRON_SECRET private. If starting from a fresh clone, generate a new random 64-character password with a password manager.
3. Fill the blank values below in that file. Keep credentials out of chat, screenshots and Git. Only variables prefixed NEXT_PUBLIC_ can be shared with the browser.

## 2. Database

1. Sign in to [Supabase](https://supabase.com/dashboard). Use a new empty project for Pricewake. Choose a free organization and save the database password in your password manager. Stop if payment is requested.
2. If using the connected Supabase plugin, ask Codex to apply the included migration to the new project. Otherwise open [001_schema.sql](../supabase/migrations/001_schema.sql) in Notepad, copy all text to a new SQL Editor query in that project and run it once. Confirm products and price_history have row-level security enabled. This migration assumes an empty project.
3. From the Connect dialog or project settings, put the project URL in NEXT_PUBLIC_SUPABASE_URL. In API Keys, copy the publishable or legacy anon key to NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy the server secret or legacy service_role key to SUPABASE_SERVICE_ROLE_KEY. Never use that secret as the browser key. The app uses Supabase APIs, so no direct Postgres URI is needed.

## 3. Sign-in

1. In Supabase Authentication, open the Google provider and copy its OAuth callback URL.
2. Follow [Supabase's Google guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google). In Google Cloud configure branding, your audience and a test user if in testing mode. Create an OAuth client of type Web application. Add http://127.0.0.1:3000 as a JavaScript origin and the copied Supabase callback as the authorized redirect URI.
3. Save the Google client ID and client secret in Supabase's Google provider and enable it. In Authentication URL Configuration, set the local Site URL and allow http://127.0.0.1:3000/auth/callback as an application redirect. These two callbacks serve different steps.

## 4. Price extraction and mail

1. Sign in to [Firecrawl](https://www.firecrawl.dev/). Create an API key and set FIRECRAWL_API_KEY. [Structured scraping](https://docs.firecrawl.dev/features/llm-extract) uses credits. Start with one public item you have permission to check.
2. In [Resend](https://resend.com/docs/send-with-nodejs), create a sending key for RESEND_API_KEY. Verify a sending domain by adding the displayed DNS records at your DNS host. Use a verified sender address in RESEND_FROM_EMAIL. Until verification, limit testing to your own account using the test sender permitted by Resend.
3. Save the file and ask Codex to restart the server and validate configuration. Sign in with your test account. Add the product, compare with the listing, refresh the price and confirm the history. Check that a second account cannot see the first account's data. Test an alert only with an authorized recipient. Check free quotas before activating any schedule.

## 5. Release checklist

The deployed site is [Pricewake](https://pricewake.vercel.app). Use https://pricewake.vercel.app as the production Site URL and https://pricewake.vercel.app/auth/callback in the Supabase redirect allowlist. The Google redirect URI still points to Supabase. Set all eight variables in the project environment before building. Use a fresh production CRON_SECRET and the production origin for NEXT_PUBLIC_APP_URL. Register the new origin and app callback in Google and Supabase as above. Rebuild after changing public values.

[Scheduled requests](https://vercel.com/docs/cron-jobs/manage-cron-jobs) use the bearer secret for the daily GET configured in vercel.json at 04:00 UTC. An unauthenticated GET is only a status check. Inspect invocation logs and verify a successful check with a real test item. Review timeouts and credit usage before expanding the list. Avoid a second scheduler.

For automatic deploys, link the GitHub account in Vercel login connections, then connect Arush0812/pricewake under Project Settings → Git. Direct CLI deployments also work. Verify production authentication, history, notification delivery and deletion after enabling cloud mode.

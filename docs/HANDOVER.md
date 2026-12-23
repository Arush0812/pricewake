# Pricewake handover

## Review in Chrome

Open http://127.0.0.1:3000. Check the sample watchlist, select the camera and choose Dropped. Add a real product with a manual price, record a second price using the pencil, then refresh. The current browser owns the local data. No external service receives local entries.

The production Webpack build was exercised locally. The server used for that test had no cloud credentials. The public repository is [Arush0812/pricewake](https://github.com/Arush0812/pricewake). See [service setup](SETUP.md) for the remaining steps.

## Design and engineering decisions

- Sample records explain the interface without requiring a login. They are kept separate from saved user records.
- The chart shows a single currency at a time. Comparing different currencies as a price drop would produce misleading alerts.
- The database records changed prices within the product write. This prevents a successful update with a missing history row when client insert permissions are absent.
- The server uses row-level policies for user actions and reserves privileged credentials for scheduled work. Scheduled operations still need quota limits, bounded batches, email retries and monitoring before broad public use.

## Interview questions

1. How does a composite unique key handle repeated product submissions? Explain the user and URL constraint and normalization of fragments.
2. Why place price history in a trigger? Discuss transaction rollback, permissions and unchanged prices.
3. How would you handle two overlapping checks? Walk through the conditional updated_at write and how an outbox could improve alert reliability.
4. Which tests distinguish an isolated user session from an administrator? Discuss the two simulated user IDs, hidden rows and the remaining hosted authentication tests.
5. How would you scale beyond a single daily job? Describe a queue, host-specific rate limits, retries and idempotent notifications.

## Résumé bullets for the adaptation

- Extended a Next.js price tracker with a responsive React watchlist, browser persistence, price-change filters and interactive price history.
- Implemented transactional PostgreSQL price history and tested duplicate handling, per-user isolation and cascading deletion using PGlite.
- Automated Chrome checks for add, edit, persistence, filtering and deletion across three viewport widths using Playwright.

Keep the original project credit and describe the scope of Codex assistance accurately. Add deployment and usage metrics only after verification.

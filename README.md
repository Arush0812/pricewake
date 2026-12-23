# Pricewake

[Open the live watchlist](https://pricewake.vercel.app) · [Source on GitHub](https://github.com/Arush0812/pricewake)

Pricewake is a product watchlist for comparing the latest price with the previous observation. Select a product to see its history, recorded low and high, then filter the list to price drops or increases.

![Pricewake dashboard with illustrative prices](docs/after-1440.png)

[Dark mode](docs/dark-1440.png) · [Mobile](docs/after-390.png) · [Dark mobile](docs/dark-390.png) · [Tablet](docs/after-768.png) · [Add a product](docs/form-390.png) · [Original interface](docs/before-1440.png)

## Run locally on Windows

Use Node.js 22.13 or newer in the 22.x line and npm. From the project root in PowerShell, run the following commands on a fresh checkout.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run dev -- --hostname 127.0.0.1
```

Open [the local dashboard](http://127.0.0.1:3000). To use Codex directly, open the folder containing package.json and ask Codex to start Pricewake on loopback.

Use the moon or sun in the header to change themes. The initial theme follows your device. Your choice is remembered on this browser. Hover over a product in the history panel to turn it.

1. Select a sample product to change the chart. Samples are fictional.
2. Choose **Add product**, enter a product URL, name, currency and price, and save. Optionally add an HTTPS image link. Your own list replaces the samples.
3. Select the pencil and record a new price. Reload the page to verify persistence.
4. Use the store link to compare a listing. Removing a product also removes its price history.

## Architecture

- **Next.js 16 and React 19** render the page, handle server actions and serve the OAuth callback and scheduled check route. Tailwind CSS, Radix Dialog, Lucide and Recharts power the interface. The chart loads on demand in the browser.
- **Local mode** reads a browser-specific list from localStorage with React's useSyncExternalStore. Manual observations work without accounts. Clearing site data deletes the list.
- **Cloud mode** uses Google via Supabase Auth. The proxy refreshes sessions. Server actions use the signed-in client to query Postgres. The unique user and URL pair supports updates. Row-level security isolates accounts. A database trigger saves observations in the same transaction as price changes.
- **Extraction and alerts** use Firecrawl structured output and Resend. The scheduled route checks a bearer secret before using server credentials. It rejects currency mismatches and uses the previous update timestamp to avoid overwriting a concurrent edit. The live site shows price changes in the Dropped filter. Email is optional and skipped unless both Resend variables are configured. The current sequential loop suits a small watchlist and needs batching and retries for larger deployments.

## Product visuals

New products use a rotating 3D display with the supplied or extracted image. When an image is unavailable, name matching selects an original Three.js category model for watches, headphones and cameras. Other items get a personalized 3D box showing their name and store. These previews illustrate the listing and do not reconstruct exact geometry from a photo. The browser loads the renderer asynchronously and draws only while the view changes. With reduced motion enabled or WebGL unavailable, the dashboard keeps the matching still image. Run `node tests/render-models.mjs` with local mode running to check interaction in Chrome. Add `--save` to regenerate the stills.

## Configuration and deployment

Local mode needs no variables. For cloud mode follow the [step-by-step setup guide](docs/SETUP.md) and use [.env.example](.env.example). The Supabase URL and public key connect the database. Guest lists stay local. The Google sign-in button appears when Google is enabled in Supabase. Signed-in users can record prices manually until Firecrawl is configured. The service key, Firecrawl key, Resend key, sender, cron secret and application URL configure backend services. Keep secret values in .env.local or in the host's environment settings.

Pricewake runs on Vercel. The project includes a daily schedule and a Webpack production build for Windows compatibility.

## Verification

| Command | Coverage |
| --- | --- |
| npm run lint | ESLint and Next.js rules |
| npm run typecheck | JavaScript type checks for watchlist logic and extraction |
| npm test | Manual price rules and the migration in PGlite with simulated Supabase roles |
| npm run test:browser | Chrome via Playwright, with the local-mode server running on port 3000. Rewrites screenshots in docs |
| npm run build | Production compilation |
| npm start | Serve the production build with the development server stopped |

Local tests do not exercise real OAuth, Firecrawl, Resend or hosted scheduling. [Release notes and interview preparation](docs/HANDOVER.md) describe the remaining checks.

## Credits and license

Arush Srivastava ([Arush0812](https://github.com/Arush0812)) adapted [RoadsideCoder's DealDrop](https://github.com/piyush-eon/smart-product-price-tracker) with Codex assistance. The original included the Next.js app, Google login, price extraction, product tracking, charts and email flow. See the [original tutorial](https://youtu.be/HakXg-hFZ_c).

This adaptation adds the Pricewake interface, local watchlists, comparison filters, transactional price history, migration tests, browser automation and deployment configuration. The supplied README identifies MIT licensing but the archive contained no LICENSE file. The original attribution is preserved here and in the initial import.

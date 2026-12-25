# Deploy ReLimb Open v0.2 to Vercel

## Before deploying
This is an independent research-information portal, not clinical software. It contains public-source metadata and an original literature summary. No private patient records, accounts, experimental instructions or API secrets.

## Vercel setup

1. Sign into your Vercel account using GitHub.
2. Open [New Project](https://vercel.com/new).
3. Import `gaikwadn050/relimb-open-`.
4. Set root directory to the repository root, framework preset to **Vite**. The included `vercel.json` handles build and output settings.
5. Use Node.js 22 or 24 if the dashboard asks. No environment variables are required.
6. Select Deploy. Use a public production URL and check deployment protection settings if anonymous visitors need access.

Vercel builds the React application and the Node.js function in `api/research.js`. Both local and deployed paths use the same research data and a common server handler.

## Post-deployment smoke checklist

- Open the production URL in a signed-out or private window.
- Check navigation to Overview, Datasets, Evidence and Contribute.
- Filter datasets by species and search terms; check result counts and empty states.
- Filter evidence by type; follow primary source links.
- Open `/api/research?resource=health` and confirm status `ok`.
- Confirm footer shows “API connected” rather than the bundled snapshot.
- Test keyboard navigation and mobile viewport.
- Confirm the production project is publicly accessible.

Only report deployment success once these checks pass. Deployment is not verified by the presence of a configuration file.

Documentation: [Vercel Node.js runtime](https://vercel.com/docs/functions/runtimes/node-js) and [vercel.json configuration](https://vercel.com/docs/project-configuration/vercel-json).

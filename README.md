# Canonical Playground

A small Next.js Pages Router app with a home page and a statically generated article. The app serves locally and uses the fictional `https://canonical-playground.example` origin in its canonical tags. It needs no CMS, API keys, or GitHub secrets.

## Run locally

Use Node.js 24 and Google Chrome. Set `CHROME_EXECUTABLE_PATH` if Chrome is installed outside the standard macOS or Linux locations, or when running from Git Bash on Windows.

```sh
npm ci
npm test
npm run build
npm run test:seo
```

The last command starts and stops a production server on port 3100. Set `SEO_PORT` if that port is in use. Run `npm run dev` to explore the pages manually.

## What the tests cover

- Unit tests exercise the URL helper's origin, path, query string, and fragment handling.
- HTTP tests verify the Next.js page template, exactly one canonical and matching `og:url` in the initial HTML, clean URLs on tracked requests, and a permanent redirect from the legacy AMP URL.
- Chrome tests verify the same metadata after hydration and after clicking a Next.js link with a tracking query and fragment. A document marker confirms that navigation stays in the same document.

Expected URLs are written explicitly in [the route fixtures](tests/seo/routes.json). To see a regression locally, change the article's `path` prop to `/wrong-path`, rebuild, and run `npm run test:seo` again.

## GitHub Actions

Open a pull request with `develop` as its base branch. The [SEO canonicals workflow](.github/workflows/seo-canonicals.yml) runs on PR creation and updates. Look for **Canonical tags** under the PR's **Checks** tab. Download the logs from the workflow run's artifacts, or use **Run workflow** on the **Actions** tab to trigger it manually.

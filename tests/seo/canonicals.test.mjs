import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, describe, test } from "node:test";
import { JSDOM } from "jsdom";
import puppeteer from "puppeteer-core";

const { pages, redirects } = JSON.parse(
  await readFile(new URL("./routes.json", import.meta.url), "utf8"),
);
const baseUrl = new URL(process.env.SEO_BASE_URL || "http://127.0.0.1:3100");
const trackingQuery = "?utm_source=demo";

function readHead(documentRoot = document) {
  const head = documentRoot.head;
  return {
    canonicals: Array.from(head.querySelectorAll('link[rel="canonical"]'), (link) =>
      link.getAttribute("href"),
    ),
    ogUrls: Array.from(head.querySelectorAll('meta[property="og:url"]'), (meta) =>
      meta.getAttribute("content"),
    ),
    ampLinks: head.querySelectorAll('link[rel="amphtml"]').length,
  };
}

function assertHead({ canonicals, ogUrls, ampLinks }, fixture) {
  assert.deepEqual(
    canonicals,
    [fixture.canonical],
    `${fixture.path}: expected exactly one canonical with the configured URL`,
  );
  assert.deepEqual(ogUrls, [fixture.canonical], `${fixture.path}: expected one matching og:url`);
  assert.equal(ampLinks, 0, `${fixture.path}: unexpected AMP alternate`);
}

function request(path) {
  return fetch(new URL(path, baseUrl), {
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });
}

describe("Initial HTML", () => {
  for (const fixture of pages) {
    test(fixture.path, async () => {
      for (const suffix of ["", trackingQuery]) {
        const response = await request(fixture.path + suffix);
        assert.equal(response.status, 200);
        assert.match(response.headers.get("content-type") || "", /^text\/html\b/);

        const dom = new JSDOM(await response.text());
        try {
          const { document } = dom.window;
          const nextData = JSON.parse(document.querySelector("#__NEXT_DATA__").textContent);
          assert.equal(nextData.page, fixture.template);
          assertHead(readHead(document), fixture);
        } finally {
          dom.window.close();
        }
      }
    });
  }

  for (const fixture of redirects) {
    test(`${fixture.path} redirects to ${fixture.destination}`, async () => {
      const response = await request(fixture.path);
      assert.equal(response.status, fixture.status);
      const location = response.headers.get("location");
      assert.ok(location, "Expected a redirect location");
      assert.equal(new URL(location, baseUrl).href, new URL(fixture.destination, baseUrl).href);
    });
  }
});

async function visit(page, path) {
  const response = await page.goto(new URL(path, baseUrl).href, {
    waitUntil: "domcontentloaded",
  });
  assert.equal(response?.status(), 200);
  await page.waitForFunction(() => window.next?.router?.isReady === true);
}

async function checkBrowserHead(page, fixture) {
  try {
    await page.waitForFunction(
      (expected) => {
        const links = document.head.querySelectorAll('link[rel="canonical"]');
        return links.length === 1 && links[0].getAttribute("href") === expected;
      },
      { timeout: 5_000 },
      fixture.canonical,
    );
  } catch (error) {
    if (error.name !== "TimeoutError") throw error;
    // Assert the observed tags so a regression shows the actual and expected URLs.
  }
  assertHead(await page.evaluate(readHead), fixture);
}

describe("Hydration and client-side navigation", () => {
  let browser;

  before(async () => {
    const defaultChrome = process.platform === "darwin"
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
      : "/usr/bin/google-chrome";

    browser = await puppeteer.launch({
      executablePath: process.env.CHROME_EXECUTABLE_PATH || defaultChrome,
      headless: true,
    });
  });

  after(async () => {
    await browser?.close();
  });

  for (const fixture of pages) {
    test(fixture.path, { timeout: 30_000 }, async (t) => {
      const page = await browser.newPage();
      t.after(() => page.close());
      await page.setCacheEnabled(false);
      page.setDefaultTimeout(10_000);
      const trackedPath = `${fixture.path}${trackingQuery}#content`;

      await visit(page, trackedPath);
      await checkBrowserHead(page, fixture);

      const source = pages.find(({ path }) => path !== fixture.path);
      await visit(page, source.path);
      await page.evaluate(() => { window.canonicalTestDocument = true; });

      await page.click(`nav a[href="${trackedPath}"]`);
      await page.waitForFunction(
        (path) => location.pathname + location.search + location.hash === path,
        {},
        trackedPath,
      );
      assert.equal(await page.evaluate(() => window.canonicalTestDocument), true);
      await checkBrowserHead(page, fixture);
    });
  }
});

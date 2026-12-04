import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalUrl } from "../../lib/canonical-url.mjs";

test("uses the public origin and keeps the home page slash", () => {
  assert.equal(canonicalUrl("/"), "https://canonical-playground.example/");
});

test("removes the trailing slash, query string, and fragment", () => {
  assert.equal(
    canonicalUrl("/articles/canonical-urls/?utm_source=demo#content"),
    "https://canonical-playground.example/articles/canonical-urls",
  );
});

test("rejects paths that point to another origin", () => {
  assert.throws(() => canonicalUrl("//elsewhere.example/article"), TypeError);
});

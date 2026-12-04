const siteOrigin = "https://canonical-playground.example";

export function canonicalUrl(path) {
  const url = new URL(path, siteOrigin);
  if (!path.startsWith("/") || url.origin !== siteOrigin) {
    throw new TypeError("Canonical URLs require a local path");
  }

  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  url.search = "";
  url.hash = "";
  return url.href;
}

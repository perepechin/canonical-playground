import Head from "next/head";
import Link from "next/link";
import { canonicalUrl } from "../lib/canonical-url.mjs";

export default function DemoPage({ title, path, children }) {
  const url = canonicalUrl(path);

  return (
    <>
      <Head>
        <title>{title}</title>
        <link rel="canonical" href={url} key="canonical" />
        <meta property="og:url" content={url} key="og:url" />
      </Head>
      <nav aria-label="Demo pages">
        <ul>
          <li><Link href="/?utm_source=demo#content">Home</Link></li>
          <li><Link href="/articles/canonical-urls?utm_source=demo#content">Article</Link></li>
          <li><Link href="/guide?utm_source=demo#content">Guide</Link></li>
        </ul>
      </nav>
      <main id="content">
        <h1>{title}</h1>
        {children}
      </main>
    </>
  );
}

import DemoPage from "../../components/demo-page";

const article = {
  slug: "canonical-urls",
  title: "Canonical URLs",
  text: "A canonical URL identifies the preferred address for a page, even when visitors arrive through a tracked link.",
};

export function getStaticPaths() {
  return {
    paths: [{ params: { slug: article.slug } }],
    fallback: false,
  };
}

export function getStaticProps() {
  return { props: { article } };
}

export default function Article({ article }) {
  return (
    <DemoPage title={article.title} path={`/articles/${article.slug}`}>
      <p>{article.text}</p>
    </DemoPage>
  );
}

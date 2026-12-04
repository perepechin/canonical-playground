import DemoPage from "../components/demo-page";

export default function Guide() {
  return (
    <DemoPage title="Canonical tag guide" path="/guide">
      <p>Inspect this page's head to see how the canonical URL stays clean when the link contains a tracking parameter.</p>
    </DemoPage>
  );
}

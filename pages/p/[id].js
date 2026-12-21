import fs from "node:fs";
import path from "node:path";
import CustomPage from "./index";
import { siteProps } from "../../lib/site";
import { pageSeo } from "../../lib/seo";

// One real address per page, such as /p/about/, so the editor keeps the page when it opens the preview.
export default function Page(props) {
  return <CustomPage {...props} />;
}
export async function getStaticPaths() {
  const dir = path.join(process.cwd(), "content/pages");
  const paths = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => ({ params: { id: f.replace(/\.json$/, "") } }));
  return { paths, fallback: false };
}
export async function getStaticProps({ params }) {
  return { props: { ...siteProps(), id: params.id, seo: pageSeo(params.id) } };
}

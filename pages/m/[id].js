import fs from "node:fs";
import path from "node:path";
import ModelPage from "./index";
import { siteProps, legacyMain } from "../../lib/site";
import { modelSeo } from "../../lib/seo";

// One real address per model, such as /m/lagoon-500/. The editor needs a plain path:
// it drops anything after "?" when it opens a preview, so /m/?id=... loses the model.
export default function Page(props) {
  return <ModelPage {...props} />;
}
export async function getStaticPaths() {
  const dir = path.join(process.cwd(), "content/models");
  const paths = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => ({ params: { id: f.replace(/\.json$/, "") } }));
  return { paths, fallback: false };
}
export async function getStaticProps({ params }) {
  return { props: { ...siteProps(), html: legacyMain(), id: params.id, seo: modelSeo(params.id) } };
}

import fs from "node:fs";
import path from "node:path";
import BrandPage from "./index";
import { siteProps, legacyMain } from "../../lib/site";
import { brandSeo } from "../../lib/seo";

// One real address per brand, such as /b/lagoon-500/. The editor needs a plain path:
// it drops anything after "?" when it opens a preview, so /b/?id=... loses the brand.
export default function Page(props) {
  return <BrandPage {...props} />;
}
export async function getStaticPaths() {
  const dir = path.join(process.cwd(), "content/brands");
  const paths = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => ({ params: { id: f.replace(/\.json$/, "") } }));
  return { paths, fallback: false };
}
export async function getStaticProps({ params }) {
  return { props: { ...siteProps(), html: legacyMain(), id: params.id, seo: brandSeo(params.id) } };
}

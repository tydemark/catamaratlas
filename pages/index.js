import { useTina } from "tinacms/dist/react";
import { Chrome } from "../components/Chrome";
import { LegacyApp } from "../components/LegacyApp";
import { siteProps, legacyMain } from "../lib/site";
import { homeSeo } from "../lib/seo";
import Q from "../lib/queries.json";

export default function Home(props) {
  const { data } = useTina({ query: Q.settings, variables: { relativePath: "site.json" }, data: { settings: props.settings } });
  const settings = data.settings || props.settings;
  return (
    <Chrome settings={settings} menuPages={props.menuPages} seo={props.seo} spa>
      <LegacyApp html={props.html} settings={settings} />
    </Chrome>
  );
}
export async function getStaticProps() {
  return { props: { ...siteProps(), html: legacyMain(), seo: homeSeo() } };
}

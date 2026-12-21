import { useEffect } from "react";
import { useTina } from "tinacms/dist/react";
import { Chrome } from "../../components/Chrome";
import { LegacyApp, pushEdit, useQueryId } from "../../components/LegacyApp";
import { siteProps, legacyMain } from "../../lib/site";
import Q from "../../lib/queries.json";

function Live({ id }) {
  const { data } = useTina({ query: Q.brand, variables: { relativePath: `${id}.json` }, data: { brand: null } });
  useEffect(() => { if (data && data.brand) pushEdit("brand", id, data.brand); }, [data, id]);
  return null;
}
export default function BrandPage(props) {
  const q = useQueryId();
  const id = props.id ?? q;
  return (
    <Chrome settings={props.settings} menuPages={props.menuPages} seo={props.seo} spa>
      {id ? <Live id={id} /> : null}
      {id !== null && <LegacyApp html={props.html} settings={props.settings} hash={id ? `b-${id}` : "browse"} />}
    </Chrome>
  );
}
export async function getStaticProps() {
  return { props: { ...siteProps(), html: legacyMain() } };
}

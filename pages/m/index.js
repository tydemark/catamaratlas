import { useEffect } from "react";
import { useTina } from "tinacms/dist/react";
import { Chrome } from "../../components/Chrome";
import { LegacyApp, pushEdit, useQueryId } from "../../components/LegacyApp";
import { siteProps, legacyMain } from "../../lib/site";
import Q from "../../lib/queries.json";

function Live({ id }) {
  const { data } = useTina({ query: Q.model, variables: { relativePath: `${id}.json` }, data: { model: null } });
  useEffect(() => { if (data && data.model) pushEdit("model", id, data.model); }, [data, id]);
  return null;
}
export default function ModelPage(props) {
  const q = useQueryId();
  const id = props.id ?? q;
  return (
    <Chrome settings={props.settings} menuPages={props.menuPages} seo={props.seo} spa>
      {id ? <Live id={id} /> : null}
      {id !== null && <LegacyApp html={props.html} settings={props.settings} hash={id ? `m-${id}` : "models"} />}
    </Chrome>
  );
}
export async function getStaticProps() {
  return { props: { ...siteProps(), html: legacyMain() } };
}

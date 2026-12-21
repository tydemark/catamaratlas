import { useEffect, useState } from "react";
import { useTina } from "tinacms/dist/react";
import { Chrome } from "../../components/Chrome";
import { Blocks } from "../../components/Blocks";
import { useQueryId } from "../../components/LegacyApp";
import { siteProps } from "../../lib/site";
import { BASE } from "../../lib/base";
import Q from "../../lib/queries.json";

function PageView({ id, initial, data, settings, menuPages, seo }) {
  const { data: live } = useTina({ query: Q.page, variables: { relativePath: `${id}.json` }, data: { page: initial } });
  const page = live && live.page;
  return (
    <Chrome settings={settings} menuPages={menuPages} title={page && page.title} seo={seo}>
      <main id="app">
        {page ? <Blocks page={page} data={data} /> : <div className="band"><div className="wrap"><h1>Page not found</h1><p><a href={`${BASE}/#browse`}>All brands</a></p></div></div>}
      </main>
    </Chrome>
  );
}
export default function CustomPage(props) {
  const q = useQueryId();
  const id = props.id ?? q;
  const [pages, setPages] = useState(null);
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(`${BASE}/pages-data.json`).then((r) => r.json()).then(setPages).catch(() => setPages({}));
    fetch(`${BASE}/data.json`).then((r) => r.json()).then(setData).catch(() => setData({ models: [], brands: [] }));
  }, []);
  if (id === null || pages === null) return <Chrome settings={props.settings} menuPages={props.menuPages} seo={props.seo}><main id="app"><div className="band"><div className="wrap muted">Loading</div></div></main></Chrome>;
  return <PageView id={id} initial={pages[id] || null} data={data} settings={props.settings} menuPages={props.menuPages} seo={props.seo} />;
}
export async function getStaticProps() {
  return { props: siteProps() };
}

import { useEffect, useState } from "react";
import Script from "next/script";
import { tinaField } from "tinacms/dist/react";
import { BASE } from "../lib/base";

// Runs the original Catamaratlas browsing app inside a Next page.
// `hash` picks the view to open; `apply` pushes live edits from the editor.
export function LegacyApp({ html, hash, settings }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    window.CA_BASE = BASE;
    window.CA_DATA = `${BASE}/data.json`;
    window.CA_SETTINGS = settings;
    window.__tinaField = tinaField;
    // The start view goes in a global, not the address: the editor watches the preview address and drops its forms when it changes.
    window.CA_ROUTE = hash || "";
    setReady(true);
  }, []);
  useEffect(() => {
    window.CA_SETTINGS = settings;
    if (window.CA) window.CA.settings(settings);
  }, [settings]);
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {ready && <Script src={`${BASE}/stack.js?v=${process.env.NEXT_PUBLIC_BUILD || "dev"}`} strategy="afterInteractive" />}
      {ready && <Script src={`${BASE}/app.js?v=${process.env.NEXT_PUBLIC_BUILD || "dev"}`} strategy="afterInteractive" />}
    </>
  );
}

export function pushEdit(kind, slug, doc) {
  if (!doc || !slug) return;
  if (window.CA) window.CA.apply(kind, slug, doc);
  else (window.CA_PENDING = window.CA_PENDING || []).push([kind, slug, doc]);
}

export function useQueryId() {
  const [id, setId] = useState(null);
  useEffect(() => {
    setId(new URLSearchParams(location.search).get("id") || "");
  }, []);
  return id;
}

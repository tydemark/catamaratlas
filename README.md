# Catamaratlas

A reference of catamaran builders and models, published at https://tydemark.github.io/catamaratlas/.

## Editing

Content lives in `content/`: one file per model, brand and page, plus `content/settings/site.json` for the site design. Edit it in the site editor at `/catamaratlas/admin/` once TinaCloud is connected, or edit the files directly on GitHub.

## How the site is built

Every push to `main` runs `.github/workflows/site.yml`:

1. Unpacks any `upload-*.zip` at the top level into place.
2. Builds `public/data.json` from `content/` and exports the Next.js site.
3. Builds the editor when the `TINA_PUBLIC_CLIENT_ID` and `TINA_TOKEN` secrets are set.
4. Publishes to GitHub Pages when `PUBLISH_MODE` says `pages`. While it says `preview`, the build is saved to `preview/` instead.

## Working locally

```
npm install
npm run dev
```

The editor then runs at http://localhost:3000/catamaratlas/admin/index.html and saves straight to the files in `content/`.

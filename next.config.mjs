const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/catamaratlas";
export default {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_BUILD: (process.env.GITHUB_SHA || "dev").slice(0, 7) },
};

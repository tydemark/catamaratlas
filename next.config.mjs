const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/catamaratlas";
export default {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

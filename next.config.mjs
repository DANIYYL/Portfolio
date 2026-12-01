const base = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** Static export for GitHub Pages */
export default {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: base,
};

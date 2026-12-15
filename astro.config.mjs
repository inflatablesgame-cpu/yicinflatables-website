import { defineConfig } from 'astro/config';

// This project is a fully static build. Resolve Astro/Vite's built-in env
// references before its env transform so restricted Windows build runners do
// not need to spawn the esbuild service for import.meta.env replacement.
const staticEnvPlugin = {
  name: 'static-site-env',
  enforce: 'pre',
  apply: 'build',
  transform(code, _id, options) {
    if (!code.includes('import.meta.env')) return;
    const out = code
      .replaceAll('import.meta.env.DEV', 'false')
      .replaceAll('import.meta.env.PROD', 'true')
      .replaceAll('import.meta.env.SSR', String(options?.ssr === true))
      .replaceAll('import.meta.env.MODE', '"production"')
      .replaceAll('import.meta.env.BASE_URL', '"/"')
      .replaceAll('import.meta.env.SITE', 'undefined')
      .replace(/import\.meta\.env\.[A-Z0-9_]+/g, 'undefined')
      .replaceAll('import.meta.env', '{}');
    return { code: out, map: null };
  },
};

export default defineConfig({
  vite: { plugins: [staticEnvPlugin] },
  output: 'static'
});

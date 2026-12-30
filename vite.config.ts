import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'local-page-metadata',
      apply: 'serve',
      async transformIndexHtml(html, context) {
        if (!context.server) return html;
        const { renderHead } = await context.server.ssrLoadModule('/src/render.tsx');
        const path = new URL(context.originalUrl || context.path, 'http://localhost').pathname;
        return html.replace('<!--page-head-->', () => renderHead(path));
      },
      configurePreviewServer(server) {
        const rules = readFileSync('dist/_redirects', 'utf8').trim().split('\n');
        const redirects = new Map(rules.map(rule => {
          const [from, to] = rule.split(' ');
          return [from, to];
        }));
        server.middlewares.use((request, response, next) => {
          const url = request.url ?? '';
          const path = url.split('?')[0];
          const target = redirects.get(path);
          if (!target) return next();
          response.writeHead(301, { Location: target + url.slice(path.length) });
          response.end();
        });
      },
      configureServer(server) {
        server.middlewares.use(async (request, response, next) => {
          const path = request.url?.split('?')[0];
          if (path && /^\/(zh\/)?notes\/\d{4}-\d{2}-\d{2}(\/index.html|\/)?$/.test(path)) {
            const { legacyPaths } = await server.ssrLoadModule('/src/content.ts');
            const target = legacyPaths.get(path.replace(/(\/index.html|\/)?$/, '/'));
            if (target) {
              response.writeHead(301, { Location: target + request.url!.slice(path.length) });
              return response.end();
            }
          }
          if (!path?.endsWith('/feed.xml')) return next();
          try {
            const { localeOf, notesFeedPath, renderFeed } = await server.ssrLoadModule('/src/render.tsx');
            const locale = localeOf(path);
            if (path !== notesFeedPath(locale)) return next();
            response.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
            response.end(renderFeed(locale));
          } catch (error) { next(error); }
        });
        server.middlewares.use('/sitemap.xml', async (_request, response, next) => {
          try {
            const { renderSitemap } = await server.ssrLoadModule('/src/metadata.ts');
            response.setHeader('Content-Type', 'application/xml');
            response.end(renderSitemap());
          } catch (error) { next(error); }
        });
      },
    },
  ],
});

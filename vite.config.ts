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
        const { renderHead } = await context.server.ssrLoadModule('/src/metadata.tsx');
        const path = new URL(context.originalUrl || context.path, 'http://localhost').pathname;
        return html.replace('<!--page-head-->', () => renderHead(path));
      },
      configureServer(server) {
        server.middlewares.use('/sitemap.xml', async (_request, response, next) => {
          try {
            const { renderSitemap } = await server.ssrLoadModule('/src/metadata.tsx');
            response.setHeader('Content-Type', 'application/xml');
            response.end(renderSitemap());
          } catch (error) { next(error); }
        });
      },
    },
  ],
});

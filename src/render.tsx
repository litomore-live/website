import { createElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router';
import { pageHead } from './metadata';
import { routes } from './routes';

export { localeOf, locales, notesFeedPath } from './locale';
export { paths } from './content';
export { renderSitemap, renderFeed } from './metadata';

const handler = createStaticHandler(routes);

export function renderHead(path: string) {
  return renderToStaticMarkup(pageHead(path).map(({ tag, attributes, text }, key) =>
    createElement(tag, {
      ...attributes, key, 'data-page-head': '',
      ...(tag === 'script' ? { dangerouslySetInnerHTML: { __html: text } } : { children: text }),
    })));
}

export async function render(path: string) {
  const context = await handler.query(new Request(new URL(path, 'https://litomore.live')));
  if (context instanceof Response || context.errors) throw new Error('Could not pre-render ' + path);
  const router = createStaticRouter(handler.dataRoutes, context);
  return renderToString(<StaticRouterProvider router={router} context={context} hydrate={false}/>);
}

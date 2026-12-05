import { renderToString } from 'react-dom/server';
import { App } from './App';

export { localeOf } from './locale';
export { paths } from './content';
export { renderHead, renderSitemap } from './metadata';
export const render = (path: string) => renderToString(<App path={path}/>);

import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import '@fontsource/cherry-bomb-one/latin-400.css';
import './styles.css';
import { localeOf, localPath } from './locale';
import { paths } from './content';
import { routes } from './routes';

const root = document.getElementById('root')!;
const router = createBrowserRouter(routes);

function mount() {
  const { pathname } = router.state.location;
  const app = <RouterProvider router={router}/>;
  if (root.childElementCount && paths.includes(localPath(pathname, localeOf(pathname)))) {
    if (!router.state.errors) hydrateRoot(root, app);
    return;
  }
  createRoot(root).render(app);
}

// Leave the pre-rendered page visible until its route module is ready to hydrate.
if (router.state.initialized) mount();
else {
  const unsubscribe = router.subscribe(state => {
    if (!state.initialized) return;
    unsubscribe();
    mount();
  });
}

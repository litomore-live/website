import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/pixelify-sans/latin-600.css';
import '@fontsource/pixelify-sans/latin-700.css';
import './styles.css';
import { App } from './App';
import { pageTitle } from './content';

const path = window.location.pathname;
document.title = pageTitle(path);
const root = document.getElementById('root')!;
const app = <App path={path}/>;
if (root.childElementCount) hydrateRoot(root, app);
else createRoot(root).render(app);

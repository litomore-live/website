import type { RouteObject } from 'react-router';
import { App, NotFound, RouteError } from './App';

export const routes: RouteObject[] = [{
  path: '/',
  Component: App,
  children: [{
    ErrorBoundary: RouteError,
    children: [
      { path: 'zh?', caseSensitive: true, lazy: async () => ({ Component: (await import('./Home')).Homepage }) },
      ...['zh?/notes', 'zh?/notes/page/:page', 'zh?/projects/:project', 'zh?/projects/:project/page/:page'].map(path => ({
        path, caseSensitive: true, lazy: async () => ({ Component: (await import('./Notes')).NotesPage }),
      })),
      { path: 'zh?/notes/:entry', caseSensitive: true, lazy: async () => {
        const { NotePage, loader } = await import('./Note');
        return { Component: NotePage, loader };
      } },
      { path: 'zh?/voices', caseSensitive: true, lazy: async () => ({ Component: (await import('./Voices')).VoicesPage }) },
      { path: '*', Component: NotFound },
    ],
  }],
}];

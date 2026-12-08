import type { RouteObject } from 'react-router';
import { App, NotFound, RouteError } from './App';

export const routes: RouteObject[] = [{
  path: '/',
  Component: App,
  children: [{
    ErrorBoundary: RouteError,
    children: [
      { path: 'zh?', caseSensitive: true, lazy: async () => ({ Component: (await import('./Home')).Homepage }) },
      { path: 'zh?/notes', caseSensitive: true, lazy: async () => ({ Component: (await import('./Notes')).NotesPage }) },
      { path: 'zh?/notes/:date', caseSensitive: true, lazy: async () => ({ Component: (await import('./Note')).NotePage }) },
      { path: 'zh?/voices', caseSensitive: true, lazy: async () => ({ Component: (await import('./Voices')).VoicesPage }) },
      { path: '*', Component: NotFound },
    ],
  }],
}];

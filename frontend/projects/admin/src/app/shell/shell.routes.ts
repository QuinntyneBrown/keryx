import type { Routes } from '@angular/router';
import { OVERVIEW_API, RUNS_API } from '@kx/api';
import { HttpOverviewApi } from '../overview/http-overview-api';
import { HttpRunsApi } from '../runs/http-runs-api';
import AppShell from './app-shell';
import { unsavedChangesGuard } from '../settings/unsaved-changes-guard';

/**
 * The screens inside the shell. The shell is this lazy route tree's own component, not a
 * `loadComponent` with children: that shape added 3.2 kB to the initial bundle (ADR 0006).
 */
export default [
  {
    path: '',
    component: AppShell,
    providers: [
      { provide: OVERVIEW_API, useClass: HttpOverviewApi },
      { provide: RUNS_API, useClass: HttpRunsApi },
    ],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Overview · Keryx',
        loadComponent: () => import('../pages/overview/overview'),
      },
      // Both addresses load the one lazy screen: the bare one opens the default (L2-100 AC4).
      {
        path: 'dashboards',
        title: 'Dashboards · Keryx',
        loadComponent: () => import('../pages/dashboards/dashboards'),
      },
      {
        path: 'dashboards/:id',
        title: 'Dashboards · Keryx',
        loadComponent: () => import('../pages/dashboards/dashboards'),
        // Another dashboard opens, or the screen is left, once its saves are in (ADR 0025).
        canDeactivate: [(page: { leave(): Promise<boolean> }) => page.leave()],
      },
      {
        path: 'articles',
        title: 'Articles · Keryx',
        loadComponent: () => import('../pages/articles/articles'),
      },
      {
        path: 'runs',
        title: 'Runs · Keryx',
        loadComponent: () => import('../pages/runs/runs'),
      },
      {
        path: 'sources',
        title: 'Sources · Keryx',
        loadComponent: () => import('../pages/sources/sources'),
      },
      {
        path: 'api',
        title: 'API · Keryx',
        loadComponent: () => import('../pages/api/api'),
      },
      {
        path: 'settings',
        title: 'Settings · Keryx',
        loadComponent: () => import('../pages/settings/settings'),
        canDeactivate: [unsavedChangesGuard],
      },
      {
        path: '**',
        title: 'Page not found · Keryx',
        loadComponent: () => import('../pages/not-found/not-found'),
      },
    ],
  },
] satisfies Routes;

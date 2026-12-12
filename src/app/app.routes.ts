import { Routes } from '@angular/router';
import { LoginPage } from './auth/login-page/login-page';
import { TasksPage } from './tasks/tasks-page/tasks-page';
import { CalendarPage } from './calendar/calendar-page/calendar-page';
import { MainLayout } from './layout/main-layout/main-layout';
import { NotFoundPage } from './pages/not-found-page/not-found-page';
import { authGuard } from './auth/auth-guard';
import { authGuestGuard } from './auth/auth-guest-guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [authGuestGuard],
    loadComponent: () => import('./auth/login-page/login-page').then((m) => m.LoginPage),
  },
  { path: '', redirectTo: '/tasks', pathMatch: 'full' },
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    canActivateChild: [authGuard],
    children: [
      {
        path: 'tasks',
        loadComponent: () => import('./tasks/tasks-page/tasks-page').then((m) => m.TasksPage),
      },
      {
        path: 'calendar',
        loadComponent: () =>
          import('./calendar/calendar-page/calendar-page').then((m) => m.CalendarPage),
      },
      {
        path: 'statistics',
        loadComponent: () =>
          import('./statistics/statistics-page/statistics-page').then((m) => m.StatisticsPage),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];

import { Routes } from '@angular/router';
import { LoginPage } from './auth/login-page/login-page';
import { TasksPage } from './tasks/tasks-page/tasks-page';
import { CalendarPage } from './calendar/calendar-page/calendar-page';
import { MainLayout } from './layout/main-layout/main-layout';
import { NotFoundPage } from './pages/not-found-page/not-found-page';

export const routes: Routes = [
  {path: 'login', component: LoginPage},
  {path:'', redirectTo: '/tasks', pathMatch: 'full'},
  {
    path:'',
    component: MainLayout,
    children: [
      {path: 'tasks', component: TasksPage},
      {path: 'calendar', component: CalendarPage},
    ]
  },
  {path:'**', component: NotFoundPage}
];

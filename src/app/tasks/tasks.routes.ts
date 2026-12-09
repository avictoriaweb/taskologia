import { Routes } from '@angular/router';

const loadTasksPage =() =>
  import('./tasks-page/tasks-page').then((m) => m.TasksPage);

export const tasksRoutes: Routes=[
  {
    path:'',
    loadComponent: loadTasksPage ,
  },
  {
    path:':id',
    loadComponent: loadTasksPage ,

  },
  ];

import { inject, Service } from '@angular/core';
import { LocalStorage } from '../shared/local-storage';
import { Task, TaskBaseModel, TaskCreateUpdateModel } from './task';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Service()
export class TaskRepository {
  private readonly localStorage = inject(LocalStorage);
  private readonly storageKey = 'tasks';

  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3001/tasks';

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.apiUrl, {
      headers: {
        Authorization: 'Bearer testologiatest',
      },
    });
  }

  addTask(task: TaskCreateUpdateModel): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, task, {
      headers: {
        Authorization: 'Bearer testologiatest',
      },
    });
  }

  updateTask(id: number, taskData: TaskCreateUpdateModel): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/${id}`, taskData, {
      headers: {
        Authorization: 'Bearer testologiatest',
      },
    });
  }

  deleteTask(id:number): Observable<void>{
    return  this.http.delete<void>(`${this.apiUrl}/${id}`,{
      headers: {
        Authorization: 'Bearer testologiatest',
      },
    });
  }
}

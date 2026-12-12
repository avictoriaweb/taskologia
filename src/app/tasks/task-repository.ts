import { inject, Service } from '@angular/core';
import { LocalStorage } from '../shared/local-storage';
import { Task, TaskBaseModel, TaskCreateUpdateModel } from './task';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../app.config';

@Service()
export class TaskRepository {
  private readonly localStorage = inject(LocalStorage);
  private readonly storageKey = 'tasks';

  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.apiUrl}/tasks`);
  }

  addTask(task: TaskCreateUpdateModel): Observable<Task> {
    return this.http.post<Task>(`${this.apiUrl}/tasks`, task);
  }

  updateTask(id: number, taskData: TaskCreateUpdateModel): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/tasks/${id}`, taskData);
  }

  deleteTask(id:number): Observable<void>{
    return  this.http.delete<void>(`${this.apiUrl}/tasks/${id}`);
  }
}

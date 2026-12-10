import { inject, Service } from '@angular/core';
import { LocalStorage } from '../shared/local-storage';
import { Task } from './task';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Service()
export class TaskRepository {
  private readonly localStorage = inject(LocalStorage);
  private readonly storageKey = 'tasks';

  private readonly http = inject(HttpClient);

  getTasks():Observable<Task[]>{
    return this.http.get<Task[]>('http://localhost:3001/tasks', {
      headers:{
        'Authorization': 'Bearer testologiatest',
      }
    });
    //return this.localStorage.getItem<Task[]>(this.storageKey) ?? [];
  }
  // saveTasks(tasks:Task[]){
  //   this.localStorage.setItem(this.storageKey, tasks);
  // }
}

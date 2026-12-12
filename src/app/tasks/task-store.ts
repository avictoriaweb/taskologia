import { computed, effect, inject, Service, signal } from '@angular/core';
import { Task, TaskBaseModel, TaskCreateUpdateModel } from './task';
import { TaskRepository } from './task-repository';
import { HttpErrorResponse } from '@angular/common/http';

@Service()
export class TaskStore {
  private readonly taskRepository = inject(TaskRepository);

  tasks = signal<Task[]>([]);
  tasksError = signal<string | null>(null);
  selectedTask = signal<Task | null>(null);
  activeTasksCount = computed(() => this.tasks().filter((task) => !task.completed).length);

  loadTasks():Promise<void> {
    return new Promise((resolve, reject) => {
      this.tasksError.set(null);
      this.taskRepository.getTasks().subscribe({
        next: (tasks) => {
          this.tasks.set(tasks);
          resolve();
        },
        error: (error: HttpErrorResponse) => {
          this.tasksError.set('Попробуйте перезайти в систему или обратитесь в поддержку');
          console.error(error);
          reject();
        },
      });
    });

  }

  toggleTask(taskToToggle: Task) {
    this.taskRepository
      .updateTask(taskToToggle.id, { completed: !taskToToggle.completed })
      .subscribe({
        next: (updatedTask: Task) => {
          this.syncStateAfterUpdateTask(updatedTask);
        },
        error: () => {
          alert('Ошибка при обновлении задачи');
        },
      });
  }

  deleteTask(id: number) {
    this.taskRepository.deleteTask(id).subscribe({
      next: () => {
        if (this.selectedTask()?.id === id) {
          this.selectedTask.set(null);
        }
        this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));
      },
      error: () => {
        alert('Ошибка при удалении задачи');
      },
    });
  }

  addTask(taskData: TaskBaseModel): Promise<void> {
    return new Promise((resolve, reject) => {
      const trimmedTitle = taskData.title.trim();
      const trimmedDescription = taskData.description.trim();

      if (!trimmedTitle) {
        return reject();
      }

      const newTask: TaskCreateUpdateModel = {
        title: trimmedTitle,
        description: trimmedDescription,
        priority: taskData.priority,
        deadline: taskData.deadLine,
      };

      this.taskRepository.addTask(newTask).subscribe({
        next: (addedTask: Task) => {
          this.tasks.update((currentTasks) => [...currentTasks, addedTask]);
          resolve();
        },
        error: () => {
          alert('Ошибка при добавлении задачи');
          reject();
        },
      });
    });
  }

  updateTask(id: number, taskData: TaskBaseModel): Promise<void> {
    return new Promise((resolve, reject) => {
      const trimmedTitle = taskData.title.trim();
      const trimmedDescription = taskData.description.trim();

      if (!trimmedTitle) {
        return reject();
      }

      this.taskRepository
        .updateTask(id, {
          title: trimmedTitle,
          description: trimmedDescription,
          priority: taskData.priority,
          deadline: taskData.deadLine,
        })
        .subscribe({
          next: (updatedTask: Task) => {
            this.syncStateAfterUpdateTask(updatedTask);
            resolve();
          },
          error: () => {
            alert('Ошибка при обновлении задачи');
            reject();
          },
        });
    });
  }

  selectTask(task: Task | null): boolean {
    if (this.selectedTask()?.id === task?.id) {
      return false;
    }
    this.selectedTask.set(task);
    return true;
  }

  private syncStateAfterUpdateTask(updatedTask: Task){
    this.tasks.update((tasks) =>
      tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
    );
    if (this.selectedTask()?.id === updatedTask.id) {
      this.selectedTask.set(updatedTask);
    }
  }
}

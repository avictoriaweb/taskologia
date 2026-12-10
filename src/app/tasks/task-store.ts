import { computed, effect, inject, Service, signal } from '@angular/core';
import { Task, TaskBaseModel } from './task';
import { TaskRepository } from './task-repository';
import { HttpErrorResponse } from '@angular/common/http';

@Service()
export class TaskStore {
  private readonly taskRepository = inject(TaskRepository);

  tasks = signal<Task[]>([]);
  tasksError = signal<string|null>(null);
  selectedTask = signal<Task | null>(null);
  activeTasksCount = computed(() => this.tasks().filter((task) => !task.completed).length);

  loadTasks(){
    this.tasksError.set(null);
    this.taskRepository.getTasks().subscribe(
      {
        next: tasks =>{
          this.tasks.set(tasks);
        },
        error: (error: HttpErrorResponse) =>{
          this.tasksError.set('Попробуйте перезайти в систему или обратитесь в поддержку');
          console.error(error);
        },
        complete: () => {
          console.log('Запрос завершен');
        }
      }
      )
  }

  toggleTask(taskToToggle: Task) {
    this.tasks.update((tasks) =>
      tasks.map((task) =>
        task.id === taskToToggle.id ? { ...task, completed: !task.completed } : task,
      ),
    );
    if (this.selectedTask()?.id === taskToToggle.id) {
      this.selectedTask.set(this.tasks().find((task) => task.id === taskToToggle.id) || null);
    }
  }

  deleteTask(id: number) {
    if (this.selectedTask()?.id === id) {
      this.selectedTask.set(null);
    }
    this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));
  }

  addTask(taskData: TaskBaseModel): boolean {
    const trimmedTitle = taskData.title.trim();
    const trimmedDescription = taskData.description.trim();

    if (!trimmedTitle) {
      return false;
    }

    const tasks = this.tasks();
    const lastTask = tasks[tasks.length - 1];

    const newTask: Task = {
      id: lastTask ? lastTask.id + 1 : 1,
      title: trimmedTitle,
      completed: false,
      description: trimmedDescription,
      priority: taskData.priority,
      createdAt: new Date().toISOString(),
      deadline: taskData.deadLine,
    };

    this.tasks.update((currentTasks) => [...currentTasks, newTask]);

    return true;
  }

  updateTask(id: number, taskData: TaskBaseModel): boolean {
    const trimmedTitle = taskData.title.trim();
    const trimmedDescription = taskData.description.trim();

    if (!trimmedTitle) {
      return false;
    }

    this.tasks.update((tasks) =>
      tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              title: trimmedTitle,
              description: trimmedDescription,
              priority: taskData.priority,
              deadline: taskData.deadLine,
            }
          : task,
      ),
    );
    if (this.selectedTask()?.id === id) {
      const updatedTask = this.tasks().find((task) => task.id === id) || null;
      this.selectedTask.set(updatedTask);
    }
    return true;
  }

  selectTask(task: Task | null): boolean {
    if (this.selectedTask()?.id === task?.id) {
      return false;
    }
    this.selectedTask.set(task);
    return true;
  }
}

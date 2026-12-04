import { Component,  inject,  ViewChild } from '@angular/core';
import { Task,  } from './tasks/task';
import { FormsModule } from '@angular/forms';
import { TaskCard } from './tasks/task-card/task-card';
import { TaskDetails } from './tasks/task-details/task-details';
import { TaskStore } from './tasks/task-store';
import { TaskQuickForm } from './tasks/task-quick-form/task-quick-form';

@Component({
  imports: [FormsModule, TaskCard, TaskDetails, TaskQuickForm],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  @ViewChild(TaskDetails) taskDetails?: TaskDetails;

  private readonly taskStore = inject(TaskStore);

  tasks = this.taskStore.tasks;
  selectedTask = this.taskStore.selectedTask;
  activeTasksCount = this.taskStore.activeTasksCount;

  toggleTask(task: Task) {
    this.taskStore.toggleTask(task);
  }

  deleteTask(id: number) {
    this.taskStore.deleteTask(id);
  }

  selectTask(task: Task | null) {
    const taskSelected = this.taskStore.selectTask(task);
    if (!taskSelected) {
      this.taskDetails?.highlightPanel();
    }
  }
}

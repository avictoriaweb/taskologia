import { Component, inject, signal, ViewChild } from '@angular/core';
import { TaskCard } from '../task-card/task-card';
import { TaskDetails } from '../task-details/task-details';
import { TaskFullForm } from '../task-full-form/task-full-form';
import { TaskQuickForm } from '../task-quick-form/task-quick-form';
import { TooltipDirective } from '../../shared/ui/tooltip';
import { TaskStore } from '../task-store';
import { Task } from '../task';

@Component({
  imports: [TaskCard, TaskDetails, TaskFullForm, TaskQuickForm, TooltipDirective],
  selector: 'app-tasks-page',
  styleUrl: './tasks-page.scss',
  templateUrl: './tasks-page.html',
})
export class TasksPage {

  @ViewChild(TaskDetails) taskDetails?: TaskDetails;

  private readonly taskStore = inject(TaskStore);

  tasks = this.taskStore.tasks;
  selectedTask = this.taskStore.selectedTask;
  activeTasksCount = this.taskStore.activeTasksCount;

  isTaskFullFormOpened = signal(false);
  editingTask =signal<Task | null>(null);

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

  editTask(task:Task){
    this.toggleTaskFullFormPopup(true, task);
  }

  toggleTaskFullFormPopup(open: boolean, taskToEdit: Task | null = null) {
    this.isTaskFullFormOpened.set(open);
    this.editingTask.set(taskToEdit);
  }
}

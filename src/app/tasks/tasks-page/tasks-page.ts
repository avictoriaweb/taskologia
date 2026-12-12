import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { TaskCard } from '../task-card/task-card';
import { TaskDetails } from '../task-details/task-details';
import { TaskFullForm } from '../task-full-form/task-full-form';
import { TaskQuickForm } from '../task-quick-form/task-quick-form';
import { TooltipDirective } from '../../shared/ui/tooltip';
import { TaskStore } from '../task-store';
import { Task } from '../task';
import { ActivatedRoute, Params, Router } from '@angular/router';

@Component({
  imports: [TaskCard, TaskDetails, TaskFullForm, TaskQuickForm, TooltipDirective],
  selector: 'app-tasks-page',
  styleUrl: './tasks-page.scss',
  templateUrl: './tasks-page.html',
})
export class TasksPage implements OnInit{
  @ViewChild(TaskDetails) taskDetails?: TaskDetails;

  private readonly taskStore = inject(TaskStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  tasks = this.taskStore.tasks;
  tasksError = this.taskStore.tasksError;
  selectedTask = this.taskStore.selectedTask;
  activeTasksCount = this.taskStore.activeTasksCount;

  isTaskFullFormOpened = signal(false);
  editingTask = signal<Task | null>(null);

 async ngOnInit(){
    await this.taskStore.loadTasks();
    this.route.queryParams.subscribe((params) => {
      this.updateSelectedTaskFromRoute(params);
    });
  }

  private updateSelectedTaskFromRoute(params:Params){
    const id = params['id'];

    if (!id) {
      this.taskStore.selectTask(null);
      return;
    }

    const taskId = Number(id);
    const task = this.tasks().find((task) => task.id === taskId) || null;
    if (!task) {
      this.taskStore.selectTask(null);
      this.router.navigate(['/tasks']);
      return;
    }
    this.taskStore.selectTask(task);
  }

  toggleTask(task: Task) {
    this.taskStore.toggleTask(task);
  }

  deleteTask(id: number) {
    this.taskStore.deleteTask(id);
  }

  selectTask(task: Task | null) {
    if (!task) {
      this.router.navigate(['/tasks']);
      return;
    }
    if (this.selectedTask()?.id === task.id) {
      this.taskDetails?.highlightPanel();
      return;
    }
    this.router.navigate(['/tasks'], {queryParams:{id: task.id}});
  }

  editTask(task: Task) {
    this.toggleTaskFullFormPopup(true, task);
  }

  toggleTaskFullFormPopup(open: boolean, taskToEdit: Task | null = null) {
    this.isTaskFullFormOpened.set(open);
    this.editingTask.set(taskToEdit);
  }
}

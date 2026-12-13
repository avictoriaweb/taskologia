import { Component, effect, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { FormsModule } from '@angular/forms';
import { ShowIfValueDirective } from '../../shared/ui/show-if-value';
import { TooltipDirective } from '../../shared/ui/tooltip';
import { TaskBaseModel } from '../task';
import { TaskStore } from '../task-store';
import { LocalStorage } from '../../shared/local-storage';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [FormRoot, FormsModule, ShowIfValueDirective, TooltipDirective, FormField],
  selector: 'app-task-quick-form',
  styleUrl: './task-quick-form.scss',
  templateUrl: './task-quick-form.html',
})
export class TaskQuickForm {
  @ViewChild('taskInput') taskInput!: ElementRef<HTMLInputElement>;

  private readonly taskStore = inject(TaskStore);
  private readonly taskDraftStorageKey = 'taskologia-task-draft';
  private readonly localStorage = inject(LocalStorage);

  taskModel = signal<TaskBaseModel>({
    title: '',
    description: '',
    priority:null,
    deadLine:null
  });

  taskForm = form(
    this.taskModel,
    (schemaPath) => {
      required(schemaPath.title, { message: 'Введите название задачи' });
      minLength(schemaPath.title, 3, {
        message: 'Название задачи должно содержать минимум 3 символа',
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const value = field().value();
            await firstValueFrom(this.taskStore.addTask(value));
            field().reset({
              title: '',
              description: '',
              priority:null,
              deadLine:null
            });
          } catch (error) {
            this.taskInput.nativeElement.focus();
            return;
          }

        },
      },
    },
  );
  constructor() {
    const savedDraft = this.localStorage.getItem<TaskBaseModel>(this.taskDraftStorageKey);
    if (savedDraft) {
      this.taskModel.set({
        title: savedDraft.title || '',
        description: savedDraft.description || '',
        priority:null,
        deadLine:null
      });
    }

    effect(() => {
      if (this.taskModel().title) {
        const draft: TaskBaseModel = {
          title: this.taskModel().title,
          description: this.taskModel().description,
          priority:null,
          deadLine:null
        };
        this.localStorage.setItem(this.taskDraftStorageKey, draft);
      } else {
        this.localStorage.removeItem(this.taskDraftStorageKey);
      }
    });
  }

  clearTaskInput() {
    this.taskForm().reset({
      title: '',
      description: '',
      priority:null,
      deadLine:null
    });
    this.taskInput.nativeElement.focus();
  }
}

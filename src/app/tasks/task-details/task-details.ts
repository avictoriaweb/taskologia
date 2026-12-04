import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  input,
  Input,
  OnDestroy,
  OnInit,
  output,
  Output,
  ViewChild,
} from '@angular/core';
import { Task } from '../task';
import { TooltipDirective } from '../../shared/ui/tooltip';
import { DatePipe, NgClass } from '@angular/common';
import { TaskDeadlinePipe } from '../task-deadline-pipe';
import { isDeadlineExpired } from '../task-deadline';
import { TaskPriorityPipe } from './task-priority-pipe';

@Component({
  imports: [TooltipDirective, DatePipe, TaskDeadlinePipe, NgClass, TaskPriorityPipe],
  selector: 'app-tasks-details',
  styleUrl: './task-details.scss',
  templateUrl: './task-details.html',
  host: {
    '(document:keydown.escape)': 'closeDetailsByEscape()',
  },
})
export class TaskDetails implements AfterViewInit, OnInit, OnDestroy {
  task = input.required<Task>();
  closed = output<void>({ alias: 'close' });
  deleted = output<number>({ alias: 'delete' });
  edited=output<Task>({alias: 'edit'});
  @ViewChild('details') details!: ElementRef<HTMLElement>;
  private openingAnimation?: Animation;
  private translateAnimation = 'translateX';
  protected readonly isDeadlineExpired = isDeadlineExpired;

  ngOnInit() {
    if (window.innerWidth <= 900) {
      this.translateAnimation = 'translateY';
    }
  }

  ngAfterViewInit() {
    this.openingAnimation = this.details.nativeElement.animate(
      [
        {
          opacity: 0,
          transform: this.translateAnimation + '(200px)',
        },
        {
          opacity: 1,
          transform: this.translateAnimation + '(0)',
        },
      ],
      {
        duration: 200,
        easing: 'ease-out',
      },
    );
  }

  ngOnDestroy() {
    this.openingAnimation?.cancel();
  }

  close() {
    this.openingAnimation = this.details.nativeElement.animate(
      [
        {
          opacity: 1,
          transform: this.translateAnimation + '(0)',
        },
        {
          opacity: 0,
          transform: this.translateAnimation + '(200px)',
        },
      ],
      {
        duration: 210,
        easing: 'ease-out',
      },
    );
    setTimeout(() => {
      this.closed.emit();
    }, 200);
  }

  delete() {
    this.deleted.emit(this.task().id);
  }

  edit() {
    this.edited.emit(this.task());
  }

  closeDetailsByEscape() {
    this.close();
  }

  highlightPanel() {
    this.details.nativeElement.animate(
      [{ background: 'initial' }, { background: '#554874' }, { background: 'initial' }],
      {
        duration: 500,
        easing: 'ease',
      },
    );
  }
}

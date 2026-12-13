import { Component } from '@angular/core';
import { Observable, Observer } from 'rxjs';

@Component({
  imports: [],
  selector: 'app-calendar-page',
  styleUrl: './calendar-page.scss',
  templateUrl: './calendar-page.html',
})
export class CalendarPage {
  private observer?: Observer<string>;

  testObservable = new Observable<string>((observer) => {
    console.log('testObservable', observer);

    this.observer = observer;
  });

  constructor() {
    this.testObservable.subscribe({
      next: (value) => console.log('next', value),
      error: (error) => console.error('error', error),
      complete: () => {
        console.log('complete');
      },
    });
  }

  sendValue() {
    this.observer?.next(`Сообщение ${Date.now()}`);
  }

  sendError() {
    this.observer?.error(`что-то пошло не так`);
  }

  complete() {
    this.observer?.complete();
  }
}

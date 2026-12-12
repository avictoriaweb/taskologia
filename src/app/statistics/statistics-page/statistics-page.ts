import { Component, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { TasksStatistics } from '../task-statistics';
import { API_URL } from '../../app.config';

@Component({
  imports: [],
  selector: 'app-statistics-page',
  styleUrl: './statistics-page.scss',
  templateUrl: './statistics-page.html',
})
export class StatisticsPage {
  private readonly apiUrl = inject(API_URL);

  selectedMonth = signal(this.getCurrentMonth());

  statisticsResource = httpResource<TasksStatistics>(()=>({
    url:`${this.apiUrl}/tasks/statistics`,
    params:{
      month: this.selectedMonth()
    }
  }));

  completedOnTimePercent = computed(()=>{
    if(!this.statisticsResource.hasValue()){
      return 0;
    }

    return this.statisticsResource.value().completed
      ? Math.round(this.statisticsResource.value().completedOnTime / this.statisticsResource.value().completed * 100)
      : 0;
  })

  private getCurrentMonth():string{
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth()+1).padStart(2, '0');

    return `${year}-${month}`
  }
}

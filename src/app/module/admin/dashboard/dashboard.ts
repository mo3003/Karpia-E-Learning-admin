import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../../services/dashboard.service';
import { DashboardCourse } from '../../../models/dashboard.model';

@Component({
  imports: [RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  totalCourses = 0;
  totalStudents = 0;
  totalCategories = 0;
  latestMonthlyGrowth: number | null = null;
  chartGradient = 'conic-gradient(#e5e7eb 0% 100%)';
  statisticsError = signal('');
  coursesError = signal('');
  coursesLoading = signal(true);

  courses: DashboardCourse[] = [];

  studentStatistics: { label: string; count: number; color: string }[] = [];

  private readonly chartColors = ['#0fa552', '#d71959', '#0caaa9', '#ff922e', '#49358b', '#60a5fa'];

  ngOnInit(): void {
    this.dashboardService.getCourses().subscribe({
      next: (courses) => {
        this.courses = courses;
        this.coursesLoading.set(false);
      },
      error: () => {
        this.coursesError.set('Unable to load courses.');
        this.coursesLoading.set(false);
      },
    });

    this.dashboardService.getStatistics().subscribe({
      next: (statistics) => {
        this.totalCourses = statistics.totalCourses;
        this.totalStudents = statistics.totalStudents;
        this.totalCategories = statistics.totalCategories;
        this.latestMonthlyGrowth = statistics.monthlyStudentGrowth.at(-1)?.studentCount ?? null;
        this.studentStatistics = statistics.courseDistribution.map((item, index) => ({
          label: item.categoryName,
          count: item.courseCount,
          color: this.chartColors[index % this.chartColors.length],
        }));
        this.chartGradient = this.createChartGradient(this.studentStatistics);
      },
      error: () => this.statisticsError.set('Unable to load dashboard statistics.'),
    });
  }

  private createChartGradient(items: { count: number; color: string }[]): string {
    const total = items.reduce((sum, item) => sum + item.count, 0);
    if (!total) return 'conic-gradient(#e5e7eb 0% 100%)';

    let accumulated = 0;
    const segments = items.map((item) => {
      const start = (accumulated / total) * 100;
      accumulated += item.count;
      const end = (accumulated / total) * 100;
      return `${item.color} ${start}% ${end}%`;
    });
    return `conic-gradient(${segments.join(', ')})`;
  }
}

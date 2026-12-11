import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../environment/environment';

export interface CourseDistribution {
  categoryId: number;
  categoryName: string;
  courseCount: number;
}

export interface MonthlyStudentGrowth {
  month: string;
  studentCount: number;
}

export interface DashboardStatistics {
  totalStudents: number;
  totalCourses: number;
  totalCategories: number;
  courseDistribution: CourseDistribution[];
  monthlyStudentGrowth: MonthlyStudentGrowth[];
}

export interface DashboardCourse {
  id: number;
  title: string;
  description?: string;
  category: string;
  thumbnail?: string;
  unitsCount?: number;
}

interface DashboardStatisticsResponse {
  data: DashboardStatistics;
}

interface CourseApiItem {
  id?: number;
  courseId?: number;
  title?: string;
  name?: string;
  description?: string;
  category?: string | { name?: string; categoryName?: string };
  categoryName?: string;
  thumbnail?: string;
  thumbnailUrl?: string;
  imageUrl?: string;
  coverImage?: string;
  unitsCount?: number;
  totalUnits?: number;
  chapters?: unknown[];
}

interface CourseApiResponse {
  data?: CourseApiItem[] | { content?: CourseApiItem[]; courses?: CourseApiItem[] };
  content?: CourseApiItem[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  getStatistics(): Observable<DashboardStatistics> {
    const baseUrl = environment.apiUrl.replace(/\/+$/, '');
    return this.http
      .get<DashboardStatisticsResponse>(`${baseUrl}/dashboard/statistics`)
      .pipe(map((response) => response.data));
  }

  getCourses(limit = 5): Observable<DashboardCourse[]> {
    const baseUrl = environment.apiUrl.replace(/\/+$/, '');
    const params = new HttpParams().set('page', 0).set('size', limit);

    return this.http
      .get<CourseApiResponse | CourseApiItem[]>(`${baseUrl}/courses`, { params })
      .pipe(map((response) => this.normalizeCourses(response)));
  }

  private normalizeCourses(response: CourseApiResponse | CourseApiItem[]): DashboardCourse[] {
    let items: CourseApiItem[];
    if (Array.isArray(response)) {
      items = response;
    } else {
      const data = response.data;
      items = Array.isArray(data)
        ? data
        : data?.content ?? data?.courses ?? response.content ?? [];
    }

    return items
      .map((course, index) => {
        const category = course.category;
        return {
          id: course.id ?? course.courseId ?? index + 1,
          title: course.title ?? course.name ?? 'Untitled course',
          description: course.description,
          category:
            typeof category === 'string'
              ? category
              : category?.categoryName ?? category?.name ?? course.categoryName ?? 'Uncategorized',
          thumbnail: course.thumbnail ?? course.thumbnailUrl ?? course.imageUrl ?? course.coverImage,
          unitsCount: course.unitsCount ?? course.totalUnits ?? course.chapters?.length,
        };
      });
  }
}

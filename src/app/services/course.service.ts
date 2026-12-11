import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { Course } from '../models/course.model';
import { environment } from '../environment/environment';

interface CourseApiItem {
  id?: number;
  courseId?: number;
  title?: string;
  name?: string;
  description?: string;
  language?: string;
  skillLevel?: string;
  price?: number;
  categoryId?: number;
  category?: string | { id?: number; name?: string; categoryName?: string };
  categoryName?: string;
  unitsCount?: number;
  totalUnits?: number;
  publishDate?: string;
  publishedAt?: string;
  createdAt?: string;
  thumbnail?: string;
  thumbnailUrl?: string;
  imageUrl?: string;
  coverImage?: string;
  chapters?: Course['chapters'];
}

interface CourseApiResponse {
  data?: CourseApiItem[] | CourseApiItem | { content?: CourseApiItem[]; courses?: CourseApiItem[] };
  content?: CourseApiItem[];
}

export interface CourseWritePayload {
  categoryId: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  language: string;
  skillLevel: string;
}

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly _courses = signal<Course[]>([]);
  private readonly baseUrl = environment.apiUrl.replace(/\/+$/, '');

  readonly courses = this._courses.asReadonly();

  getCourses(page = 0, size = 100): Observable<Course[]> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http
      .get<CourseApiResponse | CourseApiItem[]>(`${this.baseUrl}/courses`, { params })
      .pipe(
        map((response) => this.normalizeCourses(response)),
        tap((courses) => this._courses.set(courses))
      );
  }

  getCourse(id: number): Observable<Course> {
    return this.http
      .get<CourseApiItem | { data: CourseApiItem }>(`${this.baseUrl}/courses/${id}`)
      .pipe(
        map((response) => {
          const item = 'data' in response ? response.data : response;
          return this.normalizeCourse(item, id);
        }),
        tap((course) =>
          this._courses.update((courses) => [
            ...courses.filter((existing) => existing.id !== course.id),
            course,
          ])
        )
      );
  }

  createCourse(course: CourseWritePayload): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/courses`, {
      categoryId: course.categoryId,
      title: course.title,
      description: course.description,
      thumbnailUrl: course.thumbnailUrl,
      language: course.language,
      skillLevel: course.skillLevel,
    });
  }

  updateCourse(id: number, course: CourseWritePayload): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/courses/update/${id}`, {
      categoryId: course.categoryId,
      title: course.title,
      description: course.description,
      thumbnailUrl: course.thumbnailUrl,
      language: course.language,
      skillLevel: course.skillLevel,
    });
  }

  addCourse(course: Omit<Course, 'id'>): void {
    this._courses.update((courses) => [
      ...courses,
      { ...course, id: Math.max(0, ...courses.map((item) => item.id)) + 1 },
    ]);
  }

  deleteCourse(id: number): void {
    this._courses.update((list) => list.filter((course) => course.id !== id));
  }

  getById(id: number): Course | undefined {
    return this._courses().find((course) => course.id === id);
  }

  private normalizeCourses(response: CourseApiResponse | CourseApiItem[]): Course[] {
    let items: CourseApiItem[];
    if (Array.isArray(response)) {
      items = response;
    } else {
      const data = response.data;
      if (Array.isArray(data)) {
        items = data;
      } else if (data && ('content' in data || 'courses' in data)) {
        const page = data as { content?: CourseApiItem[]; courses?: CourseApiItem[] };
        items = page.content ?? page.courses ?? [];
      } else if (data) {
        items = [data as CourseApiItem];
      } else {
        items = response.content ?? [];
      }
    }

    return items.map((item, index) => this.normalizeCourse(item, index + 1));
  }

  private normalizeCourse(item: CourseApiItem, fallbackId: number): Course {
      const category = item.category;
      return {
        id: item.id ?? item.courseId ?? fallbackId,
        categoryId: item.categoryId ?? (typeof category === 'object' ? category.id : undefined),
        title: item.title ?? item.name ?? 'Untitled course',
        description: item.description,
        language: item.language,
        skillLevel: item.skillLevel,
        price: item.price,
        category:
          typeof category === 'string'
            ? category
            : category?.categoryName ?? category?.name ?? item.categoryName ?? 'Uncategorized',
        unitsCount: item.unitsCount ?? item.totalUnits ?? item.chapters?.length ?? 0,
        publishDate: item.publishDate ?? item.publishedAt ?? item.createdAt ?? '',
        thumbnail:
          item.thumbnail ?? item.thumbnailUrl ?? item.imageUrl ?? item.coverImage ?? '',
        chapters: item.chapters,
      };
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../environment/environment';
import { Category } from '../models/category.model';

interface CategoryApiItem {
  id?: number;
  categoryId?: number;
  name?: string;
  categoryName?: string;
  description?: string;
}

interface CategoryApiResponse {
  data?: CategoryApiItem[] | { content?: CategoryApiItem[]; categories?: CategoryApiItem[] };
  content?: CategoryApiItem[];
}

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl.replace(/\/+$/, '')}/categories`;

  getCategories(): Observable<Category[]> {
    return this.http.get<CategoryApiResponse | CategoryApiItem[]>(this.baseUrl).pipe(
      map((response) => this.normalizeList(response))
    );
  }

  createCategory(payload: Omit<Category, 'id'>): Observable<unknown> {
    return this.http.post(this.baseUrl, { categoryName: payload.name, description: payload.description });
  }

  updateCategory(id: number, payload: Omit<Category, 'id'>): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/${id}`, {
      categoryName: payload.name,
      description: payload.description,
    });
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  private normalizeList(response: CategoryApiResponse | CategoryApiItem[]): Category[] {
    let items: CategoryApiItem[];
    if (Array.isArray(response)) {
      items = response;
    } else if (Array.isArray(response.data)) {
      items = response.data;
    } else {
      items = response.data?.content ?? response.data?.categories ?? response.content ?? [];
    }

    return items.map((item, index) => ({
      id: item.id ?? item.categoryId ?? index + 1,
      name: item.name ?? item.categoryName ?? 'Untitled category',
      description: item.description,
    }));
  }
}

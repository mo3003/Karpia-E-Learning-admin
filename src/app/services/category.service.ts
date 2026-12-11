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
  private readonly baseUrl = `${environment.apiUrl}/categories`;

  getCategories(): Observable<Category[]> {
    return this.http.get<CategoryApiResponse | CategoryApiItem[]>(this.baseUrl).pipe(
      map((response) => this.normalizeList(response))
    );
  }

  createCategory(payload: Omit<Category, 'id'>): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/create`, {
      name: payload.name.trim(),
      description: payload.description?.trim(),
    });
  }

  updateCategory(id: number, payload: Omit<Category, 'id'>): Observable<unknown> {
    const body: { name: string; description?: string } = {
      name: payload.name.trim(),
    };
    if (payload.description?.trim()) {
      body.description = payload.description.trim();
    }
    return this.http.put(`${this.baseUrl}/update/${id}`, body);
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/delete/${id}`);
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

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  Student,
  StudentApiResponse,
  StudentCreatePayload,
  StudentPageResponse,
  StudentUpdatePayload,
} from '../models/student.model';
import { environment } from '../environment/environment';

interface StudentApiItem {
  id?: number;
  studentId?: number;
  username?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  gender?: string;
  avatarUrl?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface StudentApiPage {
  content?: StudentApiItem[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
}

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getStudents(
    page = 0,
    size = 10
  ): Observable<StudentPageResponse> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http
      .get<StudentApiResponse<StudentApiPage | StudentApiItem[]> | StudentApiPage | StudentApiItem[]>(
        this.v1Url('students'),
        { params }
      )
      .pipe(map((res) => this.normalizePage(res, page, size)));
  }

  getStudentById(id: number): Observable<Student> {
    return this.http
      .get<StudentApiResponse<Student> | Student>(this.v1Url(`students/${id}`))
      .pipe(map((res) => this.unwrapItem(res)));
  }

  createStudent(payload: StudentCreatePayload): Observable<Student> {
    return this.http
      .post<StudentApiResponse<StudentApiItem> | StudentApiItem>(this.v1Url('students/create'), payload)
      .pipe(
        map((res) => {
          const item = 'data' in res ? res.data : res;
          return this.normalizeStudent(item, item.id ?? item.studentId ?? 0);
        })
      );
  }

  updateStudent(id: number, payload: StudentUpdatePayload): Observable<Student> {
    return this.http
      .put<StudentApiResponse<StudentApiItem | undefined> | StudentApiItem | null>(
        this.v1Url(`students/update/${id}`),
        {
          username: payload.username.trim(),
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
          email: payload.email.trim(),
          phoneNumber: payload.phoneNumber.trim(),
          gender: payload.gender,
        }
      )
      .pipe(
        map((res) => {
          const item = res && typeof res === 'object' && 'data' in res ? res.data : res;
          return this.normalizeStudent(
            item ?? {
              id,
              username: payload.username,
              firstName: payload.firstName,
              lastName: payload.lastName,
              email: payload.email,
              phoneNumber: payload.phoneNumber,
              gender: payload.gender,
            },
            id
          );
        })
      );
  }

  approveStudent(id: number): Observable<Student> {
    return this.http
      .patch<StudentApiResponse<StudentApiItem> | StudentApiItem | null>(
        this.v1Url(`students/${id}/approve`),
        {}
      )
      .pipe(
        map((res) => {
          const item = res && typeof res === 'object' && 'data' in res ? res.data : res;
          return this.normalizeStudent(item ?? { id, active: true }, id);
        })
      );
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(this.v1Url(`students/delete/${id}`));
  }

  private v1Url(path: string): string {
    const cleanBase = this.baseUrl.replace(/\/+$/, '');
    const cleanPath = path.replace(/^\/+/, '');
    return cleanBase.endsWith('/v1')
      ? `${cleanBase}/${cleanPath}`
      : `${cleanBase}/v1/${cleanPath}`;
  }

  private normalizePage(
    res:
      | StudentApiResponse<StudentApiPage | StudentApiItem[]>
      | StudentApiPage
      | StudentApiItem[],
    fallbackPage: number,
    fallbackSize: number
  ): StudentPageResponse {
    let data: StudentApiPage | StudentApiItem[];
    if (Array.isArray(res)) {
      data = res;
    } else if ('data' in res) {
      data = res.data ?? [];
    } else {
      data = res;
    }

    const page = Array.isArray(data) ? undefined : data;
    const items: StudentApiItem[] = Array.isArray(data) ? data : (page?.content ?? []);
    const content = items.map((item, index) => this.normalizeStudent(item, index + 1));

    return {
      content,
      totalElements: page?.totalElements ?? content.length,
      totalPages: page?.totalPages ?? 1,
      number: page?.number ?? fallbackPage,
      size: page?.size ?? fallbackSize,
    };
  }

  private normalizeStudent(item: StudentApiItem, fallbackId: number): Student {
    const name =
      item.name?.trim() ||
      [item.firstName, item.lastName]
        .map((part) => part?.trim())
        .filter((part): part is string => Boolean(part))
        .join(' ') ||
      item.username?.trim() ||
      'Unnamed student';

    return {
      id: item.id ?? item.studentId ?? fallbackId,
      name,
      username: item.username,
      firstName: item.firstName,
      lastName: item.lastName,
      email: item.email ?? '',
      phone: item.phone ?? item.phoneNumber,
      gender: item.gender,
      avatarUrl: item.avatarUrl,
      active: item.active ?? false,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  private unwrapItem(res: StudentApiResponse<Student> | Student): Student {
    if (res && typeof res === 'object' && 'data' in res) {
      return res.data;
    }
    return res as Student;
  }
}

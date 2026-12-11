import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  Student,
  StudentApiResponse,
  StudentPageResponse,
  StudentPayload,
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
  position?: string;
  company?: string;
  avatarUrl?: string;
  status?: string;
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

interface StudentUpdateRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string | null;
  gender?: string | null;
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

  createStudent(payload: StudentPayload): Observable<Student> {
    return this.http
      .post<StudentApiResponse<Student> | Student>(this.v1Url('students'), payload)
      .pipe(map((res) => this.unwrapItem(res)));
  }

  updateStudent(id: number, payload: Partial<StudentPayload>): Observable<Student> {
    return this.http
      .put<StudentApiResponse<StudentApiItem>>(
        this.v1Url(`students/update/${id}`),
        this.toUpdateRequest(payload)
      )
      .pipe(map((res) => this.normalizeStudent(res.data, id)));
  }

  approveStudent(id: number): Observable<Student> {
    return this.http
      .patch<StudentApiResponse<Student> | Student>(
        this.v1Url(`students/${id}/approve`),
        {}
      )
      .pipe(map((res) => this.unwrapItem(res)));
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(this.v1Url(`students/${id}`));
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
      email: item.email ?? '',
      phone: item.phone ?? item.phoneNumber,
      gender: item.gender,
      position: item.position,
      company: item.company,
      avatarUrl: item.avatarUrl,
      status: item.status ?? (item.active ? 'APPROVED' : 'PENDING'),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  private toUpdateRequest(payload: Partial<StudentPayload>): StudentUpdateRequest {
    const request: StudentUpdateRequest = {};

    if (payload.name !== undefined) {
      const [firstName = '', ...lastName] = payload.name.trim().split(/\s+/).filter(Boolean);
      request.firstName = firstName;
      request.lastName = lastName.join(' ');
    }
    if (payload.phone !== undefined) request.phoneNumber = payload.phone || null;
    if (payload.gender !== undefined) request.gender = payload.gender || null;

    return request;
  }

  private unwrapItem(res: StudentApiResponse<Student> | Student): Student {
    if (res && typeof res === 'object' && 'data' in res) {
      return res.data;
    }
    return res as Student;
  }
}

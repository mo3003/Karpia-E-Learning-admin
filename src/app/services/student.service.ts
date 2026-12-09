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

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getStudents(
    page = 0,
    size = 10,
    sortField = 'name',
    sortDir: 'asc' | 'desc' = 'asc'
  ): Observable<StudentPageResponse> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', `${sortField},${sortDir}`);

    return this.http
      .get<StudentApiResponse<StudentPageResponse> | StudentPageResponse | Student[]>(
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
      .put<StudentApiResponse<Student> | Student>(this.v1Url(`students/${id}`), payload)
      .pipe(map((res) => this.unwrapItem(res)));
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
    res: StudentApiResponse<StudentPageResponse> | StudentPageResponse | Student[],
    fallbackPage: number,
    fallbackSize: number
  ): StudentPageResponse {
    if (Array.isArray(res)) {
      return {
        content: res,
        totalElements: res.length,
        totalPages: 1,
        number: 0,
        size: res.length || fallbackSize,
      };
    }

    const data =
      res && typeof res === 'object' && 'data' in res && res.data
        ? res.data
        : (res as StudentPageResponse);

    const content = Array.isArray(data?.content) ? data.content : [];
    return {
      content,
      totalElements: data?.totalElements ?? content.length,
      totalPages: data?.totalPages ?? 1,
      number: data?.number ?? fallbackPage,
      size: data?.size ?? fallbackSize,
    };
  }

  private unwrapItem(res: StudentApiResponse<Student> | Student): Student {
    if (res && typeof res === 'object' && 'data' in res) {
      return res.data;
    }
    return res as Student;
  }
}

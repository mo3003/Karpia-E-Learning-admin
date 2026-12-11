import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../environment/environment';
import { Student, StudentPageResponse } from '../models/student.model';
import { StudentService } from './student.service';

describe('StudentService', () => {
  let service: StudentService;
  let httpTestingController: HttpTestingController;
  const studentsUrl = `${environment.apiUrl.replace(/\/+$/, '')}/students`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [StudentService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(StudentService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('maps the backend student page into the fields used by the student list', () => {
    let result: StudentPageResponse | undefined;

    service.getStudents(0, 7).subscribe((page) => {
      result = page;
    });

    const request = httpTestingController.expectOne(
      (req) => req.url === studentsUrl && req.params.get('page') === '0' && req.params.get('size') === '7'
    );
    expect(request.request.method).toBe('GET');
    request.flush({
      success: true,
      data: {
        content: [
          {
            id: 21,
            username: 'sokha',
            firstName: 'Sokha',
            lastName: 'Chan',
            email: 'sokha@example.test',
            phoneNumber: '012345678',
            gender: 'FEMALE',
            active: true,
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
        totalElements: 11,
        totalPages: 2,
        number: 0,
        size: 7,
      },
    });

    expect(result?.content[0]).toMatchObject({
      id: 21,
      name: 'Sokha Chan',
      email: 'sokha@example.test',
      phone: '012345678',
      gender: 'FEMALE',
      active: true,
      createdAt: '2026-01-01T00:00:00Z',
    });
    expect(result).toMatchObject({ totalElements: 11, totalPages: 2, number: 0, size: 7 });
  });

  it('updates students using the backend route and request fields', () => {
    let updatedStudent: Student | undefined;

    service
      .updateStudent(21, {
        username: 'sokha2',
        firstName: 'Sokha',
        lastName: 'Chan',
        email: 'sokha2@example.test',
        phoneNumber: '012345678',
        gender: 'FEMALE',
      })
      .subscribe((student) => {
        updatedStudent = student;
      });

    const request = httpTestingController.expectOne(`${studentsUrl}/update/21`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      username: 'sokha2',
      firstName: 'Sokha',
      lastName: 'Chan',
      email: 'sokha2@example.test',
      phoneNumber: '012345678',
      gender: 'FEMALE',
    });
    request.flush({
      success: true,
      data: {
        id: 21,
        username: 'sokha2',
        firstName: 'Sokha',
        lastName: 'Chan',
        email: 'sokha@example.test',
        phoneNumber: '012345678',
        gender: 'FEMALE',
        active: true,
      },
    });

    expect(updatedStudent).toMatchObject({ id: 21, name: 'Sokha Chan', phone: '012345678' });
  });
});

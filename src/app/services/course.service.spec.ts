import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../environment/environment';
import { CourseService } from './course.service';

describe('CourseService', () => {
  let service: CourseService;
  let httpTestingController: HttpTestingController;
  const coursesUrl = `${environment.apiUrl.replace(/\/+$/, '')}/courses`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CourseService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(CourseService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('updates a course at the supported endpoint with its editable fields', () => {
    const course = {
      categoryId: 3,
      title: 'Updated course',
      description: 'Updated description',
      thumbnailUrl: 'https://example.com/course.png',
      language: 'English',
      skillLevel: 'Beginner',
    };

    service.updateCourse(17, course).subscribe();

    const request = httpTestingController.expectOne(`${coursesUrl}/update/17`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(course);
    request.flush({});
  });
});

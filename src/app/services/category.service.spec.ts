import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../environment/environment';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpTestingController: HttpTestingController;
  const categoriesUrl = `${environment.apiUrl.replace(/\/+$/, '')}/categories`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CategoryService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(CategoryService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('creates categories at the supported endpoint using the API field names', () => {
    service.createCategory({ name: 'Design', description: 'Design courses' }).subscribe();

    const request = httpTestingController.expectOne(`${categoriesUrl}/create`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ name: 'Design', description: 'Design courses' });
    request.flush({});
  });

  it('updates and deletes categories at their supported endpoints', () => {
    service.updateCategory(12, { name: 'Design', description: 'Updated' }).subscribe();
    const updateRequest = httpTestingController.expectOne(`${categoriesUrl}/update/12`);
    expect(updateRequest.request.method).toBe('PUT');
    expect(updateRequest.request.body).toEqual({ name: 'Design', description: 'Updated' });
    updateRequest.flush({});

    service.deleteCategory(12).subscribe();
    const deleteRequest = httpTestingController.expectOne(`${categoriesUrl}/delete/12`);
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush({});
  });
});

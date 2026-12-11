import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Student } from '../../../models/student.model';
import { StudentService } from '../../../services/student.service';
import { Students } from './student';

describe('Students', () => {
  let component: Students;
  let fixture: ComponentFixture<Students>;
  const backendStudents: Student[] = [
    { id: 1, name: 'Serey Chan', email: 'serey@example.test', status: 'APPROVED' },
  ];

  beforeEach(async () => {
    const studentService = {
      getStudents: vi.fn().mockReturnValue(
        of({ content: backendStudents, totalElements: 1, totalPages: 1, number: 0, size: 7 })
      ),
    };

    await TestBed.configureTestingModule({
      imports: [Students],
      providers: [{ provide: StudentService, useValue: studentService }],
    }).compileComponents();

    fixture = TestBed.createComponent(Students);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads and displays students automatically when opened', () => {
    expect(component.viewMode).toBe('list');
    expect(component.students).toEqual(backendStudents);
    expect(fixture.nativeElement.textContent).toContain('Serey Chan');
  });

  it('uses the student name initial when no profile image is available', () => {
    const student = { id: 1, name: 'Serey' } as Student;

    expect(component.hasAvatar(student)).toBe(false);
    expect(component.getAvatarInitial(student.name)).toBe('S');
  });

  it('falls back to the initial when the profile image fails to load', () => {
    const student = { id: 1, name: 'Serey', avatarUrl: '/missing.png' } as Student;

    component.onAvatarError(student);

    expect(component.hasAvatar(student)).toBe(false);
  });

  it('sorts fetched students by name in both directions', () => {
    component.students = [
      { id: 1, name: 'Serey', email: 'serey@example.test', status: 'PENDING' },
      { id: 2, name: 'Dara', email: 'dara@example.test', status: 'APPROVED' },
      { id: 3, name: 'Bopha', email: 'bopha@example.test', status: 'PENDING' },
    ];

    component.sortOption = 'name-asc';
    expect(component.sortedStudents.map((student) => student.name)).toEqual([
      'Bopha',
      'Dara',
      'Serey',
    ]);

    component.sortOption = 'name-desc';
    expect(component.sortedStudents.map((student) => student.name)).toEqual([
      'Serey',
      'Dara',
      'Bopha',
    ]);
  });
});

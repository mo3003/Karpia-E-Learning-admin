import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Student } from '../../../models/student.model';
import { Students } from './student';

describe('Students', () => {
  let component: Students;
  let fixture: ComponentFixture<Students>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Students],
    }).compileComponents();

    fixture = TestBed.createComponent(Students);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
});

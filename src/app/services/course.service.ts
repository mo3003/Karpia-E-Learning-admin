import { Injectable, signal } from '@angular/core';
import { Course } from '../models/course.model';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly _courses = signal<Course[]>([
    {
      id: 1,
      title: 'Introduction to Cybersecurity',
      category: 'Cybersecurity',
      unitsCount: 10,
      publishDate: '27 Jul 2024',
      thumbnail: 'assets/images/courses/intro-cyber.png',
    },
    {
      id: 2,
      title: 'Network Security',
      category: 'Cybersecurity',
      unitsCount: 10,
      publishDate: '27 Jul 2024',
      thumbnail: 'assets/images/courses/network-sec.png',
    },
    {
      id: 3,
      title: 'Cybersecurity Risk Management',
      category: 'Cybersecurity',
      unitsCount: 10,
      publishDate: '27 Jul 2024',
      thumbnail: 'assets/images/courses/risk-mgmt.png',
    },
    {
      id: 4,
      title: 'Ethical Hacking and Penetration Testing',
      category: 'Cybersecurity',
      unitsCount: 10,
      publishDate: '27 Jul 2024',
      thumbnail: 'assets/images/courses/ethical-hacking.png',
    },
    {
      id: 5,
      title: 'Cloud Security',
      category: 'Cybersecurity',
      unitsCount: 10,
      publishDate: '27 Jul 2024',
      thumbnail: 'assets/images/courses/cloud-sec.png',
    },
  ]);

  readonly courses = this._courses.asReadonly();

  addCourse(course: Omit<Course, 'id'>): void {
    this._courses.update((courses) => [
      ...courses,
      { ...course, id: Math.max(0, ...courses.map((item) => item.id)) + 1 },
    ]);
  }

  deleteCourse(id: number): void {
    this._courses.update((list) => list.filter((c) => c.id !== id));
  }

  getById(id: number): Course | undefined {
    return this._courses().find((c) => c.id === id);
  }
}

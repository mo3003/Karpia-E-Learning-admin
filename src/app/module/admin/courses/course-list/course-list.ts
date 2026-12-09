// courses/course-list/course-list.component.ts
import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../../services/course.service'; 
import { Course } from '../../../../models/course.model'; 

type SortField = 'title' | 'category' | 'unitsCount' | 'publishDate';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './course-list.html',
})
export class CourseList {
  private courseService = inject(CourseService);
  private router = inject(Router);

  viewMode = signal<'list' | 'grid'>('list');
  sortField = signal<SortField>('title');
  sortDirection = signal<'asc' | 'desc'>('asc');
  currentPage = signal(3);
  pages = [1, 2, 3, 4, 5];

  sortedCourses = computed(() => {
    const field = this.sortField();
    const dir = this.sortDirection() === 'asc' ? 1 : -1;

    return [...this.courseService.courses()].sort((a, b) => {
      const valA = a[field];
      const valB = b[field];
      if (typeof valA === 'number' && typeof valB === 'number') {
        return (valA - valB) * dir;
      }
      return String(valA).localeCompare(String(valB)) * dir;
    });
  });

  toggleColumnSort(field: SortField): void {
    if (this.sortField() === field) {
      this.sortDirection.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }

  onDropdownSort(value: string): void {
    this.sortField.set('title');
    this.sortDirection.set(value === 'desc' ? 'desc' : 'asc');
  }

  editCourse(course: Course): void {
    this.router.navigate(['/courses/edit', course.id]);
  }

  deleteCourse(course: Course): void {
    if (confirm(`Delete "${course.title}"?`)) {
      this.courseService.deleteCourse(course.id);
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.pages.length) {
      this.currentPage.set(page);
    }
  }
}
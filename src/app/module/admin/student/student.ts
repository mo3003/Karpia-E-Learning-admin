import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize, timeout } from 'rxjs';
import { Student, StudentPayload } from '../../../models/student.model'; 
import { StudentService } from '../../../services/student.service';
import { environment } from '../../../environment/environment';

type SortOption = 'name-asc' | 'name-desc' | 'status';

@Component({
  selector: 'app-students',
  imports: [FormsModule],
  templateUrl: './student.html',
  styleUrl: './student.css',
})
export class Students implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly destroyRef = inject(DestroyRef);

  students: Student[] = [];
  private readonly failedAvatarIds = new Set<number>();
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  formErrorMessage = '';

  // View mode: 'list' | 'form' | 'view'
  viewMode: 'list' | 'form' | 'view' = 'list';
  editingStudentId: number | null = null;
  selectedStudent: Student | null = null;

  // Sorting & pagination
  sortOption: SortOption = 'name-asc';
  currentPage = 0;
  pageSize = 7;
  totalPages = 1;
  totalElements = 0;

  // Form model (no static placeholder data)
  formModel: StudentPayload = this.createEmptyForm();

  ngOnInit(): void {
    this.loadStudents();
  }

  openCreateForm(): void {
    this.editingStudentId = null;
    this.formErrorMessage = '';
    this.formModel = this.createEmptyForm();
    this.viewMode = 'form';
  }

  openEditForm(student: Student): void {
    this.editingStudentId = student.id;
    this.formErrorMessage = '';
    this.formModel = {
      name: student.name ?? '',
      gender: student.gender ?? '',
      email: student.email ?? '',
      phone: student.phone ?? '',
      position: student.position ?? '',
      company: student.company ?? '',
      status: student.status ?? 'PENDING',
    };
    this.viewMode = 'form';
  }

  openStudentDetails(student: Student): void {
    this.selectedStudent = student;
    this.viewMode = 'view';
  }

  cancelForm(): void {
    this.formErrorMessage = '';
    this.editingStudentId = null;
    this.selectedStudent = null;
    this.viewMode = 'list';
  }

  onSortChange(option: SortOption): void {
    this.sortOption = option;
    this.currentPage = 0;
    this.loadStudents();
  }

  get sortedStudents(): Student[] {
    const collator = new Intl.Collator(undefined, { sensitivity: 'base' });

    return [...this.students].sort((a, b) => {
      const comparison =
        this.sortOption === 'status'
          ? collator.compare(String(a.status), String(b.status)) ||
            collator.compare(a.name, b.name)
          : collator.compare(a.name, b.name);

      return this.sortOption === 'name-desc' ? -comparison : comparison;
    });
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages || page === this.currentPage) {
      return;
    }
    this.currentPage = page;
    this.loadStudents();
  }

  isApproved(student: Student): boolean {
    return String(student.status).toUpperCase() === 'APPROVED';
  }

  approveStudent(student: Student): void {
    if (this.isApproved(student)) return;

    this.studentService
      .approveStudent(student.id)
      .pipe(timeout({ first: 10000 }), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          student.status = updated?.status ?? 'APPROVED';
        },
        error: () => {
          this.errorMessage = 'Unable to approve student.';
        },
      });
  }

  saveStudent(): void {
    if (!this.formModel.name.trim() || !this.formModel.email.trim()) {
      this.formErrorMessage = 'Name and Email are required.';
      return;
    }

    this.isSaving = true;
    this.formErrorMessage = '';

    const request$ =
      this.editingStudentId !== null
        ? this.studentService.updateStudent(this.editingStudentId, this.formModel)
        : this.studentService.createStudent({
            ...this.formModel,
            status: 'PENDING',
          });

    request$
      .pipe(
        timeout({ first: 10000 }),
        finalize(() => {
          this.isSaving = false;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.viewMode = 'list';
          this.editingStudentId = null;
          this.loadStudents();
        },
        error: (err: { status?: number }) => {
          this.formErrorMessage =
            err.status === 403
              ? 'You do not have permission to save student records.'
              : 'Failed to save student. Please check your input and try again.';
        },
      });
  }

  deleteStudent(student: Student): void {
    this.studentService
      .deleteStudent(student.id)
      .pipe(timeout({ first: 10000 }), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loadStudents();
        },
        error: () => {
          this.errorMessage = 'Unable to delete student.';
        },
      });
  }

  getAvatarUrl(student: Student): string {
    const raw = student.avatarUrl;
    if (!raw) return '';
    if (/^(https?:|data:|blob:)/i.test(raw)) return raw;

    const backendOrigin = environment.apiUrl.replace(/\/api(\/v1)?\/?$/, '');
    return `${backendOrigin}/${raw.replace(/^\/+/, '')}`;
  }

  hasAvatar(student: Student): boolean {
    return Boolean(student.avatarUrl?.trim()) && !this.failedAvatarIds.has(student.id);
  }

  getAvatarInitial(name: string): string {
    return Array.from(name.trim())[0]?.toLocaleUpperCase() ?? '?';
  }

  onAvatarError(student: Student): void {
    this.failedAvatarIds.add(student.id);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  private loadStudents(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.studentService
      .getStudents(this.currentPage, this.pageSize)
      .pipe(
        timeout({ first: 10000 }),
        finalize(() => {
          this.isLoading = false;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (pageData) => {
          this.students = pageData.content ?? [];
          this.failedAvatarIds.clear();
          this.totalPages = Math.max(1, pageData.totalPages ?? 1);
          this.totalElements = pageData.totalElements ?? this.students.length;
        },
        error: (err: { status?: number }) => {
          this.students = [];
          this.errorMessage =
            err.status === 403
              ? 'Access denied (403) when loading students. Check authentication or backend security rules.'
              : 'Unable to load students.';
        },
      });
  }

  private createEmptyForm(): StudentPayload {
    return {
      name: '',
      gender: '',
      email: '',
      phone: '',
      position: '',
      company: '',
      status: 'PENDING',
    };
  }
}

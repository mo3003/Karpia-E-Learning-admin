import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable, finalize, forkJoin, map, of, switchMap, throwError, timeout } from 'rxjs';
import { Student, StudentCreatePayload, StudentUpdatePayload } from '../../../models/student.model';
import { StudentService } from '../../../services/student.service';
import { environment } from '../../../environment/environment';

type SortOption = 'name-asc' | 'name-desc' | 'active';

@Component({
  selector: 'app-students',
  imports: [FormsModule],
  templateUrl: './student.html',
  styleUrl: './student.css',
})
export class Students implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);

  students: Student[] = [];
  private readonly failedAvatarIds = new Set<number>();
  isLoading = false;
  isSaving = false;
  showValidationErrors = false;
  showCreatePassword = false;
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
  formModel: StudentUpdatePayload = this.createEmptyForm();
  createModel: StudentCreatePayload = this.createEmptyCreateForm();

  ngOnInit(): void {
    this.loadStudents();
  }

  openCreateForm(): void {
    this.editingStudentId = null;
    this.formErrorMessage = '';
    this.showCreatePassword = false;
    this.formModel = this.createEmptyForm();
    this.createModel = this.createEmptyCreateForm();
    this.viewMode = 'form';
  }

  openEditForm(student: Student): void {
    this.editingStudentId = student.id;
    this.formErrorMessage = '';
    const nameParts = student.name.trim().split(/\s+/);
    this.formModel = {
      username: student.username ?? '',
      firstName: student.firstName ?? nameParts[0] ?? '',
      lastName: student.lastName ?? nameParts.slice(1).join(' '),
      email: student.email ?? '',
      phoneNumber: student.phone ?? '',
      gender: student.gender ?? '',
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
  }

  get sortedStudents(): Student[] {
    const collator = new Intl.Collator(undefined, { sensitivity: 'base' });

    return [...this.students].sort((a, b) => {
      const comparison =
        this.sortOption === 'active'
          ? Number(a.active) - Number(b.active) ||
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

  isActive(student: Student): boolean {
    return student.active;
  }

  get createEmailInvalid(): boolean {
    return !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(this.createModel.email.trim());
  }

  get createPasswordTooShort(): boolean {
    return this.createModel.password.length < 8;
  }

  approveStudent(student: Student): void {
    if (this.isActive(student)) return;

    this.studentService
      .approveStudent(student.id)
      .pipe(timeout({ first: 10000 }), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          student.active = updated?.active ?? true;
        },
        error: () => {
          this.errorMessage = 'Unable to approve student.';
        },
      });
  }

  saveStudent(): void {
    this.showValidationErrors = true;
    const isCreating = this.editingStudentId === null;
    const email = isCreating ? this.createModel.email : this.formModel.email;
    const invalidEmail = !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email.trim());
    if (isCreating) {
      if (
        !this.createModel.username.trim() ||
        invalidEmail ||
        this.createModel.password.length < 8 ||
        !this.createModel.firstName.trim() ||
        !this.createModel.lastName.trim() ||
        !this.createModel.phoneNumber.trim() ||
        !this.createModel.gender
      ) {
        const errors: string[] = [];
        if (invalidEmail) errors.push('Enter a complete, valid email address.');
        if (this.createModel.password.length < 8) errors.push('Password must be at least 8 characters.');
        if (
          !this.createModel.username.trim() ||
          !this.createModel.firstName.trim() ||
          !this.createModel.lastName.trim() ||
          !this.createModel.phoneNumber.trim() ||
          !this.createModel.gender
        ) errors.push('Complete all required fields.');
        this.formErrorMessage = errors.join(' ');
        return;
      }
    } else if (
      !this.formModel.username.trim() ||
      !this.formModel.firstName.trim() ||
      !this.formModel.lastName.trim() ||
      invalidEmail ||
      !this.formModel.gender
    ) {
      this.formErrorMessage = 'Complete username, name, email, and gender fields.';
      return;
    }

    this.isSaving = true;
    this.formErrorMessage = '';
    this.showValidationErrors = false;

    const request$ =
      this.editingStudentId !== null
        ? this.studentService.updateStudent(this.editingStudentId, this.formModel)
        : this.checkForDuplicateStudent({
            ...this.createModel,
            username: this.createModel.username.trim(),
            email: this.createModel.email.trim(),
            firstName: this.createModel.firstName.trim(),
            lastName: this.createModel.lastName.trim(),
            phoneNumber: this.createModel.phoneNumber.trim(),
            gender: this.createModel.gender.toUpperCase(),
          });

    request$
      .pipe(
        timeout({ first: 10000 }),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isSaving = false;
          this.changeDetector.markForCheck();
        })
      )
      .subscribe({
        next: () => {
          this.cancelForm();
          this.loadStudents();
          this.changeDetector.markForCheck();
        },
        error: (err: {
          status?: number;
          name?: string;
          error?: { message?: unknown } | string;
        }) => {
          const apiMessage =
            typeof err.error === 'object' && typeof err.error?.message === 'string'
              ? err.error.message
              : typeof err.error === 'string'
                ? err.error
                : '';
          const isDuplicateUser =
            err.status === 409 ||
            /duplicate key|unique constraint|already exists/i.test(apiMessage);

          this.formErrorMessage = isDuplicateUser
            ? 'This user already exists. Please use a different email or username.'
            : apiMessage || (
            err.status === 403
              ? 'You do not have permission to save student records.'
              : err.name === 'TimeoutError'
                ? 'The student update request timed out. Please try again.'
                : 'Failed to save student. Please check your input and try again.'
            );
          this.changeDetector.markForCheck();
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
          this.changeDetector.markForCheck();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (pageData) => {
          this.students = pageData.content ?? [];
          this.failedAvatarIds.clear();
          this.totalPages = Math.max(1, pageData.totalPages ?? 1);
          this.totalElements = pageData.totalElements ?? this.students.length;
          this.changeDetector.markForCheck();
        },
        error: (err: { status?: number }) => {
          this.students = [];
          this.errorMessage =
            err.status === 403
              ? 'Access denied (403) when loading students. Check authentication or backend security rules.'
              : 'Unable to load students.';
          this.changeDetector.markForCheck();
        },
      });
  }

  private checkForDuplicateStudent(payload: StudentCreatePayload): Observable<Student> {
    const pageSize = 100;

    return this.studentService.getStudents(0, pageSize).pipe(
      switchMap((firstPage) => {
        const remainingPages = Math.max(0, (firstPage.totalPages ?? 1) - 1);
        const pages$ = remainingPages
          ? forkJoin(
              Array.from({ length: remainingPages }, (_, index) =>
                this.studentService.getStudents(index + 1, pageSize)
              )
            ).pipe(map((pages) => [firstPage, ...pages]))
          : of([firstPage]);

        return pages$.pipe(
          switchMap((pages) => {
            const existingStudents = pages.flatMap((page) => page.content ?? []);
            const usernameTaken = existingStudents.some(
              (student) => student.username?.trim().toLocaleLowerCase() === payload.username.toLocaleLowerCase()
            );
            const emailTaken = existingStudents.some(
              (student) => student.email.trim().toLocaleLowerCase() === payload.email.toLocaleLowerCase()
            );

            if (usernameTaken || emailTaken) {
              const duplicateField = usernameTaken ? 'Username' : 'Email';
              const duplicateValue = usernameTaken ? payload.username : payload.email;
              return throwError(() => ({
                status: 409,
                error: { message: `${duplicateField} ${duplicateValue} already exists.` },
              }));
            }

            return this.studentService.createStudent(payload);
          })
        );
      })
    );
  }

  private createEmptyForm(): StudentUpdatePayload {
    return {
      username: '',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      gender: '',
    };
  }

  private createEmptyCreateForm(): StudentCreatePayload {
    return {
      username: '',
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
      gender: '',
    };
  }
}

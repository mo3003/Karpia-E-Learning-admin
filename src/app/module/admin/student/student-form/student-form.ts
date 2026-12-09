import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StudentService } from '../../../../services/student.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './student-form.html',
})
export class StudentForm {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private router = inject(Router);

  genders = ['Male', 'Female', 'Other'];
  saving = signal(false);
  errorMessage = signal('');

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    gender: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    secondaryEmail: ['', [Validators.email]],
    position: ['', [Validators.required]],
    company: ['', [Validators.required]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    const raw = this.form.getRawValue();

    this.studentService.createStudent({
      name: raw.name.trim(),
      gender: raw.gender,
      email: raw.email.trim(),
      secondaryEmail: raw.secondaryEmail.trim(),
      position: raw.position.trim(),
      company: raw.company.trim(),
    }).subscribe({
      next: () => {
        this.saving.set(false);
        void this.router.navigate(['/students']);
      },
      error: () => {
        this.errorMessage.set('Could not save the student. Please try again.');
        this.saving.set(false);
      },
    });
  }
}

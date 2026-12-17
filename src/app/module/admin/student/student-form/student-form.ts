import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StudentCreatePayload } from '../../../../models/student.model';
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

  genders = ['MALE', 'FEMALE', 'OTHER'];
  showPassword = false;
  saving = signal(false);
  errorMessage = signal('');

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(2)]],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    gender: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phoneNumber: ['', Validators.required],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    const raw = this.form.getRawValue();

    const payload: StudentCreatePayload = {
      username: raw.username.trim(),
      email: raw.email.trim(),
      password: raw.password,
      firstName: raw.firstName.trim(),
      lastName: raw.lastName.trim(),
      phoneNumber: raw.phoneNumber.trim(),
      gender: raw.gender,
    };

    this.studentService.createStudent(payload).subscribe({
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

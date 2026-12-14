import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    rememberMe: [false],
  });
  showPassword = false;
  submitting = signal(false);
  errorMessage = signal('');

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set('');
    const { email, password, rememberMe } = this.loginForm.getRawValue();
    this.auth.login(email.trim(), password, rememberMe)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/dashboard');
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.getLoginErrorMessage(error));
        },
      });
  }

  private getLoginErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = this.messageFrom(error.error);
      if (message) return message;
      return 'Login failed. Check your details and try again.';
    }

    if (error instanceof Error && error.name === 'Error' && error.message.trim()) {
      return error.message.trim();
    }

    const message = this.messageFrom(error);
    if (message) return message;

    return 'Login failed. Check your details and try again.';
  }

  private messageFrom(value: unknown): string | null {
    if (typeof value === 'string') {
      const text = value.trim();
      if (!text) return null;
      try {
        const parsed: unknown = JSON.parse(text);
        if (parsed !== value) return this.messageFrom(parsed);
      } catch {
        return text;
      }
      return text;
    }
    if (!value || typeof value !== 'object') return null;

    const response = value as { message?: unknown; errors?: unknown; error?: unknown; data?: unknown };
    const validationErrors = this.validationErrorsFrom(response.errors);
    if (validationErrors) return validationErrors;
    if (typeof response.message === 'string' && response.message.trim()) {
      return response.message.trim();
    }
    return this.messageFrom(response.error) ?? this.messageFrom(response.data);
  }

  private validationErrorsFrom(value: unknown): string | null {
    if (!value || typeof value !== 'object') return null;

    return Object.entries(value as Record<string, unknown>)
      .flatMap(([, detail]) => {
        const messages = Array.isArray(detail) ? detail : [detail];
        return messages
          .filter((message): message is string => typeof message === 'string' && Boolean(message.trim()))
          .map((message) => message.trim());
      })
      .join(' ') || null;
  }
}

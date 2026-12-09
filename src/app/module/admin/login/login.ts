import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  email = '';
  password = '';
  rememberMe = false;
  showPassword = false;
  submitting = signal(false);
  errorMessage = signal('');

  onLogin(): void {
    this.submitting.set(true);
    this.errorMessage.set('');
    this.auth.login(this.email.trim(), this.password, this.rememberMe).subscribe({
      next: (response) => {
        if (response.user?.role?.toUpperCase().replace(/^ROLE_/, '') !== 'ADMIN') {
          this.auth.logout();
          this.errorMessage.set('This account does not have administrator access.');
          this.submitting.set(false);
          return;
        }
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        void this.router.navigateByUrl(returnUrl || '/dashboard');
      },
      error: () => {
        this.errorMessage.set('Login failed. Check your details and try again.');
        this.submitting.set(false);
      },
    });
  }
}

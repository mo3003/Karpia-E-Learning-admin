import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, timeout } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { AuthUser } from '../../../models/auth.model';

@Component({
  selector: 'app-admin-profile',
  imports: [FormsModule],
  templateUrl: './admin-profile.html',
})
export class AdminProfile implements OnInit {
  private readonly auth = inject(AuthService);
  editing = false;
  savedMessage = '';
  isLoading = false;
  isSaving = false;
  private profileFormDirty = false;
  form = { firstName: '', lastName: '', username: '', email: '', phoneNumber: '' };

  ngOnInit(): void {
    this.isLoading = true;
    this.auth.getMyProfile().pipe(timeout({ first: 10000 }), finalize(() => (this.isLoading = false))).subscribe({
      next: (user) => {
        if (this.editing && !this.profileFormDirty) this.fillForm(user);
      },
      error: () => {
        this.savedMessage = 'Could not load the latest profile from the server.';
      },
    });
  }

  get user() {
    return this.auth.currentUser;
  }

  get displayName(): string {
    const user = this.user;
    return user?.name?.trim() || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username || 'Admin';
  }

  get initials(): string {
    return this.displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => Array.from(part)[0]?.toLocaleUpperCase() ?? '')
      .join('') || 'A';
  }

  get role(): string {
    return this.user?.role || this.user?.roles?.[0] || 'Admin';
  }

  startEditing(): void {
    const user = this.user;
    if (!user) return;

    this.fillForm(user);
    this.savedMessage = '';
    this.editing = true;
  }

  markProfileFormDirty(): void {
    this.profileFormDirty = true;
  }

  private fillForm(user: AuthUser): void {
    const nameParts = user.name?.trim().split(/\s+/) ?? [];
    this.form = {
      firstName: user.firstName ?? nameParts[0] ?? '',
      lastName: user.lastName ?? nameParts.slice(1).join(' '),
      username: user.username ?? '',
      email: user.email ?? '',
      phoneNumber: user.phoneNumber ?? '',
    };
    this.profileFormDirty = false;
  }

  cancelEditing(): void {
    this.editing = false;
    this.profileFormDirty = false;
    this.savedMessage = '';
  }

  saveProfile(): void {
    if (this.isSaving) return;
    const email = this.form.email.trim();
    if (!this.form.firstName.trim() || !this.form.lastName.trim() || !this.form.username.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.savedMessage = 'Enter your first name, last name, username, and a valid email address.';
      return;
    }

    const firstName = this.form.firstName.trim();
    const lastName = this.form.lastName.trim();
    const profile = {
      firstName,
      lastName,
      username: this.form.username.trim(),
      email,
      phoneNumber: this.form.phoneNumber.trim(),
    };
    this.isSaving = true;
    this.savedMessage = '';
    this.auth.updateMyProfile(profile).pipe(finalize(() => (this.isSaving = false))).subscribe({
      next: (savedUser) => {
        this.editing = false;
        const matchesSavedValues =
          savedUser.firstName?.trim() === profile.firstName &&
          savedUser.lastName?.trim() === profile.lastName &&
          savedUser.username?.trim() === profile.username &&
          savedUser.email?.trim() === profile.email &&
          (savedUser.phoneNumber ?? '').trim() === profile.phoneNumber;

        if (!matchesSavedValues) {
          this.savedMessage = 'The server did not return the updated profile. Check the update endpoint and try again.';
          return;
        }

        this.savedMessage = 'Profile updated successfully.';
      },
      error: () => {
        this.savedMessage = 'Could not update your profile. Please try again.';
      },
    });
  }
}

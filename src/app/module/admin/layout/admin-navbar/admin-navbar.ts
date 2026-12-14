import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../../../services/auth.service';

@Component({
  imports: [],
  selector: 'app-admin-navbar',
  styleUrl: './admin-navbar.css',
  templateUrl: './admin-navbar.html',
})
export class AdminNavbar {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly pageTitle = signal(this.titleForUrl(this.router.url));

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.pageTitle.set(this.titleForUrl(event.urlAfterRedirects)));
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/admin/login']);
  }

  private titleForUrl(url: string): string {
    const path = url.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, '');
    if (path.startsWith('courses/create')) return 'Create Course';
    if (path.startsWith('courses/edit')) return 'Edit Course';
    if (path === 'courses') return 'Courses';
    if (path.startsWith('students')) return 'Students';
    if (path.startsWith('categories')) return 'Categories';
    if (path === 'profile') return 'Admin Profile';
    if (path === '' || path === 'dashboard') return 'Dashboard';
    return 'Dashboard';
  }
}

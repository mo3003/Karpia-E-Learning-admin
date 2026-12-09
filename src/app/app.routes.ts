import { Routes } from '@angular/router';
import { Dashboard } from './admin/dashboard/dashboard/dashboard';
import { COURSES_ROUTES } from './admin/courses/course.routes';
import { Login } from './modules/admin/login/login';

export const routes: Routes = [
  { path: 'admin/login', component: Login },
  { path: 'admin/dashboard', component: Dashboard },
  { path: 'courses', children: COURSES_ROUTES },
  { path: '', pathMatch: 'full', redirectTo: 'admin/login' },
  { path: '**', redirectTo: 'admin/login' },
];

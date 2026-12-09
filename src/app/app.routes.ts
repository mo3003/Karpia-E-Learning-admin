import { Routes } from '@angular/router';
import { COURSES_ROUTES } from './admin/courses/course.routes';

export const routes: Routes = [
  { path: 'courses', children: COURSES_ROUTES },
  { path: '', pathMatch: 'full', redirectTo: 'courses' },
  { path: '**', redirectTo: 'courses' },
];

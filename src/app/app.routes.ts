import { Routes } from '@angular/router';
import { AdminLayout } from './module/admin/layout/admin-layout/admin-layout';
import { COURSES_ROUTES } from './module/admin/courses/course.routes';
import { Dashboard } from './module/admin/dashboard/dashboard';
import { Login } from './module/admin/login/login';
import { Students } from './module/admin/student/student';
import { CategoryList } from './module/admin/categories/category-list/category-list';
import { adminGuard } from './guards/admin.guard';
import { AdminProfile } from './module/admin/profile/admin-profile';

export const routes: Routes = [
  { path: 'admin/login', component: Login },
  {
    path: '',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: Dashboard },
      { path: 'courses', children: COURSES_ROUTES },
      { path: 'students', component: Students },
      { path: 'categories', component: CategoryList },
      { path: 'profile', component: AdminProfile },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];

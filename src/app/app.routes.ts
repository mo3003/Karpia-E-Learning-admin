import { Routes } from '@angular/router';
import { Dashboard } from './admin/dashboard/dashboard/dashboard';

export const routes: Routes = [
      {
    path: '',
    redirectTo: 'admin/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'admin/dashboard',
    component: Dashboard,
  },

];

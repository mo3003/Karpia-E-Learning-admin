import { Routes } from '@angular/router';
import { CourseList } from './course-list/course-list'; 
import { CourseCreate } from './course-create/course-create';
import { CourseEdit } from './course-edit/course-edit';

export const COURSES_ROUTES: Routes = [
  { path: '', component: CourseList },
  { path: 'create', component: CourseCreate },
  { path: 'edit/:id', component: CourseEdit },
];
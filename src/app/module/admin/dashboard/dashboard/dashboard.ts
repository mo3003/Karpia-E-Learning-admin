import { Component } from '@angular/core';

interface Course{
  id: number;
  title: string;
  category: string;
  students: number;
  color: string;
}

@Component({
  imports: [],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  totalCourses = 12;
  totalStudents = 120;

  courses: Course[] = [
    {
      id: 1,
      title: 'Introduction to Cybersecurity',
      category: 'Cybersecurity',
      students: 45,
      color: 'bg-purple-100',
    },
    {
      id: 2,
      title: 'Network Security',
      category: 'Networking',
      students: 38,
      color: 'bg-blue-100',
    },
    {
      id: 3,
      title: 'Fundamentals of Programming',
      category: 'Programming',
      students: 32,
      color: 'bg-orange-100',
    },
    {
      id: 4,
      title: 'Ethical Hacking',
      category: 'Cybersecurity',
      students: 28,
      color: 'bg-pink-100',
    },
    {
      id: 5,
      title: 'Cloud Computing Essentials',
      category: 'Cloud Computing',
      students: 25,
      color: 'bg-teal-100',
    },
  ];

  studentStatistics = [
    { label: 'Cybersecurity', count: 45, color: '#16A36A' },
    { label: 'Programming', count: 30, color: '#F59E0B' },
    { label: 'Networking', count: 25, color: '#E84B83' },
    { label: 'Cloud Computing', count: 20, color: '#16A6A0' },
  ];
}

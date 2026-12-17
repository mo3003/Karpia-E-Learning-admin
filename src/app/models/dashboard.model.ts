export interface CourseDistribution {
  categoryId: number;
  categoryName: string;
  courseCount: number;
}

export interface MonthlyStudentGrowth {
  month: string;
  studentCount: number;
}

export interface DashboardStatistics {
  totalStudents: number;
  totalCourses: number;
  totalCategories: number;
  courseDistribution: CourseDistribution[];
  monthlyStudentGrowth: MonthlyStudentGrowth[];
}

export interface DashboardCourse {
  id: number;
  title: string;
  description?: string;
  category: string;
  thumbnail?: string;
  unitsCount?: number;
}
export interface DashboardStatisticsResponse {
  data: DashboardStatistics;
}

export interface CourseApiItem {
  id?: number;
  courseId?: number;
  title?: string;
  name?: string;
  description?: string;
  category?: string | { name?: string; categoryName?: string };
  categoryName?: string;
  thumbnail?: string;
  thumbnailUrl?: string;
  imageUrl?: string;
  coverImage?: string;
  unitsCount?: number;
  totalUnits?: number;
  chapters?: unknown[];
}

export interface CourseApiResponse {
  data?: CourseApiItem[] | { content?: CourseApiItem[]; courses?: CourseApiItem[] };
  content?: CourseApiItem[];
}

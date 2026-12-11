export interface CourseChapter {
  id: number;
  courseId?: number;
  title: string;
  contentUrl?: string;
  chapterOrder?: number;
  videoFileName?: string;
  uploadProgress?: number; 
}

export interface Course {
  id: number;
  categoryId?: number;
  title: string;
  description?: string;
  language?: string;
  skillLevel?: string;
  category: string;
  unitsCount: number;
  publishDate: string;
  thumbnail: string;
  chapters?: CourseChapter[];
}

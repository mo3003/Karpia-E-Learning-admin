export interface CourseChapter {
  id: number;
  title: string;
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
  price?: number;
  category: string;
  unitsCount: number;
  publishDate: string;
  thumbnail: string;
  chapters?: CourseChapter[];
}

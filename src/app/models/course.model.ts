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
export interface CourseApiItem {
  id?: number;
  courseId?: number;
  title?: string;
  name?: string;
  description?: string;
  language?: string;
  skillLevel?: string;
  categoryId?: number;
  category?: string | { id?: number; name?: string; categoryName?: string };
  categoryName?: string;
  unitsCount?: number;
  totalUnits?: number;
  publishDate?: string;
  publishedAt?: string;
  createdAt?: string;
  thumbnail?: string;
  thumbnailUrl?: string;
  imageUrl?: string;
  coverImage?: string;
  contentUrl?: string;
  chapters?: Course['chapters'];
}

export interface CourseApiResponse {
  data?: CourseApiItem[] | CourseApiItem | { content?: CourseApiItem[]; courses?: CourseApiItem[] };
  content?: CourseApiItem[];
}

export interface CourseWritePayload {
  categoryId: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  language: string;
  skillLevel: string;
}

export interface ChapterWritePayload {
  title: string;
  contentUrl: string;
}

export interface ChapterSavePayload extends ChapterWritePayload {
  id?: number | null;
}

export interface CourseChapterApiItem {
  id: number;
  courseId: number;
  title: string;
  contentUrl: string;
  chapterOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CourseChaptersResponse {
  data?: CourseChapterApiItem[] | { chapters?: CourseChapterApiItem[] };
}
export interface ChapterFormValue {
  id: number | null;
  chapterOrder: number | null;
  title: string;
  contentUrl: string;
}
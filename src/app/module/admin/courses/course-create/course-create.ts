import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../../services/course.service'; 
import { CategoryService } from '../../../../services/category.service';
import { Category } from '../../../../models/category.model';
import { Course } from '../../../../models/course.model';

@Component({
  selector: 'app-course-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './course-create.html',
})
export class CourseCreate implements OnInit {
  private fb = inject(FormBuilder);
  private courseService = inject(CourseService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEditMode = false;
  isSaving = signal(false);
  isLoadingCourse = signal(false);
  submitError = signal('');
  private courseId: number | null = null;
  private existingCourse: Course | null = null;

  languages = ['English', 'Khmer', 'French', 'Spanish'];
  skillLevels = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];
  categories: Category[] = [];

  guides = [
    {
      title: 'How to Upload Your Course Correctly',
      duration: '04:15',
    },
    {
      title: 'The Complete Way to Organize Your Course Content',
      duration: '06:40',
    },
    {
      title: 'How to Get More Impressions on Your Course',
      duration: '05:10',
    },
  ];

  coverPreview = signal<string | null>(null);

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required]],
    language: ['', [Validators.required]],
    skillLevel: ['', [Validators.required]],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
    categoryId: [null as number | null, [Validators.required]],
    chapters: this.fb.array([this.createChapterGroup(), this.createChapterGroup()]),
  });

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        if (this.existingCourse) {
          this.form.controls.categoryId.setValue(this.getCategoryId(this.existingCourse));
        }
      },
      error: () => this.submitError.set('Unable to load categories.'),
    });

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) return;

    this.isEditMode = true;
    this.courseId = id;
    this.isLoadingCourse.set(true);
    const cachedCourse = this.courseService.getById(id);
    if (cachedCourse) {
      this.populateForm(cachedCourse);
      this.isLoadingCourse.set(false);
      return;
    }

    this.courseService.getCourse(id).subscribe({
      next: (course) => {
        this.populateForm(course);
        this.isLoadingCourse.set(false);
      },
      error: () => {
        this.submitError.set('Unable to load this course. Please try again.');
        this.isLoadingCourse.set(false);
      },
    });
  }

  get chapters(): FormArray<FormGroup> {
    return this.form.get('chapters') as FormArray<FormGroup>;
  }

  private createChapterGroup(
    uploadProgress: number | null = null,
    fileName = ''
  ): FormGroup {
    return this.fb.group({
      title: ['', Validators.required],
      fileName: [fileName],
      uploadProgress: [uploadProgress],
    });
  }

  private populateForm(course: Course): void {
    this.existingCourse = course;
    this.form.patchValue({
      title: course.title,
      description: course.description ?? '',
      language: course.language ?? '',
      skillLevel: course.skillLevel ?? '',
      price: course.price ?? null,
      categoryId: this.getCategoryId(course),
    });
    this.coverPreview.set(course.thumbnail || null);
    this.chapters.clear();
    const courseChapters = course.chapters?.length ? course.chapters : [{ id: 1, title: '' }];
    for (const chapter of courseChapters) {
      const group = this.createChapterGroup(null, chapter.videoFileName ?? '');
      group.patchValue({ title: chapter.title });
      this.chapters.push(group);
    }
  }

  private getCategoryId(course: Course): number | null {
    return course.categoryId ?? this.categories.find((category) => category.name === course.category)?.id ?? null;
  }

  addChapter(): void {
    this.chapters.push(this.createChapterGroup(null, ''));
  }

  removeChapter(index: number): void {
    if (this.chapters.length > 1) {
      this.chapters.removeAt(index);
    }
  }

  onCoverSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.coverPreview.set(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  onChapterVideoSelected(index: number, event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const chapter = this.chapters.at(index);
    chapter.patchValue({ fileName: file.name, uploadProgress: 15 });

    // Simulated upload progress
    const timer = setInterval(() => {
      const current = chapter.get('uploadProgress')?.value ?? 0;
      if (current >= 100) {
        clearInterval(timer);
      } else {
        chapter.patchValue({ uploadProgress: Math.min(100, current + 20) });
      }
    }, 300);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const coursePayload = {
      categoryId: Number(raw.categoryId),
      title: raw.title ?? '',
      description: raw.description ?? '',
      language: raw.language ?? '',
      skillLevel: raw.skillLevel ?? '',
      thumbnailUrl:
        this.coverPreview() ??
        this.existingCourse?.thumbnail ??
        'https://placehold.co/80x64/3B2366/ffffff?text=Course',
    };

    this.isSaving.set(true);
    this.submitError.set('');
    const request = this.isEditMode && this.courseId !== null
      ? this.courseService.updateCourse(this.courseId, coursePayload)
      : this.courseService.createCourse(coursePayload);
    request.subscribe({
      next: () => void this.router.navigate(['/courses']),
      error: () => {
        this.submitError.set(`Unable to ${this.isEditMode ? 'edit' : 'upload'} course. Please try again.`);
        this.isSaving.set(false);
      },
    });
  }
}

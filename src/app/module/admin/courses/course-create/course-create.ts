import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CourseService } from '../../../../services/course.service'; 
import { CategoryService } from '../../../../services/category.service';
import { Category } from '../../../../models/category.model';
import { Course } from '../../../../models/course.model';
import { forkJoin, of, switchMap, throwError } from 'rxjs';
import { ChapterFormValue } from '../../../../models/course.model';


function httpUrlValidator(control: AbstractControl): ValidationErrors | null {
  const value = typeof control.value === 'string' ? control.value.trim() : '';
  if (!value) return null;

  try {
    const url = new URL(value);
    const isHttp = url.protocol === 'http:' || url.protocol === 'https:';
    const hasCompleteHost = url.hostname.includes('.') && url.hostname.split('.').every(Boolean);
    return isHttp && hasCompleteHost ? null : { url: true };
  } catch {
    return { url: true };
  }
}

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
  private sanitizer = inject(DomSanitizer);

  isEditMode = false;
  isViewMode = false;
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

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', Validators.required],
    thumbnailUrl: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/i)]],
    language: ['', Validators.required],
    skillLevel: ['', Validators.required],
    categoryId: [null as number | null, Validators.required],
    chapters: this.fb.array([]),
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

    this.isViewMode = this.route.snapshot.routeConfig?.path === 'view/:id';
    this.isEditMode = !this.isViewMode;
    this.courseId = id;
    this.isLoadingCourse.set(true);
    forkJoin({
      course: this.courseService.getCourse(id),
      chapters: this.courseService.getChaptersByCourseId(id),
    }).subscribe({
      next: ({ course, chapters }) => {
        course.chapters = chapters ?? [];
        this.populateForm(course);
        if (this.isViewMode) this.form.disable();
        this.isLoadingCourse.set(false);
      },
      error: () => {
        this.submitError.set('Unable to load this course and its chapters. Please try again.');
        this.isLoadingCourse.set(false);
      },
    });
  }

  get chapters(): FormArray<FormGroup> {
    return this.form.get('chapters') as FormArray<FormGroup>;
  }

  private createChapterGroup(contentUrl = ''): FormGroup {
    return this.fb.group({
      id: [null as number | null],
      chapterOrder: [null as number | null],
      title: ['', Validators.required],
      contentUrl: [contentUrl, [Validators.required, httpUrlValidator]],
    });
  }

  private populateForm(course: Course): void {
    this.existingCourse = course;
    this.form.patchValue({
      title: course.title,
      description: course.description ?? '',
      thumbnailUrl: course.thumbnail ?? '',
      language: course.language ?? '',
      skillLevel: course.skillLevel ?? '',
      categoryId: this.getCategoryId(course),
    });
    this.chapters.clear();
    const courseChapters = course.chapters ?? [];
    for (const chapter of courseChapters) {
      const group = this.createChapterGroup(chapter.contentUrl ?? '');
      group.patchValue({
        id: chapter.id,
        chapterOrder: chapter.chapterOrder ?? null,
        title: chapter.title,
      });
      this.chapters.push(group);
    }
  }

  private getCategoryId(course: Course): number | null {
    return course.categoryId ?? this.categories.find((category) => category.name === course.category)?.id ?? null;
  }

  addChapter(): void {
    this.chapters.push(this.createChapterGroup());
  }

  removeChapter(index: number): void {
    if (this.chapters.length > 1) {
      this.chapters.removeAt(index);
    }
  }

  youtubeEmbedUrl(contentUrl: string | null | undefined): SafeResourceUrl | null {
    if (!contentUrl) return null;

    try {
      const url = new URL(contentUrl);
      const host = url.hostname.toLowerCase();
      let videoId: string | null = null;

      if (host === 'youtu.be') {
        videoId = url.pathname.split('/').filter(Boolean)[0] ?? null;
      } else if (
        host === 'youtube.com' ||
        host.endsWith('.youtube.com') ||
        host === 'youtube-nocookie.com' ||
        host.endsWith('.youtube-nocookie.com')
      ) {
        videoId = url.searchParams.get('v');
        if (!videoId) {
          videoId = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null;
        }
      }

      if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
      return this.sanitizer.bypassSecurityTrustResourceUrl(
        `https://www.youtube.com/embed/${videoId}?playsinline=1&autoplay=0`
      );
    } catch {
      return null;
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.submitError.set('Complete all required course fields and any chapter fields you added.');
      return;
    }

    const raw = this.form.getRawValue();
    const coursePayload = {
      categoryId: Number(raw.categoryId),
      title: raw.title ?? '',
      description: raw.description ?? '',
      thumbnailUrl: raw.thumbnailUrl ?? '',
      language: raw.language ?? '',
      skillLevel: raw.skillLevel ?? '',
    };

    this.isSaving.set(true);
    this.submitError.set('');
    const chapters = (raw.chapters as ChapterFormValue[]).map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      contentUrl: chapter.contentUrl,
    }));
    const request = this.isEditMode && this.courseId !== null
      ? this.courseService.updateCourse(this.courseId, coursePayload).pipe(
          switchMap(() => this.courseService.saveChapters(this.courseId!, chapters))
        )
      : this.courseService.createCourse(coursePayload).pipe(
          switchMap((response) => {
            if (chapters.length === 0) return of([]);
            const courseId = this.getCreatedCourseId(response);
            if (courseId === null) {
              return throwError(() => new Error('Course creation response did not include an ID.'));
            }
            return this.courseService.saveChapters(courseId, chapters);
          })
        );
    request.subscribe({
      next: () => void this.router.navigate(['/courses']),
      error: () => {
        this.submitError.set(`Unable to ${this.isEditMode ? 'edit' : 'upload'} course. Please try again.`);
        this.isSaving.set(false);
      },
    });
  }

  private getCreatedCourseId(response: unknown): number | null {
    if (!response || typeof response !== 'object') return null;

    const envelope = response as { id?: unknown; courseId?: unknown; data?: unknown };
    const value = envelope.data && typeof envelope.data === 'object'
      ? envelope.data as { id?: unknown; courseId?: unknown }
      : envelope;
    const id = Number(value.id ?? value.courseId);
    return Number.isInteger(id) && id > 0 ? id : null;
  }
}

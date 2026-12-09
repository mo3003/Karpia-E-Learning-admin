import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../../services/course.service'; 

@Component({
  selector: 'app-course-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './course-create.html',
})
export class CourseCreate {
  private fb = inject(FormBuilder);
  private courseService = inject(CourseService);
  private router = inject(Router);

  languages = ['English', 'Khmer', 'French', 'Spanish'];
  skillLevels = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];
  categories = [
    'Cybersecurity',
    'Cloud Security',
    'Network Security',
    'Ethical Hacking',
    'Risk Management',
  ];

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
    category: ['', [Validators.required]],
    chapters: this.fb.array([
      this.createChapterGroup(85, 'chapter-1-intro.mp4'),
      this.createChapterGroup(null, ''),
    ]),
  });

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
    const today = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    this.courseService.addCourse({
      title: raw.title ?? 'Untitled Course',
      description: raw.description ?? '',
      language: raw.language ?? 'English',
      skillLevel: raw.skillLevel ?? 'Beginner',
      price: Number(raw.price ?? 0),
      category: raw.category ?? 'Cybersecurity',
      unitsCount: this.chapters.length,
      publishDate: today,
      thumbnail:
        this.coverPreview() ??
        'https://placehold.co/80x64/3B2366/ffffff?text=Course',
      chapters: raw.chapters.map((ch, idx) => ({
        id: idx + 1,
        title: ch['title'] || `Chapter ${idx + 1}`,
        videoFileName: ch['fileName'] || undefined,
        uploadProgress: ch['uploadProgress'] ?? undefined,
      })),
    });

    this.router.navigate(['/courses']);
  }
}
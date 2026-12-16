import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../../../services/category.service';
import { Category } from '../../../../models/category.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './category-list.html',
  styleUrl: './category-list.css',
})
export class CategoryList implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly categoryService = inject(CategoryService);

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
  });
  categories: Category[] = [];
  editingCategoryId: number | null = null;
  isLoading = signal(true);
  isSaving = signal(false);
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading.set(true);
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load categories.');
        this.isLoading.set(false);
      },
    });
  }

  editCategory(category: Category): void {
    this.editingCategoryId = category.id;
    this.form.setValue({
      name: category.name ?? '',
      description: category.description ?? '',
    });
    this.errorMessage.set('');
  }

  cancelEdit(): void {
    this.editingCategoryId = null;
    this.form.reset({ name: '', description: '' });
    this.errorMessage.set('');
  }

 saveCategory(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  this.isSaving.set(true);
  this.errorMessage.set('');

  const raw = this.form.getRawValue();
  const payload: Omit<Category, 'id'> = {
    name: raw.name.trim(),
    ...(raw.description.trim() ? { description: raw.description.trim() } : {}),
  };
    const request = this.editingCategoryId === null
      ? this.categoryService.createCategory(payload)
      : this.categoryService.updateCategory(this.editingCategoryId, payload);

    request.subscribe({
      next: () => {
        this.cancelEdit();
        this.isSaving.set(false);
        this.loadCategories();
      },
      error: (err) => {
        const responseBody = err?.error;
        const validationErrors = responseBody?.errors;
        const validationMessage =
          typeof validationErrors === 'string'
            ? validationErrors
            : validationErrors && typeof validationErrors === 'object'
              ? Object.values(validationErrors).filter((message) => typeof message === 'string').join(' ')
              : '';
        const serverMessage =
          (typeof responseBody === 'string' ? responseBody : '') ||
          validationMessage ||
          responseBody?.message ||
          responseBody?.detail ||
          err?.message;

        this.errorMessage.set(
          serverMessage
            ? String(serverMessage)
            : `Unable to save category (${err.status ?? 'error'}).`
        );
        this.isSaving.set(false);
      },
    });
  }

  deleteCategory(category: Category): void {
    if (!confirm(`Delete category "${category.name}"?`)) return;

    this.categoryService.deleteCategory(category.id).subscribe({
      next: () => this.loadCategories(),
      error: () => this.errorMessage.set('Unable to delete category. It may be used by existing courses.'),
    });
  }
}

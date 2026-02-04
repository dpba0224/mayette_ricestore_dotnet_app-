import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Category, CategoryResponse, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private apiUrl = environment.apiUrl;

  // State signals
  private _categories = signal<Category[]>([]);
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);

  // Public readonly signals
  readonly categories = this._categories.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();

  constructor(private http: HttpClient) {}

  fetchCategories(): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    this.http.get<CategoryResponse>(`${this.apiUrl}/public/categories`).subscribe({
      next: (response) => {
        this._categories.set(response.content);
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(
          error?.error?.message || 'Failed to fetch categories'
        );
      }
    });
  }

  createCategory(categoryName: string): Promise<Category> {
    return new Promise((resolve, reject) => {
      this._isLoading.set(true);
      this._errorMessage.set(null);

      const payload = { categoryId: 0, categoryName };

      this.http.post<ApiResponse<Category>>(`${this.apiUrl}/admin/categories`, payload).subscribe({
        next: (response) => {
          this._isLoading.set(false);
          if (response.success && response.data) {
            // Add the new category to the list
            this._categories.update(cats => [...cats, response.data]);
            resolve(response.data);
          } else {
            const error = response.message || 'Failed to create category';
            this._errorMessage.set(error);
            reject(new Error(error));
          }
        },
        error: (error) => {
          this._isLoading.set(false);
          const message = error?.error?.message || 'Failed to create category';
          this._errorMessage.set(message);
          reject(new Error(message));
        }
      });
    });
  }

  updateCategory(categoryId: number, categoryName: string): Promise<Category> {
    return new Promise((resolve, reject) => {
      this._isLoading.set(true);
      this._errorMessage.set(null);

      const payload = { categoryId, categoryName };

      this.http.put<ApiResponse<Category>>(`${this.apiUrl}/admin/categories/${categoryId}`, payload).subscribe({
        next: (response) => {
          this._isLoading.set(false);
          if (response.success && response.data) {
            // Update the category in the list
            this._categories.update(cats =>
              cats.map(cat => cat.categoryId === categoryId ? response.data : cat)
            );
            resolve(response.data);
          } else {
            const error = response.message || 'Failed to update category';
            this._errorMessage.set(error);
            reject(new Error(error));
          }
        },
        error: (error) => {
          this._isLoading.set(false);
          const message = error?.error?.message || 'Failed to update category';
          this._errorMessage.set(message);
          reject(new Error(message));
        }
      });
    });
  }

  deleteCategory(categoryId: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this._isLoading.set(true);
      this._errorMessage.set(null);

      this.http.delete<ApiResponse<void>>(`${this.apiUrl}/admin/categories/${categoryId}`).subscribe({
        next: (response) => {
          this._isLoading.set(false);
          if (response.success) {
            // Remove the category from the list
            this._categories.update(cats => cats.filter(cat => cat.categoryId !== categoryId));
            resolve();
          } else {
            const error = response.message || 'Failed to delete category';
            this._errorMessage.set(error);
            reject(new Error(error));
          }
        },
        error: (error) => {
          this._isLoading.set(false);
          const message = error?.error?.message || 'Failed to delete category';
          this._errorMessage.set(message);
          reject(new Error(message));
        }
      });
    });
  }

  clearError(): void {
    this._errorMessage.set(null);
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService, ToastService } from '../../../services';
import { Category } from '../../../models';
import { DeleteModal } from '../../shared/delete-modal/delete-modal';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, DeleteModal],
  templateUrl: './admin-categories.html',
  styleUrl: './admin-categories.css',
})
export class AdminCategories implements OnInit {
  showAddForm = signal(false);
  newCategoryName = signal('');
  showDeleteModal = signal(false);
  categoryToDelete = signal<Category | null>(null);

  constructor(
    public categoryService: CategoryService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.categoryService.fetchCategories();
  }

  toggleAddForm(): void {
    this.showAddForm.update(show => !show);
    if (!this.showAddForm()) {
      this.newCategoryName.set('');
    }
  }

  async addCategory(): Promise<void> {
    const name = this.newCategoryName().trim();
    if (!name) {
      this.toastService.warning('Please enter a category name');
      return;
    }
    try {
      await this.categoryService.createCategory(name);
      this.toastService.success(`Category "${name}" added successfully`);
      this.newCategoryName.set('');
      this.showAddForm.set(false);
    } catch (error: any) {
      this.toastService.error(error.message || 'Failed to add category');
    }
  }

  openDeleteModal(category: Category): void {
    this.categoryToDelete.set(category);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.categoryToDelete.set(null);
  }

  async confirmDelete(): Promise<void> {
    const category = this.categoryToDelete();
    if (category) {
      try {
        await this.categoryService.deleteCategory(category.categoryId);
        this.toastService.success(`Category "${category.categoryName}" deleted`);
        this.closeDeleteModal();
      } catch (error: any) {
        this.toastService.error(error.message || 'Failed to delete category');
        this.closeDeleteModal();
      }
    }
  }
}

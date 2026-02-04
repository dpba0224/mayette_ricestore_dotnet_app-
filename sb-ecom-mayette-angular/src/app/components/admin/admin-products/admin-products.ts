import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService, ToastService, FeaturedProductService } from '../../../services';
import { Product } from '../../../models';
import { Paginations } from '../../shared/paginations/paginations';
import { DeleteModal } from '../../shared/delete-modal/delete-modal';
import { ProductEditModal } from '../product-edit-modal/product-edit-modal';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, Paginations, DeleteModal, ProductEditModal],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css',
})
export class AdminProducts implements OnInit {
  searchKeyword = signal('');
  showDeleteModal = signal(false);
  productToDelete = signal<Product | null>(null);

  // Edit modal state
  showEditModal = signal(false);
  productToEdit = signal<Product | null>(null);

  constructor(
    public productService: ProductService,
    public featuredService: FeaturedProductService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.productService.fetchProducts();
  }

  onSearch(): void {
    const keyword = this.searchKeyword();
    const queryString = keyword ? `keyword=${encodeURIComponent(keyword)}` : '';
    this.productService.fetchProducts(queryString);
  }

  onPageChange(page: number): void {
    const keyword = this.searchKeyword();
    let queryString = `pageNumber=${page}`;
    if (keyword) {
      queryString += `&keyword=${encodeURIComponent(keyword)}`;
    }
    this.productService.fetchProducts(queryString);
  }

  openDeleteModal(product: Product): void {
    this.productToDelete.set(product);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.productToDelete.set(null);
  }

  async confirmDelete(): Promise<void> {
    const product = this.productToDelete();
    if (product) {
      const deleted = await this.productService.deleteProduct(product.productId);
      if (deleted) {
        this.toastService.success(`Product "${product.productName}" deleted`);
      } else {
        this.toastService.error(
          this.productService.errorMessage() || 'Failed to delete product'
        );
      }
      this.closeDeleteModal();
    }
  }

  // Edit Modal Methods
  openEditModal(product: Product): void {
    this.productToEdit.set(product);
    this.showEditModal.set(true);
  }

  closeEditModal(): void {
    this.showEditModal.set(false);
    this.productToEdit.set(null);
  }

  onProductUpdated(updatedProduct: Product): void {
    // The product service already updates the local state,
    // but we close the modal here
    this.closeEditModal();
  }

  goToAddProduct(): void {
    this.router.navigate(['/admin/products/add']);
  }

  // Featured Product Methods
  toggleFeaturedProduct(product: Product): void {
    const result = this.featuredService.toggleFeaturedProduct(product);

    if (result.success) {
      this.toastService.success(result.message);
    } else {
      this.toastService.warning(result.message);
    }
  }

  isProductFeatured(productId: number): boolean {
    return this.featuredService.isProductFeatured(productId);
  }
}

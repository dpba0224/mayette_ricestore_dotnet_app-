import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService, ProductCreateRequest } from '../../../services/product.service';
import { CategoryService, ToastService } from '../../../services';
import { Category } from '../../../models';

@Component({
  selector: 'app-admin-product-add',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-product-add.html',
  styleUrl: './admin-product-add.css',
})
export class AdminProductAdd implements OnInit {
  // Form fields
  productName = signal('');
  description = signal('');
  quantity = signal(0);
  price = signal(0);
  discount = signal(0);
  selectedCategoryId = signal<number | null>(null);

  // Image upload
  selectedImage = signal<File | null>(null);
  imagePreview = signal<string | null>(null);
  isSubmitting = signal(false);

  // Computed discounted price preview
  get discountedPricePreview(): number {
    const p = this.price();
    const d = this.discount();
    return p - (d * 0.01 * p);
  }

  constructor(
    public productService: ProductService,
    public categoryService: CategoryService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Fetch categories for the dropdown
    this.categoryService.fetchCategories();
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.toastService.warning('Please select an image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.toastService.warning('Image size must be less than 5MB');
        return;
      }

      this.selectedImage.set(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  removeSelectedImage(): void {
    this.selectedImage.set(null);
    this.imagePreview.set(null);
  }

  async onSubmit(): Promise<void> {
    if (!this.validateForm()) {
      return;
    }

    this.isSubmitting.set(true);

    const productData: ProductCreateRequest = {
      productName: this.productName(),
      description: this.description(),
      quantity: this.quantity(),
      price: this.price(),
      discount: this.discount()
    };

    // Add product
    const newProduct = await this.productService.addProduct(
      this.selectedCategoryId()!,
      productData
    );

    if (!newProduct) {
      this.isSubmitting.set(false);
      this.toastService.error(
        this.productService.errorMessage() || 'Failed to add product'
      );
      return;
    }

    // If image was selected, upload it
    if (this.selectedImage()) {
      const productWithImage = await this.productService.updateProductImage(
        newProduct.productId,
        this.selectedImage()!
      );

      if (!productWithImage) {
        this.toastService.warning('Product added but image upload failed');
      }
    }

    this.isSubmitting.set(false);
    this.toastService.success('Product added successfully');
    this.router.navigate(['/admin/products']);
  }

  private validateForm(): boolean {
    if (!this.productName().trim()) {
      this.toastService.warning('Product name is required');
      return false;
    }

    if (!this.description().trim()) {
      this.toastService.warning('Description is required');
      return false;
    }

    if (!this.selectedCategoryId()) {
      this.toastService.warning('Please select a category');
      return false;
    }

    if (this.price() <= 0) {
      this.toastService.warning('Price must be greater than 0');
      return false;
    }

    if (this.quantity() < 0) {
      this.toastService.warning('Quantity cannot be negative');
      return false;
    }

    if (this.discount() < 0 || this.discount() > 100) {
      this.toastService.warning('Discount must be between 0 and 100');
      return false;
    }

    return true;
  }

  goBack(): void {
    this.router.navigate(['/admin/products']);
  }
}

import { Component, Input, Output, EventEmitter, signal, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product } from '../../../models';
import { ProductService, ProductUpdateRequest } from '../../../services/product.service';
import { ToastService } from '../../../services';
import { Modal } from '../../shared/modal/modal';

@Component({
  selector: 'app-product-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, Modal],
  templateUrl: './product-edit-modal.html',
  styleUrl: './product-edit-modal.css',
})
export class ProductEditModal implements OnChanges {
  @Input() isOpen: boolean = false;
  @Input() product: Product | null = null;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() productUpdated = new EventEmitter<Product>();

  // Form fields
  productName = signal('');
  description = signal('');
  quantity = signal(0);
  price = signal(0);
  discount = signal(0);

  // Image upload
  selectedImage = signal<File | null>(null);
  imagePreview = signal<string | null>(null);
  isUploadingImage = signal(false);

  // Computed discounted price preview
  get discountedPricePreview(): number {
    const p = this.price();
    const d = this.discount();
    return p - (d * 0.01 * p);
  }

  constructor(
    public productService: ProductService,
    private toastService: ToastService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['product'] && this.product) {
      this.populateForm(this.product);
    }
  }

  private populateForm(product: Product): void {
    this.productName.set(product.productName || '');
    this.description.set(product.description || '');
    this.quantity.set(product.quantity || 0);
    this.price.set(product.price || 0);
    this.discount.set(product.discount || 0);
  }

  close(): void {
    this.isOpen = false;
    this.isOpenChange.emit(false);
    this.resetForm();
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
    if (!this.product) {
      this.toastService.error('No product selected');
      return;
    }

    if (!this.validateForm()) {
      return;
    }

    const productData: ProductUpdateRequest = {
      productName: this.productName(),
      description: this.description(),
      quantity: this.quantity(),
      price: this.price(),
      discount: this.discount()
    };

    // Update product details
    const updatedProduct = await this.productService.updateProduct(
      this.product.productId,
      productData
    );

    if (!updatedProduct) {
      this.toastService.error(
        this.productService.errorMessage() || 'Failed to update product'
      );
      return;
    }

    // If image was selected, upload it
    let finalProduct = updatedProduct;
    if (this.selectedImage()) {
      this.isUploadingImage.set(true);
      const productWithImage = await this.productService.updateProductImage(
        this.product.productId,
        this.selectedImage()!
      );
      this.isUploadingImage.set(false);

      if (productWithImage) {
        finalProduct = productWithImage;
      } else {
        this.toastService.warning('Product updated but image upload failed');
      }
    }

    this.toastService.success('Product updated successfully');
    this.productUpdated.emit(finalProduct);
    this.close();
  }

  private validateForm(): boolean {
    if (!this.productName().trim()) {
      this.toastService.warning('Product name is required');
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

  private resetForm(): void {
    this.productName.set('');
    this.description.set('');
    this.quantity.set(0);
    this.price.set(0);
    this.discount.set(0);
    this.selectedImage.set(null);
    this.imagePreview.set(null);
  }
}

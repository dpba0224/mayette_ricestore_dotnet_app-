import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../../models';
import { CartService } from '../../../services';
import { truncateText } from '../../../utils';
import { ProductViewModal } from '../product-view-modal/product-view-modal';

@Component({
  selector: 'app-product-card',
  imports: [CommonModule, ProductViewModal],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  @Input() productId!: number;
  @Input() productName!: string;
  @Input() image!: string;
  @Input() description!: string;
  @Input() quantity!: number;
  @Input() price!: number;
  @Input() discount!: number;
  @Input() discountedPrice!: number;
  @Input() about: boolean = false;

  openProductViewModal = signal(false);
  selectedViewProduct = signal<Product | null>(null);

  constructor(private cartService: CartService) {}

  get isAvailable(): boolean {
    return this.quantity != null && Number(this.quantity) > 0;
  }

  truncateText(text: string, limit: number): string {
    return truncateText(text, limit);
  }

  handleProductView(): void {
    if (!this.about) {
      this.selectedViewProduct.set({
        productId: this.productId,
        productName: this.productName,
        image: this.image,
        description: this.description,
        quantity: this.quantity,
        price: this.price,
        discount: this.discount,
        discountedPrice: this.discountedPrice
      });
      this.openProductViewModal.set(true);
    }
  }

  addToCartHandler(): void {
    const result = this.cartService.addToCart({
      productId: this.productId,
      productName: this.productName,
      image: this.image,
      description: this.description,
      quantity: this.quantity,
      price: this.price,
      discount: this.discount,
      discountedPrice: this.discountedPrice
    }, 1);

    // You can handle toast notifications here
    console.log(result.message);
  }

  closeModal(): void {
    this.openProductViewModal.set(false);
  }
}

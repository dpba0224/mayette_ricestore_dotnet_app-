import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../services';
import { SetQuantity } from '../set-quantity/set-quantity';

@Component({
  selector: 'app-item-content',
  imports: [CommonModule, SetQuantity],
  templateUrl: './item-content.html',
  styleUrl: './item-content.css',
})
export class ItemContent {
  @Input() productId!: number;
  @Input() productName!: string;
  @Input() image!: string;
  @Input() description!: string;
  @Input() quantity!: number;
  @Input() price!: number;
  @Input() discount!: number;
  @Input() discountedPrice!: number;

  constructor(private cartService: CartService) {}

  get subtotal(): number {
    return this.quantity * this.discountedPrice;
  }

  onQuantityIncrease(): void {
    this.cartService.increaseCartQuantity(this.productId);
  }

  onQuantityDecrease(): void {
    this.cartService.decreaseCartQuantity(this.productId);
  }

  removeFromCart(): void {
    this.cartService.removeFromCart(this.productId);
  }
}

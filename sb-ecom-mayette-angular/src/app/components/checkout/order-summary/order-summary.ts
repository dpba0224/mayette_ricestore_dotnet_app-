import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../services';

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-summary.html',
  styleUrl: './order-summary.css',
})
export class OrderSummary {
  constructor(public cartService: CartService) {}

  get subtotal(): number {
    return this.cartService.cart().reduce((acc, item) => {
      return acc + (item.price * item.quantity);
    }, 0);
  }

  get discount(): number {
    return this.subtotal - this.cartService.totalPrice();
  }

  get shipping(): number {
    return this.cartService.totalPrice() > 50 ? 0 : 5.99;
  }

  get total(): number {
    return this.cartService.totalPrice() + this.shipping;
  }
}

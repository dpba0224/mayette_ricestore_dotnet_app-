import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../services';
import { ItemContent } from '../item-content/item-content';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink, ItemContent],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  constructor(public cartService: CartService) {}
}

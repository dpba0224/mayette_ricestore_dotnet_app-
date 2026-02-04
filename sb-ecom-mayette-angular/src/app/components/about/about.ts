import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCard } from '../shared/product-card/product-card';

interface AboutProduct {
  productId: number;
  image: string;
  productName: string;
  description: string;
  price: number;
  discountedPrice: number;
  quantity: number;
  discount: number;
}

@Component({
  selector: 'app-about',
  imports: [CommonModule, ProductCard],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {
  products: AboutProduct[] = [
    {
      productId: 1,
      image: 'https://embarkx.com/sample/placeholder.png',
      productName: 'Dinurado',
      description: 'Well-known premium rice suitable for any needs',
      price: 52,
      discountedPrice: 51,
      quantity: 0,
      discount: 0
    },
    {
      productId: 2,
      image: 'https://embarkx.com/sample/placeholder.png',
      productName: 'Washed Sugar',
      description: 'Our best-selling sugar suitable for any needs',
      price: 52,
      discountedPrice: 51,
      quantity: 0,
      discount: 0
    },
    {
      productId: 3,
      image: 'https://embarkx.com/sample/placeholder.png',
      productName: 'All Purpose Flour',
      description: 'Our best-selling flour suitable for any needs',
      price: 52,
      discountedPrice: 51,
      quantity: 0,
      discount: 0
    }
  ];
}

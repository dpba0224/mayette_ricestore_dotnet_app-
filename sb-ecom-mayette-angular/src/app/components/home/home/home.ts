import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../services';
import { HeroBanner } from '../hero-banner/hero-banner';
import { ProductCard } from '../../shared/product-card/product-card';
import { Loader } from '../../shared/loader/loader';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink, HeroBanner, ProductCard, Loader],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  constructor(public productService: ProductService) {}

  ngOnInit(): void {
    this.productService.fetchProducts();
  }
}

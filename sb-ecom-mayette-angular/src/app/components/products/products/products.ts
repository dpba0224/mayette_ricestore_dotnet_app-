import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProductService, CategoryService } from '../../../services';
import { Filter } from '../filter/filter';
import { ProductCard } from '../../shared/product-card/product-card';
import { Loader } from '../../shared/loader/loader';
import { Paginations } from '../../shared/paginations/paginations';

@Component({
  selector: 'app-products',
  imports: [CommonModule, Filter, ProductCard, Loader, Paginations],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit, OnDestroy {
  private queryParamsSubscription?: Subscription;

  constructor(
    public productService: ProductService,
    public categoryService: CategoryService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.categoryService.fetchCategories();

    // Subscribe to query params changes
    this.queryParamsSubscription = this.route.queryParams.subscribe(params => {
      this.fetchProductsWithFilters(params);
    });
  }

  ngOnDestroy(): void {
    this.queryParamsSubscription?.unsubscribe();
  }

  private fetchProductsWithFilters(params: any): void {
    const queryParams = new URLSearchParams();

    const currentPage = params['page'] ? Number(params['page']) : 1;
    queryParams.set('pageNumber', String(currentPage - 1));

    const sortOrder = params['sortby'] || 'asc';
    queryParams.set('sortBy', 'price');
    queryParams.set('sortOrder', sortOrder);

    if (params['category']) {
      queryParams.set('category', params['category']);
    }

    if (params['keyword']) {
      queryParams.set('keyword', params['keyword']);
    }

    const queryString = queryParams.toString();
    this.productService.fetchProducts(queryString);
  }
}

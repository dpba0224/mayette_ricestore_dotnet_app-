import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Product, ProductResponse, Pagination, ApiResponse } from '../models';

// Interface for product update request
export interface ProductUpdateRequest {
  productName: string;
  description: string;
  quantity: number;
  price: number;
  discount: number;
  discountedPrice?: number;
}

// Interface for product create request
export interface ProductCreateRequest {
  productName: string;
  description: string;
  quantity: number;
  price: number;
  discount: number;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private apiUrl = environment.apiUrl;

  // State signals
  private _products = signal<Product[] | null>(null);
  private _pagination = signal<Pagination>({
    pageNumber: 0,
    pageSize: 10,
    totalElements: 0,
    totalPages: 0,
    lastPage: false
  });
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);
  private _isUpdating = signal<boolean>(false);

  // Public readonly signals
  readonly products = this._products.asReadonly();
  readonly pagination = this._pagination.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();
  readonly isUpdating = this._isUpdating.asReadonly();

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  fetchProducts(queryString?: string): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    const url = queryString
      ? `${this.apiUrl}/public/products?${queryString}`
      : `${this.apiUrl}/public/products`;

    this.http.get<ProductResponse>(url).subscribe({
      next: (response) => {
        this._products.set(response.content);
        this._pagination.set({
          pageNumber: response.pageNumber,
          pageSize: response.pageSize,
          totalElements: response.totalElements,
          totalPages: response.totalPages,
          lastPage: response.lastPage
        });
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(
          error?.error?.message || 'Failed to fetch products'
        );
      }
    });
  }

  clearError(): void {
    this._errorMessage.set(null);
  }

  /**
   * Update an existing product
   * Endpoint: PUT /api/admin/products/{productId}
   */
  updateProduct(productId: number, productData: ProductUpdateRequest): Promise<Product | null> {
    this._isUpdating.set(true);
    this._errorMessage.set(null);

    // Calculate discounted price if not provided
    const discountedPrice = productData.discountedPrice ??
      productData.price - (productData.discount * 0.01 * productData.price);

    const requestBody = {
      ...productData,
      discountedPrice
    };

    return new Promise((resolve) => {
      this.http.put<ApiResponse<Product>>(
        `${this.apiUrl}/admin/products/${productId}`,
        requestBody,
        { headers: this.getAuthHeaders(), withCredentials: true }
      ).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            const updatedProduct = response.data;
            // Update the product in the local state
            this._products.update(products => {
              if (!products) return products;
              return products.map(p =>
                p.productId === productId ? updatedProduct : p
              );
            });
            this._isUpdating.set(false);
            resolve(updatedProduct);
          } else {
            this._isUpdating.set(false);
            this._errorMessage.set(response.message || 'Failed to update product');
            resolve(null);
          }
        },
        error: (error) => {
          this._isUpdating.set(false);
          this._errorMessage.set(
            error?.error?.message || 'Failed to update product'
          );
          resolve(null);
        }
      });
    });
  }

  /**
   * Delete a product
   * Endpoint: DELETE /api/admin/products/{productId}
   */
  deleteProduct(productId: number): Promise<boolean> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    return new Promise((resolve) => {
      this.http.delete<ApiResponse<void>>(
        `${this.apiUrl}/admin/products/${productId}`,
        { headers: this.getAuthHeaders(), withCredentials: true }
      ).subscribe({
        next: (response) => {
          if (response.success) {
            // Remove the product from the local state
            this._products.update(products => {
              if (!products) return products;
              return products.filter(p => p.productId !== productId);
            });
            this._isLoading.set(false);
            resolve(true);
          } else {
            this._isLoading.set(false);
            this._errorMessage.set(response.message || 'Failed to delete product');
            resolve(false);
          }
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(
            error?.error?.message || 'Failed to delete product'
          );
          resolve(false);
        }
      });
    });
  }

  /**
   * Get a single product by ID
   * Useful for edit modal to get fresh product data
   */
  getProductById(productId: number): Product | null {
    const products = this._products();
    if (!products) return null;
    return products.find(p => p.productId === productId) || null;
  }

  /**
   * Add a new product
   * Endpoint: POST /api/admin/categories/{categoryId}/product
   */
  addProduct(categoryId: number, productData: ProductCreateRequest): Promise<Product | null> {
    this._isUpdating.set(true);
    this._errorMessage.set(null);

    // Calculate discounted price
    const discountedPrice = productData.price - (productData.discount * 0.01 * productData.price);

    const requestBody = {
      ...productData,
      discountedPrice
    };

    return new Promise((resolve) => {
      this.http.post<ApiResponse<Product>>(
        `${this.apiUrl}/admin/categories/${categoryId}/product`,
        requestBody,
        { headers: this.getAuthHeaders(), withCredentials: true }
      ).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            const newProduct = response.data;
            // Add the new product to the local state
            this._products.update(products => {
              if (!products) return [newProduct];
              return [newProduct, ...products];
            });
            this._isUpdating.set(false);
            resolve(newProduct);
          } else {
            this._isUpdating.set(false);
            this._errorMessage.set(response.message || 'Failed to add product');
            resolve(null);
          }
        },
        error: (error) => {
          this._isUpdating.set(false);
          this._errorMessage.set(
            error?.error?.message || 'Failed to add product'
          );
          resolve(null);
        }
      });
    });
  }

  /**
   * Update product image
   * Endpoint: PUT /api/products/{productId}/image
   */
  updateProductImage(productId: number, imageFile: File): Promise<Product | null> {
    this._isUpdating.set(true);
    this._errorMessage.set(null);

    const formData = new FormData();
    formData.append('image', imageFile);

    // Get auth token but don't set Content-Type (let browser set it with boundary for FormData)
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders({
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });

    return new Promise((resolve) => {
      this.http.put<ApiResponse<Product>>(
        `${this.apiUrl}/products/${productId}/image`,
        formData,
        { headers, withCredentials: true }
      ).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            const updatedProduct = response.data;
            // Update the product in the local state
            this._products.update(products => {
              if (!products) return products;
              return products.map(p =>
                p.productId === productId ? updatedProduct : p
              );
            });
            this._isUpdating.set(false);
            resolve(updatedProduct);
          } else {
            this._isUpdating.set(false);
            this._errorMessage.set(response.message || 'Failed to update product image');
            resolve(null);
          }
        },
        error: (error) => {
          this._isUpdating.set(false);
          this._errorMessage.set(
            error?.error?.message || 'Failed to update product image'
          );
          resolve(null);
        }
      });
    });
  }
}

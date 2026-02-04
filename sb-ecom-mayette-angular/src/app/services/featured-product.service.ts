import { Injectable, signal } from '@angular/core';
import { Product } from '../models';
import { BannerItem, bannerLists } from '../utils';

const FEATURED_PRODUCTS_KEY = 'featuredProducts';
const MAX_FEATURED_PRODUCTS = 3;

@Injectable({
  providedIn: 'root',
})
export class FeaturedProductService {
  private _featuredProducts = signal<Product[]>([]);
  private _bannerItems = signal<BannerItem[]>(bannerLists);

  readonly featuredProducts = this._featuredProducts.asReadonly();
  readonly bannerItems = this._bannerItems.asReadonly();
  readonly maxFeaturedProducts = MAX_FEATURED_PRODUCTS;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(FEATURED_PRODUCTS_KEY);
      if (stored) {
        const products: Product[] = JSON.parse(stored);
        this._featuredProducts.set(products);
        this.updateBannerItems(products);
      }
    } catch (error) {
      console.error('Error loading featured products from storage:', error);
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(
        FEATURED_PRODUCTS_KEY,
        JSON.stringify(this._featuredProducts())
      );
    } catch (error) {
      console.error('Error saving featured products to storage:', error);
    }
  }

  private updateBannerItems(products: Product[]): void {
    if (products.length === 0) {
      // If no featured products, use default banner list
      this._bannerItems.set(bannerLists);
      return;
    }

    // Convert products to banner items
    const bannerItems: BannerItem[] = products.map((product, index) => ({
      id: product.productId,
      image: product.image,
      title: product.productName,
      subtitle: product.discount > 0
        ? `${product.discount}% OFF - ₱${product.discountedPrice.toFixed(2)}`
        : `₱${product.price.toFixed(2)}`,
      description: product.description || 'Check out this amazing product from our collection!'
    }));

    this._bannerItems.set(bannerItems);
  }

  isProductFeatured(productId: number): boolean {
    return this._featuredProducts().some(p => p.productId === productId);
  }

  canAddMoreFeatured(): boolean {
    return this._featuredProducts().length < MAX_FEATURED_PRODUCTS;
  }

  getFeaturedCount(): number {
    return this._featuredProducts().length;
  }

  addFeaturedProduct(product: Product): { success: boolean; message: string } {
    // Check if already featured
    if (this.isProductFeatured(product.productId)) {
      return { success: false, message: 'Product is already featured' };
    }

    // Check if max limit reached
    if (!this.canAddMoreFeatured()) {
      return {
        success: false,
        message: `Maximum of ${MAX_FEATURED_PRODUCTS} featured products reached`
      };
    }

    // Add the product
    const updatedProducts = [...this._featuredProducts(), product];
    this._featuredProducts.set(updatedProducts);
    this.updateBannerItems(updatedProducts);
    this.saveToStorage();

    return {
      success: true,
      message: `"${product.productName}" has been added as a featured product`
    };
  }

  removeFeaturedProduct(productId: number): { success: boolean; message: string } {
    const product = this._featuredProducts().find(p => p.productId === productId);

    if (!product) {
      return { success: false, message: 'Product is not featured' };
    }

    const updatedProducts = this._featuredProducts().filter(
      p => p.productId !== productId
    );
    this._featuredProducts.set(updatedProducts);
    this.updateBannerItems(updatedProducts);
    this.saveToStorage();

    return {
      success: true,
      message: `"${product.productName}" has been removed from featured products`
    };
  }

  toggleFeaturedProduct(product: Product): { success: boolean; message: string } {
    if (this.isProductFeatured(product.productId)) {
      return this.removeFeaturedProduct(product.productId);
    } else {
      return this.addFeaturedProduct(product);
    }
  }

  // Update a featured product's data (e.g., when product details change)
  updateFeaturedProduct(updatedProduct: Product): void {
    const products = this._featuredProducts();
    const index = products.findIndex(p => p.productId === updatedProduct.productId);

    if (index !== -1) {
      const updatedProducts = [...products];
      updatedProducts[index] = updatedProduct;
      this._featuredProducts.set(updatedProducts);
      this.updateBannerItems(updatedProducts);
      this.saveToStorage();
    }
  }

  // Clear all featured products
  clearAllFeatured(): void {
    this._featuredProducts.set([]);
    this._bannerItems.set(bannerLists);
    localStorage.removeItem(FEATURED_PRODUCTS_KEY);
  }
}

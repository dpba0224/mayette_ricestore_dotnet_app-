import { Injectable, signal, computed, effect } from '@angular/core';
import { CartItem } from '../models';
import { ProductService } from './product.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  // State signals
  private _cart = signal<CartItem[]>(this.loadCartFromStorage());
  private _cartId = signal<number | null>(null);

  // Public readonly signals
  readonly cart = this._cart.asReadonly();
  readonly cartId = this._cartId.asReadonly();

  // Computed signals
  readonly totalPrice = computed(() => {
    return this._cart().reduce((acc, item) => {
      return acc + (item.discountedPrice * item.quantity);
    }, 0);
  });

  readonly cartItemCount = computed(() => {
    return this._cart().reduce((acc, item) => acc + item.quantity, 0);
  });

  constructor(private productService: ProductService) {
    // Effect to persist cart to localStorage whenever it changes
    effect(() => {
      localStorage.setItem('cartItems', JSON.stringify(this._cart()));
    });
  }

  private loadCartFromStorage(): CartItem[] {
    const stored = localStorage.getItem('cartItems');
    return stored ? JSON.parse(stored) : [];
  }

  addToCart(item: CartItem, qty: number = 1): { success: boolean; message: string } {
    const products = this.productService.products();

    if (!products) {
      return { success: false, message: 'Products not loaded' };
    }

    const product = products.find(p => p.productId === item.productId);

    if (!product) {
      return { success: false, message: 'Product not found' };
    }

    const isQuantityExist = product.quantity >= qty;

    if (isQuantityExist) {
      const currentCart = this._cart();
      const existingProduct = currentCart.find(
        cartItem => cartItem.productId === item.productId
      );

      if (existingProduct) {
        const updatedCart = currentCart.map(cartItem => {
          if (cartItem.productId === item.productId) {
            return { ...item, quantity: qty };
          }
          return cartItem;
        });
        this._cart.set(updatedCart);
      } else {
        this._cart.set([...currentCart, { ...item, quantity: qty }]);
      }

      return { success: true, message: `${item.productName} is added to your cart!` };
    } else {
      return { success: false, message: 'Out of stock!' };
    }
  }

  increaseCartQuantity(productId: number): { success: boolean; message: string } {
    const products = this.productService.products();
    const currentCart = this._cart();
    const cartItem = currentCart.find(item => item.productId === productId);

    if (!cartItem || !products) {
      return { success: false, message: 'Item not found' };
    }

    const product = products.find(p => p.productId === productId);

    if (!product) {
      return { success: false, message: 'Product not found' };
    }

    const newQuantity = cartItem.quantity + 1;

    if (product.quantity >= newQuantity) {
      const updatedCart = currentCart.map(item => {
        if (item.productId === productId) {
          return { ...item, quantity: newQuantity };
        }
        return item;
      });
      this._cart.set(updatedCart);
      return { success: true, message: 'Quantity updated' };
    } else {
      return { success: false, message: 'Quantity has reached the limit!' };
    }
  }

  decreaseCartQuantity(productId: number): void {
    const currentCart = this._cart();
    const cartItem = currentCart.find(item => item.productId === productId);

    if (cartItem) {
      if (cartItem.quantity === 1) {
        // Auto-delete item when quantity is 1 and decrease is clicked
        this.removeFromCart(productId);
      } else {
        const updatedCart = currentCart.map(item => {
          if (item.productId === productId) {
            return { ...item, quantity: item.quantity - 1 };
          }
          return item;
        });
        this._cart.set(updatedCart);
      }
    }
  }

  removeFromCart(productId: number): void {
    const updatedCart = this._cart().filter(item => item.productId !== productId);
    this._cart.set(updatedCart);
  }

  clearCart(): void {
    this._cart.set([]);
  }
}

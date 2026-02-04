export interface CartItem {
  productId: number;
  productName: string;
  image: string;
  description: string;
  quantity: number;
  price: number;
  discount: number;
  discountedPrice: number;
}

export interface Cart {
  items: CartItem[];
  totalPrice: number;
  cartId: number | null;
}

import { Address } from './user.model';

export interface OrderItem {
  orderItemId: number;
  productId: number;
  productName: string;
  image: string;
  quantity: number;
  discount: number;
  orderedProductPrice: number;
}

export interface Order {
  orderId: number;
  email: string;
  orderItems: OrderItem[];
  orderDate: string;
  payment: Payment;
  totalAmount: number;
  orderStatus: string;
  address: Address;
}

export interface Payment {
  paymentId: number;
  paymentMethod: string;
  pgPaymentId: string;
  pgStatus: string;
  pgResponseMessage: string;
  pgName: string;
}

export interface OrderRequest {
  addressId: number;
  paymentMethod: string;
  pgName: string;
  pgPaymentId: string;
  pgStatus: string;
  pgResponseMessage: string;
}

export interface OrderResponse {
  content: Order[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

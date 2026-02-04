import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentForm, PaymentData } from '../payment-form/payment-form';
import { Skeleton } from '../../shared/skeleton/skeleton';
import { ErrorPage } from '../../shared/error-page/error-page';
import { CartService } from '../../../services/cart.service';
import { AddressService } from '../../../services/address.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-stripe-payment',
  standalone: true,
  imports: [CommonModule, PaymentForm, Skeleton, ErrorPage],
  templateUrl: './stripe-payment.html',
  styleUrl: './stripe-payment.css',
})
export class StripePayment implements OnInit {
  @Output() paymentComplete = new EventEmitter<void>();
  @Output() paymentError = new EventEmitter<string>();

  isLoading = signal(true);
  errorMessage = signal<string | null>(null);
  totalPrice = signal(0);

  constructor(
    private cartService: CartService,
    private addressService: AddressService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initializePayment();
  }

  private initializePayment(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    // Calculate total price from cart
    const total = this.cartService.totalPrice();
    this.totalPrice.set(total);

    // Verify address is selected
    const address = this.addressService.selectedAddress();
    if (!address) {
      this.errorMessage.set('Please select a delivery address before proceeding with payment.');
      this.isLoading.set(false);
      return;
    }

    // Verify user is authenticated
    const user = this.authService.user();
    if (!user) {
      this.errorMessage.set('Please sign in to complete your purchase.');
      this.isLoading.set(false);
      return;
    }

    // Simulate loading Stripe
    setTimeout(() => {
      this.isLoading.set(false);
    }, 1000);
  }

  onPaymentSubmit(paymentData: PaymentData): void {
    // In a real implementation, this would send the payment to your backend
    // which would then process it with Stripe
    console.log('Payment submitted:', paymentData);
    this.paymentComplete.emit();
  }
}

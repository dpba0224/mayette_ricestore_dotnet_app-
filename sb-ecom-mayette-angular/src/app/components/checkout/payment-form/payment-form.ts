import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Skeleton } from '../../shared/skeleton/skeleton';

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [CommonModule, FormsModule, Skeleton],
  templateUrl: './payment-form.html',
  styleUrl: './payment-form.css',
})
export class PaymentForm {
  @Input() totalPrice: number = 0;
  @Input() isLoading: boolean = false;
  @Output() paymentSubmit = new EventEmitter<PaymentData>();

  cardNumber = signal('');
  expiryDate = signal('');
  cvc = signal('');
  cardholderName = signal('');
  errorMessage = signal<string | null>(null);
  isProcessing = signal(false);

  formatCardNumber(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    value = value.substring(0, 16);
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    this.cardNumber.set(value);
  }

  formatExpiryDate(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    value = value.substring(0, 4);
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    this.expiryDate.set(value);
  }

  formatCvc(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    value = value.substring(0, 4);
    this.cvc.set(value);
  }

  async onSubmit(): Promise<void> {
    this.errorMessage.set(null);

    if (!this.validateForm()) {
      return;
    }

    this.isProcessing.set(true);

    // Simulate payment processing
    setTimeout(() => {
      this.isProcessing.set(false);
      this.paymentSubmit.emit({
        cardNumber: this.cardNumber().replace(/\s/g, ''),
        expiryDate: this.expiryDate(),
        cvc: this.cvc(),
        cardholderName: this.cardholderName()
      });
    }, 1500);
  }

  private validateForm(): boolean {
    const cardNum = this.cardNumber().replace(/\s/g, '');

    if (!cardNum || cardNum.length < 15) {
      this.errorMessage.set('Please enter a valid card number');
      return false;
    }

    if (!this.expiryDate() || this.expiryDate().length !== 5) {
      this.errorMessage.set('Please enter a valid expiry date (MM/YY)');
      return false;
    }

    if (!this.cvc() || this.cvc().length < 3) {
      this.errorMessage.set('Please enter a valid CVC');
      return false;
    }

    if (!this.cardholderName()) {
      this.errorMessage.set('Please enter the cardholder name');
      return false;
    }

    return true;
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  }
}

export interface PaymentData {
  cardNumber: string;
  expiryDate: string;
  cvc: string;
  cardholderName: string;
}

import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export type PaymentMethodType = 'stripe' | 'paypal';

@Component({
  selector: 'app-payment-method',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-method.html',
  styleUrl: './payment-method.css',
})
export class PaymentMethod {
  @Input() selectedMethod: PaymentMethodType = 'stripe';
  @Output() selectedMethodChange = new EventEmitter<PaymentMethodType>();

  selectMethod(method: PaymentMethodType): void {
    this.selectedMethod = method;
    this.selectedMethodChange.emit(method);
  }
}

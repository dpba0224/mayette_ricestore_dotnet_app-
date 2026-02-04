import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService, AddressService, OrderService, ToastService, AuthService } from '../../../services';
import { AddressList } from '../address-list/address-list';
import { AddressForm } from '../address-form/address-form';
import { OrderSummary } from '../order-summary/order-summary';
import { Address } from '../../../models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink, AddressList, AddressForm, OrderSummary],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  currentStep = signal<number>(1);
  showAddressForm = signal<boolean>(false);
  selectedPaymentMethod = signal<string>('COD');
  isProcessing = signal<boolean>(false);

  constructor(
    public cartService: CartService,
    public addressService: AddressService,
    public orderService: OrderService,
    public authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    this.addressService.fetchAddresses();
  }

  nextStep(): void {
    if (this.currentStep() === 1 && !this.addressService.selectedAddress()) {
      this.toastService.warning('Please select a delivery address');
      return;
    }
    this.currentStep.update(step => Math.min(step + 1, 3));
  }

  prevStep(): void {
    this.currentStep.update(step => Math.max(step - 1, 1));
  }

  goToStep(step: number): void {
    if (step < this.currentStep()) {
      this.currentStep.set(step);
    }
  }

  toggleAddressForm(): void {
    this.showAddressForm.update(show => !show);
  }

  onAddressAdded(address: Address): void {
    this.showAddressForm.set(false);
  }

  selectPaymentMethod(method: string): void {
    this.selectedPaymentMethod.set(method);
  }

  async placeOrder(): Promise<void> {
    const selectedAddress = this.addressService.selectedAddress();
    if (!selectedAddress) {
      this.toastService.error('Please select a delivery address');
      return;
    }

    this.isProcessing.set(true);

    const orderData = {
      addressId: selectedAddress.addressId,
      paymentMethod: this.selectedPaymentMethod(),
      pgName: this.selectedPaymentMethod() === 'COD' ? 'Cash on Delivery' : this.selectedPaymentMethod(),
      pgPaymentId: '',
      pgStatus: 'PENDING',
      pgResponseMessage: ''
    };

    const order = await this.orderService.createOrder(orderData);

    this.isProcessing.set(false);

    if (order) {
      this.toastService.success('Order placed successfully!');
      this.router.navigate(['/order-confirm'], { queryParams: { orderId: order.orderId } });
    }
  }
}

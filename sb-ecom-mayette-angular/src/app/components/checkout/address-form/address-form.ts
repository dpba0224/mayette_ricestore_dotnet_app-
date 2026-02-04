import { Component, Input, Output, EventEmitter, signal, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AddressService, ToastService } from '../../../services';
import { Address } from '../../../models';

@Component({
  selector: 'app-address-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './address-form.html',
  styleUrl: './address-form.css',
})
export class AddressForm implements OnChanges {
  @Input() address: Address | null = null;
  @Output() addressSaved = new EventEmitter<Address>();
  @Output() cancelled = new EventEmitter<void>();

  street = signal('');
  buildingName = signal('');
  city = signal('');
  state = signal('');
  country = signal('');
  pincode = signal('');

  get isEditMode(): boolean {
    return !!this.address?.addressId;
  }

  constructor(
    public addressService: AddressService,
    private toastService: ToastService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['address'] && this.address) {
      this.populateForm(this.address);
    }
  }

  private populateForm(address: Address): void {
    this.street.set(address.street || '');
    this.buildingName.set(address.buildingName || '');
    this.city.set(address.city || '');
    this.state.set(address.state || '');
    this.country.set(address.country || '');
    this.pincode.set(address.pincode || '');
  }

  async onSubmit(): Promise<void> {
    if (!this.validateForm()) {
      this.toastService.warning('Please fill in all fields');
      return;
    }

    const addressData = {
      street: this.street(),
      buildingName: this.buildingName(),
      city: this.city(),
      state: this.state(),
      country: this.country(),
      pincode: this.pincode()
    };

    let result: Address | null = null;

    if (this.isEditMode && this.address?.addressId) {
      result = await this.addressService.updateAddress(this.address.addressId, addressData);
      if (result) {
        this.toastService.success('Address updated successfully');
      }
    } else {
      result = await this.addressService.addAddress(addressData);
      if (result) {
        this.toastService.success('Address added successfully');
      }
    }

    if (result) {
      this.addressSaved.emit(result);
      this.resetForm();
    }
  }

  onCancel(): void {
    this.resetForm();
    this.cancelled.emit();
  }

  private validateForm(): boolean {
    return !!(
      this.street() &&
      this.buildingName() &&
      this.city() &&
      this.state() &&
      this.country() &&
      this.pincode()
    );
  }

  private resetForm(): void {
    this.street.set('');
    this.buildingName.set('');
    this.city.set('');
    this.state.set('');
    this.country.set('');
    this.pincode.set('');
  }
}

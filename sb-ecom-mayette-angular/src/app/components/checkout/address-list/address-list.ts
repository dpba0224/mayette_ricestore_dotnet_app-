import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AddressService } from '../../../services/address.service';
import { Address } from '../../../models';

@Component({
  selector: 'app-address-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './address-list.html',
  styleUrl: './address-list.css',
})
export class AddressList {
  constructor(public addressService: AddressService) {}

  selectAddress(address: Address): void {
    this.addressService.selectAddress(address);
  }

  async deleteAddress(event: Event, addressId: number): Promise<void> {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this address?')) {
      await this.addressService.deleteAddress(addressId);
    }
  }

  isSelected(address: Address): boolean {
    return this.addressService.selectedAddress()?.addressId === address.addressId;
  }
}

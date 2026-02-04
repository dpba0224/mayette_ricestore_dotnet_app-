import { Component, Output, EventEmitter, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AddressService, ToastService } from '../../../services';
import { Address } from '../../../models';
import { Skeleton } from '../../shared/skeleton/skeleton';
import { AddressForm } from '../address-form/address-form';
import { Modal } from '../../shared/modal/modal';
import { DeleteModal } from '../../shared/delete-modal/delete-modal';

@Component({
  selector: 'app-address-info',
  standalone: true,
  imports: [CommonModule, Skeleton, AddressForm, Modal, DeleteModal],
  templateUrl: './address-info.html',
  styleUrl: './address-info.css',
})
export class AddressInfo implements OnInit {
  @Output() addressSelected = new EventEmitter<Address>();

  showAddressModal = signal(false);
  showDeleteModal = signal(false);
  selectedAddressForEdit = signal<Address | null>(null);
  addressToDelete = signal<Address | null>(null);

  constructor(
    public addressService: AddressService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.addressService.fetchAddresses();
  }

  openAddAddressModal(): void {
    this.selectedAddressForEdit.set(null);
    this.showAddressModal.set(true);
  }

  openEditAddressModal(address: Address): void {
    this.selectedAddressForEdit.set(address);
    this.showAddressModal.set(true);
  }

  closeAddressModal(): void {
    this.showAddressModal.set(false);
    this.selectedAddressForEdit.set(null);
  }

  onAddressSaved(address: Address): void {
    this.closeAddressModal();
    this.addressService.selectAddress(address);
  }

  openDeleteModal(address: Address): void {
    this.addressToDelete.set(address);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.addressToDelete.set(null);
  }

  async confirmDelete(): Promise<void> {
    const address = this.addressToDelete();
    if (address?.addressId) {
      const success = await this.addressService.deleteAddress(address.addressId);
      if (success) {
        this.toastService.success('Address deleted successfully');
      }
    }
    this.closeDeleteModal();
  }

  onSelectAddress(address: Address): void {
    this.addressService.selectAddress(address);
    this.addressSelected.emit(address);
  }
}

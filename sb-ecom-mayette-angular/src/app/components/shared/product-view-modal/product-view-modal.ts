import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../../models';
import { Status } from '../status/status';

@Component({
  selector: 'app-product-view-modal',
  imports: [CommonModule, Status],
  templateUrl: './product-view-modal.html',
  styleUrl: './product-view-modal.css',
})
export class ProductViewModal {
  @Input() open: boolean = false;
  @Input() product!: Product;
  @Input() isAvailable: boolean = false;
  @Output() closeModal = new EventEmitter<void>();

  onClose(): void {
    this.closeModal.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.onClose();
    }
  }
}

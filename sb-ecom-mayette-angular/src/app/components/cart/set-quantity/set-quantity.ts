import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-set-quantity',
  imports: [CommonModule],
  templateUrl: './set-quantity.html',
  styleUrl: './set-quantity.css',
})
export class SetQuantity {
  @Input() quantity: number = 1;
  @Input() cardCounter: boolean = false;
  @Output() quantityIncrease = new EventEmitter<void>();
  @Output() quantityDecrease = new EventEmitter<void>();

  onIncrease(): void {
    this.quantityIncrease.emit();
  }

  onDecrease(): void {
    this.quantityDecrease.emit();
  }
}

import { Component, Input, Output, EventEmitter, signal, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SelectOption {
  id: number;
  name: string;
  [key: string]: any;
}

@Component({
  selector: 'app-select-field',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './select-field.html',
  styleUrl: './select-field.css',
})
export class SelectField {
  @Input() label: string = '';
  @Input() options: SelectOption[] = [];
  @Input() selected: SelectOption | null = null;
  @Input() placeholder: string = 'Select an option';
  @Input() displayKey: string = 'name';
  @Input() valueKey: string = 'id';
  @Output() selectedChange = new EventEmitter<SelectOption>();

  isOpen = signal(false);

  constructor(private elementRef: ElementRef) {}

  toggleDropdown(): void {
    this.isOpen.update(value => !value);
  }

  selectOption(option: SelectOption): void {
    this.selected = option;
    this.selectedChange.emit(option);
    this.isOpen.set(false);
  }

  getDisplayValue(): string {
    if (this.selected) {
      return this.selected[this.displayKey] || '';
    }
    return this.placeholder;
  }

  isSelected(option: SelectOption): boolean {
    if (!this.selected) return false;
    return this.selected[this.valueKey] === option[this.valueKey];
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }
}

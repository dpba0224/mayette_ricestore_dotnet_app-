import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status',
  imports: [CommonModule],
  templateUrl: './status.html',
  styleUrl: './status.css',
})
export class Status {
  @Input() text: string = '';
  @Input() iconType: 'check' | 'close' = 'check';
  @Input() bg: string = 'bg-teal';
  @Input() color: string = 'text-teal';
}

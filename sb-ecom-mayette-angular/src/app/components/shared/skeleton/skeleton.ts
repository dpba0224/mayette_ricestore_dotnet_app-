import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './skeleton.html',
  styleUrl: './skeleton.css',
})
export class Skeleton {
  @Input() type: 'text' | 'circle' | 'rectangle' | 'card' = 'text';
  @Input() width: string = '100%';
  @Input() height: string = '1rem';
  @Input() count: number = 1;
  @Input() animated: boolean = true;

  get items(): number[] {
    return Array(this.count).fill(0);
  }

  get styles(): { [key: string]: string } {
    if (this.type === 'circle') {
      return {
        width: this.width,
        height: this.width,
        borderRadius: '50%'
      };
    }
    return {
      width: this.width,
      height: this.height
    };
  }
}

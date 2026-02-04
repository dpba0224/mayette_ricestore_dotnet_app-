import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  name = '';
  email = '';
  message = '';

  onSubmit(): void {
    console.log('Form submitted:', { name: this.name, email: this.email, message: this.message });
    // Handle form submission here
  }
}

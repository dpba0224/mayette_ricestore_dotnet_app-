import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  username = signal('');
  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  validationError = signal<string | null>(null);

  constructor(public authService: AuthService) {}

  onSubmit(): void {
    this.validationError.set(null);

    if (!this.username() || !this.email() || !this.password()) {
      this.validationError.set('All fields are required');
      return;
    }

    if (this.username().length < 3 || this.username().length > 20) {
      this.validationError.set('Username must be between 3 and 20 characters');
      return;
    }

    if (this.password() !== this.confirmPassword()) {
      this.validationError.set('Passwords do not match');
      return;
    }

    if (this.password().length < 8) {
      this.validationError.set('Password must be at least 8 characters');
      return;
    }

    this.authService.register({
      userName: this.username(),
      email: this.email(),
      password: this.password()
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(value => !value);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update(value => !value);
  }
}

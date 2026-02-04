import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  username = signal('');
  password = signal('');
  showPassword = signal(false);

  constructor(public authService: AuthService) {}

  onSubmit(): void {
    if (this.username() && this.password()) {
      this.authService.login({
        userName: this.username(),
        password: this.password()
      });
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(value => !value);
  }
}

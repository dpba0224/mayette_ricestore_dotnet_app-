import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CartService, AuthService, ThemeService } from '../../../services';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  navbarOpen = signal(false);
  userMenuOpen = signal(false);

  constructor(
    public cartService: CartService,
    public authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {}

  toggleNavbar(): void {
    this.navbarOpen.update(value => !value);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update(value => !value);
  }

  logout(): void {
    this.authService.logout();
    this.userMenuOpen.set(false);
    this.navbarOpen.set(false);
  }

  closeMenus(): void {
    this.userMenuOpen.set(false);
    this.navbarOpen.set(false);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}

import { Injectable, signal, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { User, LoginRequest, RegisterRequest, ApiResponse, UserInfoResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = environment.apiUrl;

  // State signals
  private _user = signal<User | null>(this.loadUserFromStorage());
  private _token = signal<string | null>(this.loadTokenFromStorage());
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);

  // Public readonly signals
  readonly user = this._user.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();

  // Computed signals
  readonly isAuthenticated = computed(() => !!this._token() && !!this._user());
  readonly isAdmin = computed(() => {
    const user = this._user();
    return user?.roles?.some(role => role.roleName === 'RoleAdmin') ?? false;
  });
  readonly isSeller = computed(() => {
    const user = this._user();
    return user?.roles?.some(role => role.roleName === 'RoleSeller') ?? false;
  });

  constructor(private http: HttpClient, private router: Router) {
    // Effect to persist auth state to localStorage
    effect(() => {
      const token = this._token();
      const user = this._user();
      if (token) {
        localStorage.setItem('jwtToken', token);
      } else {
        localStorage.removeItem('jwtToken');
      }
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        localStorage.removeItem('user');
      }
    });
  }

  private loadUserFromStorage(): User | null {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  }

  private loadTokenFromStorage(): string | null {
    return localStorage.getItem('jwtToken');
  }

  login(credentials: LoginRequest): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    this.http.post<ApiResponse<UserInfoResponse>>(`${this.apiUrl}/auth/signin`, credentials, {
      withCredentials: true
    }).subscribe({
      next: (response) => {
        if (!response.success || !response.data) {
          this._errorMessage.set(response.message || 'Login failed');
          this._isLoading.set(false);
          return;
        }
        const data = response.data;
        this._token.set(data.token);
        // Convert UserInfoResponse to User format
        const user: User = {
          userId: data.userId,
          firstName: '',
          lastName: '',
          mobileNumber: '',
          email: data.email,
          roles: data.roles.map((roleName, index) => ({
            roleId: index,
            roleName: roleName
          }))
        };
        this._user.set(user);
        this._isLoading.set(false);
        this.router.navigate(['/']);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(
          error?.error?.message || 'Login failed. Please check your credentials.'
        );
      }
    });
  }

  register(userData: RegisterRequest): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    this.http.post<ApiResponse<UserInfoResponse>>(`${this.apiUrl}/auth/signup`, userData).subscribe({
      next: (response) => {
        this._isLoading.set(false);
        if (!response.success) {
          this._errorMessage.set(response.message || 'Registration failed');
          return;
        }
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(
          error?.error?.message || 'Registration failed. Please try again.'
        );
      }
    });
  }

  logout(): void {
    this._token.set(null);
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  clearError(): void {
    this._errorMessage.set(null);
  }

  getAuthHeaders(): { Authorization: string } | {} {
    const token = this._token();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

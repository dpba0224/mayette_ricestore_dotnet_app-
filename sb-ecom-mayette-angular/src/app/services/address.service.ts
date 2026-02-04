import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Address } from '../models/user.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class AddressService {
  private apiUrl = environment.apiUrl;

  // State signals
  private _addresses = signal<Address[]>([]);
  private _selectedAddress = signal<Address | null>(null);
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);

  // Public readonly signals
  readonly addresses = this._addresses.asReadonly();
  readonly selectedAddress = this._selectedAddress.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.token();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  fetchAddresses(): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    this.http.get<Address[]>(`${this.apiUrl}/addresses`, {
      headers: this.getHeaders(),
      withCredentials: true
    }).subscribe({
      next: (addresses) => {
        this._addresses.set(addresses);
        this._isLoading.set(false);
        if (addresses.length > 0 && !this._selectedAddress()) {
          this._selectedAddress.set(addresses[0]);
        }
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(
          error?.error?.message || 'Failed to fetch addresses'
        );
      }
    });
  }

  addAddress(address: Omit<Address, 'addressId'>): Promise<Address | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    return new Promise((resolve) => {
      this.http.post<Address>(`${this.apiUrl}/addresses`, address, {
        headers: this.getHeaders(),
        withCredentials: true
      }).subscribe({
        next: (newAddress) => {
          this._addresses.update(addresses => [...addresses, newAddress]);
          this._selectedAddress.set(newAddress);
          this._isLoading.set(false);
          resolve(newAddress);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(
            error?.error?.message || 'Failed to add address'
          );
          resolve(null);
        }
      });
    });
  }

  updateAddress(addressId: number, address: Partial<Address>): Promise<Address | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    return new Promise((resolve) => {
      this.http.put<Address>(`${this.apiUrl}/addresses/${addressId}`, address, {
        headers: this.getHeaders(),
        withCredentials: true
      }).subscribe({
        next: (updatedAddress) => {
          this._addresses.update(addresses =>
            addresses.map(a => a.addressId === addressId ? updatedAddress : a)
          );
          if (this._selectedAddress()?.addressId === addressId) {
            this._selectedAddress.set(updatedAddress);
          }
          this._isLoading.set(false);
          resolve(updatedAddress);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(
            error?.error?.message || 'Failed to update address'
          );
          resolve(null);
        }
      });
    });
  }

  deleteAddress(addressId: number): Promise<boolean> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    return new Promise((resolve) => {
      this.http.delete(`${this.apiUrl}/addresses/${addressId}`, {
        headers: this.getHeaders(),
        withCredentials: true
      }).subscribe({
        next: () => {
          this._addresses.update(addresses =>
            addresses.filter(a => a.addressId !== addressId)
          );
          if (this._selectedAddress()?.addressId === addressId) {
            const remaining = this._addresses();
            this._selectedAddress.set(remaining.length > 0 ? remaining[0] : null);
          }
          this._isLoading.set(false);
          resolve(true);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(
            error?.error?.message || 'Failed to delete address'
          );
          resolve(false);
        }
      });
    });
  }

  selectAddress(address: Address): void {
    this._selectedAddress.set(address);
  }

  clearError(): void {
    this._errorMessage.set(null);
  }
}

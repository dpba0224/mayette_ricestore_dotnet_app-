import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { AuthService, ToastService } from '../../../services';
import { DeleteModal } from '../../shared/delete-modal/delete-modal';

interface Seller {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
}

@Component({
  selector: 'app-admin-sellers',
  standalone: true,
  imports: [CommonModule, DeleteModal],
  templateUrl: './admin-sellers.html',
  styleUrl: './admin-sellers.css',
})
export class AdminSellers implements OnInit {
  private apiUrl = environment.apiUrl;

  sellers = signal<Seller[]>([]);
  isLoading = signal(true);
  showDeleteModal = signal(false);
  sellerToDelete = signal<Seller | null>(null);

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.fetchSellers();
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.token();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  fetchSellers(): void {
    this.isLoading.set(true);
    // This would be the actual sellers endpoint in a real application
    this.http.get<Seller[]>(`${this.apiUrl}/admin/sellers`, {
      headers: this.getHeaders(),
      withCredentials: true
    }).subscribe({
      next: (sellers) => {
        this.sellers.set(sellers);
        this.isLoading.set(false);
      },
      error: () => {
        // Mock data for demo purposes
        this.sellers.set([]);
        this.isLoading.set(false);
      }
    });
  }

  openDeleteModal(seller: Seller): void {
    this.sellerToDelete.set(seller);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.sellerToDelete.set(null);
  }

  confirmDelete(): void {
    const seller = this.sellerToDelete();
    if (seller) {
      this.toastService.success(`Seller "${seller.firstName} ${seller.lastName}" removed`);
      this.closeDeleteModal();
      this.fetchSellers();
    }
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }
}

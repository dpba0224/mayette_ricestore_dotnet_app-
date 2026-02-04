import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../services/auth.service';
import { InventoryService } from '../../../services';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalCategories: number;
  totalSellers: number;
  totalRevenue: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private apiUrl = environment.apiUrl;

  stats = signal<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalCategories: 0,
    totalSellers: 0,
    totalRevenue: 0
  });
  isLoading = signal(true);

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    public inventoryService: InventoryService
  ) {}

  ngOnInit(): void {
    this.fetchDashboardStats();
    this.fetchLowStockAlerts();
  }

  private fetchLowStockAlerts(): void {
    this.inventoryService.fetchLowStockAlerts(0, 5);
    this.inventoryService.fetchLowStockCount();
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.token();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  private fetchDashboardStats(): void {
    // Fetch products count
    this.http.get<any>(`${this.apiUrl}/public/products?pageSize=1`, {
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this.stats.update(s => ({ ...s, totalProducts: response.totalElements || 0 }));
      }
    });

    // Fetch categories count
    this.http.get<any[]>(`${this.apiUrl}/public/categories`, {
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this.stats.update(s => ({ ...s, totalCategories: response.length || 0 }));
      }
    });

    // Fetch orders count (admin endpoint)
    this.http.get<any>(`${this.apiUrl}/admin/orders?pageSize=1`, {
      headers: this.getHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this.stats.update(s => ({
          ...s,
          totalOrders: response.totalElements || 0,
          totalRevenue: response.content?.reduce((acc: number, order: any) => acc + order.totalAmount, 0) || 0
        }));
      },
      error: () => {
        // If admin orders endpoint fails, try regular orders
        this.http.get<any>(`${this.apiUrl}/orders?pageSize=100`, {
          headers: this.getHeaders(),
          withCredentials: true
        }).subscribe({
          next: (response) => {
            this.stats.update(s => ({
              ...s,
              totalOrders: response.totalElements || response.content?.length || 0
            }));
          }
        });
      }
    });

    this.isLoading.set(false);
  }

  getStatIcon(type: string): string {
    const icons: { [key: string]: string } = {
      products: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
      orders: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
      categories: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
      revenue: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      lowStock: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
    };
    return icons[type] || icons['products'];
  }

  getStockStatus(quantity: number, threshold: number): string {
    if (quantity === 0) return 'out-of-stock';
    if (quantity <= threshold) return 'critical';
    return 'low';
  }
}

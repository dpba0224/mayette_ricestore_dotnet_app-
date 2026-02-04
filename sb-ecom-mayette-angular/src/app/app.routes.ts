import { Routes } from '@angular/router';
import { Home } from './components/home/home/home';
import { Products } from './components/products/products/products';
import { About } from './components/about/about';
import { Contact } from './components/contact/contact';
import { Cart } from './components/cart/cart/cart';
import { Login } from './components/auth/login/login';
import { Register } from './components/auth/register/register';
import { Checkout } from './components/checkout/checkout/checkout';
import { PaymentConfirmation } from './components/checkout/payment-confirmation/payment-confirmation';
import { AdminLayout } from './components/admin/admin-layout/admin-layout';
import { Dashboard } from './components/admin/dashboard/dashboard';
import { AdminProducts } from './components/admin/admin-products/admin-products';
import { AdminProductAdd } from './components/admin/admin-product-add/admin-product-add';
import { AdminCategories } from './components/admin/admin-categories/admin-categories';
import { AdminOrders } from './components/admin/admin-orders/admin-orders';
import { AdminSellers } from './components/admin/admin-sellers/admin-sellers';
import { InventoryDashboard } from './components/admin/inventory/inventory-dashboard/inventory-dashboard';
import { InventoryStock } from './components/admin/inventory/inventory-stock/inventory-stock';
import { InventorySuppliers } from './components/admin/inventory/inventory-suppliers/inventory-suppliers';
import { InventoryPurchaseOrders } from './components/admin/inventory/inventory-purchase-orders/inventory-purchase-orders';
import { InventoryBatches } from './components/admin/inventory/inventory-batches/inventory-batches';
import { InventoryAdjustments } from './components/admin/inventory/inventory-adjustments/inventory-adjustments';
import { InventoryTransactions } from './components/admin/inventory/inventory-transactions/inventory-transactions';
import { InventoryReports } from './components/admin/inventory/inventory-reports/inventory-reports';
import { authGuard, adminGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Public routes
  { path: '', component: Home },
  { path: 'products', component: Products },
  { path: 'about', component: About },
  { path: 'contact', component: Contact },
  { path: 'cart', component: Cart },

  // Auth routes (only accessible when not logged in)
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'register', component: Register, canActivate: [guestGuard] },

  // Protected routes (require authentication)
  { path: 'checkout', component: Checkout, canActivate: [authGuard] },
  { path: 'order-confirm', component: PaymentConfirmation, canActivate: [authGuard] },

  // Admin routes (require admin role)
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', component: Dashboard },
      { path: 'products', component: AdminProducts },
      { path: 'products/add', component: AdminProductAdd },
      { path: 'categories', component: AdminCategories },
      { path: 'orders', component: AdminOrders },
      { path: 'sellers', component: AdminSellers },
      // Inventory routes
      { path: 'inventory', component: InventoryDashboard },
      { path: 'inventory/stock', component: InventoryStock },
      { path: 'inventory/suppliers', component: InventorySuppliers },
      { path: 'inventory/purchase-orders', component: InventoryPurchaseOrders },
      { path: 'inventory/batches', component: InventoryBatches },
      { path: 'inventory/adjustments', component: InventoryAdjustments },
      { path: 'inventory/transactions', component: InventoryTransactions },
      { path: 'inventory/reports', component: InventoryReports },
    ]
  },

  // Wildcard route
  { path: '**', redirectTo: '' }
];

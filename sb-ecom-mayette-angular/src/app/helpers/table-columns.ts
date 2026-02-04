/**
 * Table column configurations for admin data tables
 * These can be used with Angular Material Table, ngx-datatable, or custom table implementations
 */

export interface TableColumn {
  key: string;
  header: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  type?: 'text' | 'number' | 'currency' | 'date' | 'image' | 'status' | 'actions';
  format?: (value: any) => string;
}

export interface ActionButton {
  icon: string;
  label: string;
  action: string;
  color?: 'primary' | 'danger' | 'success' | 'warning';
}

// Product table columns
export const productTableColumns: TableColumn[] = [
  { key: 'productId', header: 'ID', width: '80px', align: 'center' },
  { key: 'productName', header: 'Product Name', sortable: true },
  { key: 'price', header: 'Price', type: 'currency', width: '120px', align: 'right' },
  { key: 'quantity', header: 'Qty', width: '80px', align: 'center' },
  { key: 'specialPrice', header: 'Special Price', type: 'currency', width: '130px', align: 'right' },
  { key: 'description', header: 'Description' },
  { key: 'image', header: 'Image', type: 'image', width: '100px', align: 'center' }
];

export const productActionButtons: ActionButton[] = [
  { icon: 'upload', label: 'Upload Image', action: 'uploadImage', color: 'primary' },
  { icon: 'edit', label: 'Edit', action: 'edit', color: 'primary' },
  { icon: 'delete', label: 'Delete', action: 'delete', color: 'danger' },
  { icon: 'eye', label: 'View', action: 'view', color: 'success' }
];

// Order table columns
export const orderTableColumns: TableColumn[] = [
  { key: 'orderId', header: 'Order ID', width: '100px', align: 'center' },
  { key: 'email', header: 'Customer Email', sortable: true },
  { key: 'totalAmount', header: 'Total', type: 'currency', width: '120px', align: 'right' },
  { key: 'orderStatus', header: 'Status', type: 'status', width: '120px', align: 'center' },
  { key: 'orderDate', header: 'Date', type: 'date', width: '150px', sortable: true }
];

export const orderActionButtons: ActionButton[] = [
  { icon: 'edit', label: 'Edit', action: 'edit', color: 'primary' }
];

// Category table columns
export const categoryTableColumns: TableColumn[] = [
  { key: 'categoryId', header: 'ID', width: '80px', align: 'center' },
  { key: 'categoryName', header: 'Category Name', sortable: true }
];

export const categoryActionButtons: ActionButton[] = [
  { icon: 'edit', label: 'Edit', action: 'edit', color: 'primary' },
  { icon: 'delete', label: 'Delete', action: 'delete', color: 'danger' }
];

// Seller table columns
export const sellerTableColumns: TableColumn[] = [
  { key: 'sellerId', header: 'ID', width: '80px', align: 'center' },
  { key: 'userName', header: 'Username', sortable: true },
  { key: 'email', header: 'Email', sortable: true }
];

// Utility functions for formatting
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
};

export const formatDate = (value: string | Date): string => {
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const getStatusClass = (status: string): string => {
  const statusLower = status?.toLowerCase() || '';
  switch (statusLower) {
    case 'delivered':
    case 'completed':
    case 'active':
      return 'status-success';
    case 'pending':
    case 'processing':
      return 'status-warning';
    case 'cancelled':
    case 'failed':
    case 'inactive':
      return 'status-danger';
    default:
      return 'status-default';
  }
};

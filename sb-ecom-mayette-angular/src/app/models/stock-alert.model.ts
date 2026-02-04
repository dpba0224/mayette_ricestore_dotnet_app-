export interface LowStockAlert {
  productId: number;
  productName: string;
  productImage: string;
  categoryName: string;
  currentQuantity: number;
  reorderLevel: number;
  deficit: number;
}

export interface LowStockAlertResponse {
  content: LowStockAlert[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

export interface InventoryReport {
  reportType: string;
  generatedAt: string;
  totalItems: number;
  totalValue: number;
  data: any[];
}

export interface StockLevelItem {
  productId: number;
  productName: string;
  categoryName: string;
  quantityOnHand: number;
  quantityReserved: number;
  availableQuantity: number;
  unitCost: number;
  totalValue: number;
  reorderLevel: number;
  isLowStock: boolean;
}

export interface StockMovementItem {
  transactionId: number;
  transactionDate: string;
  productName: string;
  transactionType: string;
  quantity: number;
  referenceType: string;
  referenceId: number;
  performedBy: string;
  reason: string;
}

export interface StockValuationItem {
  categoryName: string;
  totalProducts: number;
  totalQuantity: number;
  totalValue: number;
}

export interface ExpiringBatchItem {
  batchId: number;
  batchNumber: string;
  categoryName: string;
  expirationDate: string;
  daysUntilExpiry: number;
  affectedProducts: number;
  totalQuantity: number;
}

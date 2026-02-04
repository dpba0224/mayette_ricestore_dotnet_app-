export interface Inventory {
  inventoryId: number;
  productId: number;
  productName: string;
  productImage: string;
  batchId: number | null;
  batchNumber: string | null;
  quantityOnHand: number;
  quantityReserved: number;
  availableQuantity: number;
  reorderLevel: number;
  unitCost: number;
  isLowStock: boolean;
  categoryName: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryResponse {
  content: Inventory[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

export interface StockAdjustment {
  productId: number;
  inventoryId?: number;
  adjustmentType: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  reason: string;
  batchId?: number;
}

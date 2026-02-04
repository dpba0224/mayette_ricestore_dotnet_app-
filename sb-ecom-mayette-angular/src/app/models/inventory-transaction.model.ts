export type TransactionType = 'IN' | 'OUT' | 'ADJUSTMENT';

export interface InventoryTransaction {
  transactionId: number;
  inventoryId: number;
  productId: number;
  productName: string;
  transactionType: TransactionType;
  quantity: number;
  referenceType: string;
  referenceId: number;
  reason: string | null;
  performedById: number;
  performedByName: string;
  transactionDate: string;
}

export interface InventoryTransactionResponse {
  content: InventoryTransaction[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

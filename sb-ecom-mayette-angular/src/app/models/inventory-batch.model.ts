export interface InventoryBatch {
  batchId: number;
  batchNumber: string;
  categoryId: number;
  categoryName: string;
  manufacturingDate: string;
  expirationDate: string;
  createdAt: string;
  isExpiringSoon: boolean;
  isExpired: boolean;
}

export interface InventoryBatchResponse {
  content: InventoryBatch[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

export interface CreateBatchRequest {
  batchNumber: string;
  categoryId: number;
  manufacturingDate: string;
  expirationDate: string;
}

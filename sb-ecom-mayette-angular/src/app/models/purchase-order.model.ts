export type PurchaseOrderStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'RECEIVED' | 'COMPLETED' | 'CANCELLED';

export interface PurchaseOrderItem {
  poItemId: number;
  poId: number;
  productId: number;
  productName: string;
  productImage: string;
  quantityOrdered: number;
  quantityReceived: number;
  remainingQuantity: number;
  unitCost: number;
  totalCost: number;
  isFullyReceived: boolean;
}

export interface PurchaseOrder {
  poId: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  status: PurchaseOrderStatus;
  orderDate: string;
  expectedDeliveryDate: string;
  receivedDate: string | null;
  totalAmount: number;
  notes: string;
  createdById: number;
  createdByName: string;
  approvedById: number | null;
  approvedByName: string | null;
  createdAt: string;
  updatedAt: string;
  items: PurchaseOrderItem[];
}

export interface PurchaseOrderResponse {
  content: PurchaseOrder[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

export interface CreatePurchaseOrderRequest {
  supplierId: number;
  expectedDeliveryDate: string;
  notes?: string;
  items: CreatePurchaseOrderItemRequest[];
}

export interface CreatePurchaseOrderItemRequest {
  productId: number;
  quantityOrdered: number;
  unitCost: number;
}

export interface ReceiveItemRequest {
  poItemId: number;
  quantityReceived: number;
}

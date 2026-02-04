export interface Supplier {
  supplierId: number;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierResponse {
  content: Supplier[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

export interface ProductSupplier {
  id: number;
  productId: number;
  supplierId: number;
  supplierName: string;
  unitCost: number;
  isPreferred: boolean;
}

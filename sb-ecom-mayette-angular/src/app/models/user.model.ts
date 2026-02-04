export interface User {
  userId: number;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  password?: string;
  roles: Role[];
  addresses?: Address[];
}

export interface Role {
  roleId: number;
  roleName: string;
}

export interface Address {
  addressId: number;
  street: string;
  buildingName: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

export interface LoginRequest {
  userName: string;
  password: string;
}

export interface RegisterRequest {
  userName: string;
  email: string;
  password: string;
}

// Backend returns wrapped ApiResponse<UserInfoResponse> format
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UserInfoResponse {
  userId: number;
  userName: string;
  email: string;
  roles: string[];
  token: string;
}

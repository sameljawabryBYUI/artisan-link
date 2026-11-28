export type UserRole = 'buyer' | 'artisan';
export type OrderStatus = 'pending' | 'confirmed' | 'cancelled';

export interface ProductContact {
  whatsapp?: string;
  email?: string;
}

export interface UserDTO {
  _id: string;
  githubId: string;
  name: string;
  role: UserRole;
  avatarUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductDTO {
  _id: string;
  artisanId: string;
  artisanName: string;
  title: string;
  description: string;
  category: string;
  country: string;
  price: number;
  imageUrl?: string;
  contact: ProductContact;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderDTO {
  _id: string;
  buyerId: string;
  productId: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}
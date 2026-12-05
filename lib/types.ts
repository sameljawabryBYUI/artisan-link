export type ProductView = {
  _id: string;
  title: string;
  description: string;
  price: number;
  imageUrl?: string;
  artisanName: string;
  category: string;
  country: string;
  contact?: {
    whatsapp?: string;
    email?: string;
  };
};

export type OrderProductView = {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string | null;
  category?: string;
  artisanName: string;
};

export type OrderStatus = 'pending' | 'shipped' | 'completed';

export type OrderView = {
  id: string;
  status: string;
  createdAt: string;
  /** Who placed the order. Shown to the artisan in "Orders received". */
  buyerName?: string;
  product: OrderProductView | null;
};

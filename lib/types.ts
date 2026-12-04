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
  artisanName: string;
};

export type OrderView = {
  id: string;
  status: string;
  createdAt: string;
  product: OrderProductView | null;
};

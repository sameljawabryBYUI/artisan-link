type ProductRecord = {
  _id: { toString(): string };
  artisanId: { toString(): string };
  title: string;
  description: string;
  category: string;
  country: string;
  price: number;
  imageUrl?: string;
  artisanName: string;
  contact?: {
    whatsapp?: string;
    email?: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
};

export function serializeProduct(product: ProductRecord) {
  return {
    _id: product._id.toString(),
    artisanId: product.artisanId.toString(),
    title: product.title,
    description: product.description,
    category: product.category,
    country: product.country,
    price: product.price,
    ...(product.imageUrl ? { imageUrl: product.imageUrl } : {}),
    artisanName: product.artisanName,
    ...(product.contact?.whatsapp ? { whatsapp: product.contact.whatsapp } : {}),
    ...(product.contact?.email ? { email: product.contact.email } : {}),
    contact: {
      ...(product.contact?.whatsapp ? { whatsapp: product.contact.whatsapp } : {}),
      ...(product.contact?.email ? { email: product.contact.email } : {}),
    },
    ...(product.createdAt ? { createdAt: product.createdAt } : {}),
    ...(product.updatedAt ? { updatedAt: product.updatedAt } : {}),
  };
}

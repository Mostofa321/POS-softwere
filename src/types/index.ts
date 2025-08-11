export interface ProductItem {
  id: number;
  branchId: number;
  productName: string;
  variationProductId: number;
  productId: number;
  sku: string;
  size: string | null;
  color: string | null;
  stock: number;
  category?: string | null;
  subCategory?: string | null;
  price: number;
  sellPrice: number;
  discount: number;
  discountPrice: number;
  wholePrice: number;
  stockAdjustment?: any;
  unique: boolean;
}

export interface ApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: ProductItem[];
}

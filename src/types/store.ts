export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  specifications: string;
  material: string;
  tags: string[];
  price: number;
  sale_price: number | null;
  sizes: string[];
  colours: string[];
  variants: Record<string, number>;
  images: string[];
  variant_images: Record<string, string>;
  status: "draft" | "available" | "out_of_stock" | "unpublished";
  is_new: boolean;
  is_featured: boolean;
  is_trending: boolean;
  is_sale: boolean;
  supplier_name?: string;
  supplier_cost?: number | null;
  supplier_notes?: string;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
};

export type CartItem = {
  productId: string;
  name: string;
  image: string;
  price: number;
  size: string;
  colour: string;
  quantity: number;
};

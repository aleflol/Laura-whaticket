import Product from "../../models/Product";

interface ProductData {
  name: string;
  description?: string;
  image?: string;
  storeLink?: string;
  priceFrom?: number;
  priceTo?: number;
  variations?: any;
  stock?: number;
  type: string;
  active?: boolean;
  companyId: number;
}

const CreateProductService = async (productData: ProductData): Promise<Product> => {
  const product = await Product.create(productData);
  return product;
};

export default CreateProductService;
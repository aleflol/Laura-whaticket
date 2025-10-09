import AppError from "../../errors/AppError";
import Product from "../../models/Product";

interface ProductData {
  name?: string;
  description?: string;
  priceFrom?: number;
  priceTo?: number;
  variations?: any;
  stock?: number;
  type?: string;
  active?: boolean;
}

const UpdateProductService = async (
  productData: ProductData,
  productId: string | number,
  companyId: number
): Promise<Product> => {
  const product = await Product.findOne({
    where: {
      id: productId,
      companyId
    }
  });

  if (!product) {
    throw new AppError("ERR_NO_PRODUCT_FOUND", 404);
  }

  await product.update(productData);

  return product;
};

export default UpdateProductService;
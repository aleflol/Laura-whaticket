import AppError from "../../errors/AppError";
import Product from "../../models/Product";

const ShowProductService = async (id: string | number, companyId: number): Promise<Product> => {
  const product = await Product.findOne({
    where: {
      id,
      companyId
    }
  });

  if (!product) {
    throw new AppError("ERR_NO_PRODUCT_FOUND", 404);
  }

  return product;
};

export default ShowProductService;
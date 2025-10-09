import AppError from "../../errors/AppError";
import Product from "../../models/Product";

const BulkDeleteProductService = async (productIds: number[], companyId: number): Promise<void> => {
  const products = await Product.findAll({
    where: {
      id: productIds,
      companyId
    }
  });

  if (products.length !== productIds.length) {
    throw new AppError("ERR_SOME_PRODUCTS_NOT_FOUND", 404);
  }

  await Product.destroy({
    where: {
      id: productIds,
      companyId
    }
  });
};

export default BulkDeleteProductService;
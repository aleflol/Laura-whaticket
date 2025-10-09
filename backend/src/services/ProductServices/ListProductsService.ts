import { Op } from "sequelize";
import Product from "../../models/Product";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  companyId: number;
}

interface Response {
  products: Product[];
  count: number;
  hasMore: boolean;
}

const ListProductsService = async ({
  searchParam = "",
  pageNumber = "1",
  companyId
}: Request): Promise<Response> => {
  const whereCondition = {
    companyId,
    ...(searchParam && {
      name: {
        [Op.iLike]: `%${searchParam}%`
      }
    })
  };

  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: products } = await Product.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["name", "ASC"]]
  });

  const hasMore = count > offset + products.length;

  return {
    products,
    count,
    hasMore
  };
};

export default ListProductsService;
import LeadList from "../../models/LeadList";
import LeadListItem from "../../models/LeadListItem";
import AppError from "../../errors/AppError";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
  companyId: number;
}

interface Response {
  leadLists: LeadList[];
  count: number;
  hasMore: boolean;
}

const ListService = async ({
  searchParam = "",
  pageNumber = "1",
  companyId
}: Request): Promise<Response> => {
  const whereCondition: any = {
    companyId
  };

  if (searchParam) {
    whereCondition.name = {
      [require("sequelize").Op.iLike]: `%${searchParam}%`
    };
  }

  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: leadLists } = await LeadList.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["createdAt", "DESC"]],
    include: [
      {
        model: LeadListItem,
        as: "leads",
        required: false,
        attributes: ["id", "name", "number", "isConverted", "quality"]
      }
    ]
  });

  const hasMore = count > offset + leadLists.length;

  return {
    leadLists,
    count,
    hasMore
  };
};

export default ListService;
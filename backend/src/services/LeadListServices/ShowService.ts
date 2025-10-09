import LeadList from "../../models/LeadList";
import LeadListItem from "../../models/LeadListItem";
import AppError from "../../errors/AppError";

const ShowService = async (id: string | number, companyId: number): Promise<LeadList> => {
  const leadList = await LeadList.findOne({
    where: {
      id,
      companyId
    },
    include: [
      {
        model: LeadListItem,
        as: "leads",
        order: [["createdAt", "DESC"]]
      }
    ]
  });

  if (!leadList) {
    throw new AppError("ERR_NO_LEADLIST_FOUND", 404);
  }

  return leadList;
};

export default ShowService;
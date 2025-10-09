import * as Yup from "yup";
import AppError from "../../errors/AppError";
import LeadList from "../../models/LeadList";

interface LeadListData {
  name?: string;
  description?: string;
  sourceConfig?: any;
  status?: string;
}

const UpdateService = async (
  leadListId: string | number,
  leadListData: LeadListData,
  companyId: number
): Promise<LeadList> => {
  const schema = Yup.object().shape({
    name: Yup.string().min(3, "ERR_LEADLIST_INVALID_NAME"),
    status: Yup.string().oneOf(['ATIVA', 'INATIVA', 'COLETANDO', 'FINALIZADA'])
  });

  const { name, description, sourceConfig, status } = leadListData;

  try {
    await schema.validate({ name, status });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const leadList = await LeadList.findOne({
    where: { id: leadListId, companyId },
    include: ["leads"]
  });

  if (!leadList) {
    throw new AppError("ERR_NO_LEADLIST_FOUND", 404);
  }

  // Se mudando o nome, verifica se não existe outro com o mesmo nome
  if (name && name !== leadList.name) {
    const existingList = await LeadList.findOne({
      where: { name, companyId, id: { [require("sequelize").Op.ne]: leadListId } }
    });

    if (existingList) {
      throw new AppError("ERR_LEADLIST_NAME_EXISTS");
    }
  }

  await leadList.update({
    name: name || leadList.name,
    description: description !== undefined ? description : leadList.description,
    sourceConfig: sourceConfig !== undefined ? sourceConfig : leadList.sourceConfig,
    status: status || leadList.status
  });

  await leadList.reload();
  return leadList;
};

export default UpdateService;
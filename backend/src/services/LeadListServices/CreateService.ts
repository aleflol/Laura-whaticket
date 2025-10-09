import * as Yup from "yup";
import AppError from "../../errors/AppError";
import LeadList from "../../models/LeadList";

interface Request {
  name: string;
  description?: string;
  source: string;
  sourceConfig?: any;
  status?: string;
  companyId: number;
}

const CreateService = async (data: Request): Promise<LeadList> => {
  const { name, source, companyId } = data;

  const schema = Yup.object().shape({
    name: Yup.string()
      .min(3, "ERR_LEADLIST_INVALID_NAME")
      .required("ERR_LEADLIST_NAME_REQUIRED"),
    source: Yup.string()
      .oneOf(['n8n', 'apify', 'manual', 'google_maps', 'instagram', 'facebook', 'linkedin'])
      .required("ERR_LEADLIST_SOURCE_REQUIRED"),
    companyId: Yup.number().required()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new AppError(err.message);
  }

  // Verifica se já existe uma lista com o mesmo nome na empresa
  const existingList = await LeadList.findOne({
    where: { name, companyId }
  });

  if (existingList) {
    throw new AppError("ERR_LEADLIST_NAME_EXISTS");
  }

  const leadList = await LeadList.create({
    ...data,
    status: data.status || "ATIVA",
    totalLeads: 0,
    convertedToContacts: 0
  });

  await leadList.reload({
    include: ["leads"]
  });

  return leadList;
};

export default CreateService;
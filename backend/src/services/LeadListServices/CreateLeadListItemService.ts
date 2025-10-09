import * as Yup from "yup";
import AppError from "../../errors/AppError";
import LeadListItem from "../../models/LeadListItem";

interface Request {
  name: string;
  number: string;
  email?: string;
  customFields?: any;
  source?: string;
  sourceUrl?: string;
  quality?: number;
  notes?: string;
  leadListId: number;
}

const CreateService = async (data: Request): Promise<LeadListItem> => {
  const { name, number, leadListId } = data;

  const schema = Yup.object().shape({
    name: Yup.string()
      .min(2, "ERR_LEADLISTITEM_INVALID_NAME")
      .required("ERR_LEADLISTITEM_NAME_REQUIRED"),
    number: Yup.string()
      .matches(/^\+?\d{10,15}$/, "ERR_LEADLISTITEM_INVALID_NUMBER")
      .required("ERR_LEADLISTITEM_NUMBER_REQUIRED"),
    email: Yup.string().email("ERR_LEADLISTITEM_INVALID_EMAIL").nullable(),
    leadListId: Yup.number().required()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new AppError(err.message);
  }

  // Verifica se o número já existe nesta lista
  const existingItem = await LeadListItem.findOne({
    where: { number, leadListId }
  });

  if (existingItem) {
    throw new AppError("ERR_LEADLISTITEM_NUMBER_EXISTS");
  }

  const leadListItem = await LeadListItem.create({
    ...data,
    isConverted: false,
    quality: data.quality || 5
  });

  return leadListItem;
};

export default CreateService;
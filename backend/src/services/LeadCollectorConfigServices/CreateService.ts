import * as Yup from "yup";
import AppError from "../../errors/AppError";
import LeadCollectorConfig from "../../models/LeadCollectorConfig";

interface Request {
  name: string;
  source: string;
  config?: any;
  webhookUrl?: string;
  apiKey?: string;
  fieldMapping?: any;
  filters?: any;
  companyId: number;
}

const CreateService = async (data: Request): Promise<LeadCollectorConfig> => {
  const { name, source, companyId } = data;

  const schema = Yup.object().shape({
    name: Yup.string()
      .min(3, "ERR_COLLECTOR_INVALID_NAME")
      .required("ERR_COLLECTOR_NAME_REQUIRED"),
    source: Yup.string()
      .oneOf(['n8n', 'apify', 'google_maps', 'instagram', 'facebook', 'linkedin'])
      .required("ERR_COLLECTOR_SOURCE_REQUIRED"),
    companyId: Yup.number().required()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new AppError(err.message);
  }

  // Verifica se já existe um collector com o mesmo nome na empresa
  const existingCollector = await LeadCollectorConfig.findOne({
    where: { name, companyId }
  });

  if (existingCollector) {
    throw new AppError("ERR_COLLECTOR_NAME_EXISTS");
  }

  const collectorConfig = await LeadCollectorConfig.create({
    ...data,
    isActive: true,
    totalCollected: 0,
    errorCount: 0
  });

  return collectorConfig;
};

export default CreateService;
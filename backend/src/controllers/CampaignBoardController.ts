import { Request, Response } from "express";
import * as Yup from "yup";

import CreateService from "../services/CampaignBoardServices/CreateService";
import ShowService from "../services/CampaignBoardServices/ShowService";
import MoveContactService from "../services/CampaignBoardServices/MoveContactService";
import BulkSendToStageService from "../services/CampaignBoardServices/BulkSendToStageService";

import AppError from "../errors/AppError";

// Mostrar board da campanha (ou criar se não existir)
export const show = async (req: Request, res: Response): Promise<Response> => {
  const { campaignId } = req.params;
  const { companyId } = req.user;

  const boardData = await ShowService(Number(campaignId), companyId);

  return res.status(200).json(boardData);
};

// Criar board para campanha
export const store = async (req: Request, res: Response): Promise<Response> => {
  const { campaignId } = req.params;
  const { companyId } = req.user;
  const { name } = req.body;

  const board = await CreateService({
    campaignId: Number(campaignId),
    companyId,
    name
  });

  return res.status(200).json(board);
};

// Mover contato entre stages (drag & drop)
export const moveContact = async (req: Request, res: Response): Promise<Response> => {
  const { campaignId } = req.params;
  const { companyId, id: userId } = req.user;
  const { contactListItemId, fromStageId, toStageId, notes, metadata } = req.body;

  const schema = Yup.object().shape({
    contactListItemId: Yup.number().required(),
    toStageId: Yup.number().required(),
    fromStageId: Yup.number(),
    notes: Yup.string(),
    metadata: Yup.object()
  });

  try {
    await schema.validate(req.body);
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const contactStage = await MoveContactService({
    contactListItemId,
    fromStageId,
    toStageId,
    userId: Number(userId),
    notes,
    metadata
  });

  // Aqui você pode emitir via Socket.IO para atualizar em tempo real
  // const io = getIO();
  // io.emit(`company-${companyId}-campaign-${campaignId}-board`, {
  //   action: "contact_moved",
  //   data: contactStage
  // });

  return res.status(200).json(contactStage);
};

// Enviar mensagem para todos da stage
export const bulkSendToStage = async (req: Request, res: Response): Promise<Response> => {
  const { campaignId } = req.params;
  const { companyId, id: userId } = req.user;
  const { stageId, message, templateId, delay = 0 } = req.body;

  const schema = Yup.object().shape({
    stageId: Yup.number().required(),
    message: Yup.string(),
    templateId: Yup.number(),
    delay: Yup.number()
  });

  try {
    await schema.validate(req.body);
  } catch (err: any) {
    throw new AppError(err.message);
  }

  if (!message && !templateId) {
    throw new AppError("Message or template ID is required", 400);
  }

  const result = await BulkSendToStageService({
    stageId,
    message,
    templateId,
    campaignId: Number(campaignId),
    companyId,
    userId: Number(userId),
    delay
  });

  return res.status(200).json(result);
};

// Estatísticas do board
export const stats = async (req: Request, res: Response): Promise<Response> => {
  const { campaignId } = req.params;
  const { companyId } = req.user;

  const boardData = await ShowService(Number(campaignId), companyId);

  // Retorna apenas as métricas
  return res.status(200).json(boardData.metrics);
};
import { Request, Response } from "express";
import * as Yup from "yup";

import CreateService from "../services/LeadListServices/CreateService";
import ListService from "../services/LeadListServices/ListService";
import ShowService from "../services/LeadListServices/ShowService";
import UpdateService from "../services/LeadListServices/UpdateService";
import DeleteService from "../services/LeadListServices/DeleteService";
import LeadCollectorService from "../services/LeadCollectorService";

import AppError from "../errors/AppError";

type IndexQuery = {
  searchParam?: string;
  pageNumber?: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const { searchParam, pageNumber }: IndexQuery = req.query;

  const { leadLists, count, hasMore } = await ListService({
    searchParam,
    pageNumber,
    companyId
  });

  return res.json({ leadLists, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const newLeadList = { ...req.body, companyId };

  const leadList = await CreateService(newLeadList);

  return res.status(200).json(leadList);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { leadListId } = req.params;
  const { companyId } = req.user;

  const leadList = await ShowService(leadListId, companyId);

  return res.status(200).json(leadList);
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  const { leadListId } = req.params;
  const { companyId } = req.user;
  const leadListData = req.body;

  const leadList = await UpdateService(leadListId, leadListData, companyId);

  return res.status(200).json(leadList);
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const { leadListId } = req.params;
  const { companyId } = req.user;

  await DeleteService(leadListId, companyId);

  return res.status(200).json({ message: "Lead list deleted" });
};

// Webhook para receber leads de fontes externas
export const webhook = async (req: Request, res: Response): Promise<Response> => {
  const { source } = req.params;
  const { companyId } = req.query;
  const webhookData = req.body;

  if (!companyId) {
    throw new AppError("Company ID is required", 400);
  }

  try {
    await LeadCollectorService.processWebhook(webhookData, source, Number(companyId));
    return res.status(200).json({ message: "Webhook processed successfully" });
  } catch (error) {
    console.error("Webhook error:", error);
    return res.status(500).json({ error: "Webhook processing failed" });
  }
};

// Converter LeadList para ContactList
export const convertToContacts = async (req: Request, res: Response): Promise<Response> => {
  const { leadListId } = req.params;
  const { companyId } = req.user;
  const { contactListName, qualityThreshold = 1 } = req.body;

  const schema = Yup.object().shape({
    contactListName: Yup.string().required("Contact list name is required"),
    qualityThreshold: Yup.number().min(1).max(10)
  });

  try {
    await schema.validate({ contactListName, qualityThreshold });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const contactList = await LeadCollectorService.convertToContactList(
    Number(leadListId),
    contactListName,
    companyId,
    qualityThreshold
  );

  return res.status(200).json(contactList);
};

// Adicionar leads manualmente
export const addLeads = async (req: Request, res: Response): Promise<Response> => {
  const { leadListId } = req.params;
  const { companyId } = req.user;
  const { leads } = req.body;

  const schema = Yup.object().shape({
    leads: Yup.array().of(
      Yup.object().shape({
        name: Yup.string().required(),
        number: Yup.string().required(),
        email: Yup.string().email(),
        quality: Yup.number().min(1).max(10)
      })
    ).required()
  });

  try {
    await schema.validate({ leads });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  await LeadCollectorService.addLeadsToList(Number(leadListId), leads, companyId);

  return res.status(200).json({ message: "Leads added successfully" });
};
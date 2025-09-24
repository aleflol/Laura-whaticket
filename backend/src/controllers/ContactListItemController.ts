import * as Yup from "yup";
import { Request, Response } from "express";
import { getIO } from "../libs/socket";

import ListService from "../services/ContactListItemService/ListService";
import CreateService from "../services/ContactListItemService/CreateService";
import ShowService from "../services/ContactListItemService/ShowService";
import UpdateService from "../services/ContactListItemService/UpdateService";
import DeleteService from "../services/ContactListItemService/DeleteService";
import FindService from "../services/ContactListItemService/FindService";

import ContactListItem from "../models/ContactListItem";

import AppError from "../errors/AppError";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
  companyId: string | number;
  contactListId: string | number;
};

type StoreData = {
  name: string;
  number: string;
  contactListId: number;
  companyId?: string;
  email?: string;
};

type FindParams = {
  companyId: number;
  contactListId: number;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber, contactListId } = req.query as IndexQuery;
  const { companyId } = req.user;

  const { contacts, count, hasMore } = await ListService({
    searchParam,
    pageNumber,
    companyId,
    contactListId
  });

  return res.json({ contacts, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const data = req.body as StoreData;

  const schema = Yup.object().shape({
    name: Yup.string().required()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const record = await CreateService({
    ...data,
    companyId
  });

  const io = getIO();
  io.emit(`company-${companyId}-ContactListItem`, {
    action: "create",
    record
  });

  return res.status(200).json(record);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;

    // Validação básica do ID
    if (!id || (typeof id === 'string' && id.trim() === '')) {
      return res.status(400).json({ 
        error: "ID inválido fornecido",
        code: "ERR_INVALID_ID" 
      });
    }

    const record = await ShowService(id);
    return res.status(200).json(record);
  } catch (error: any) {
    // Log do erro para debugging
    console.error(`❌ Erro no controller show ContactListItem - ID: ${req.params.id}`, error);

    // Se for erro 404 conhecido, retornar resposta amigável
    if (error.statusCode === 404) {
      return res.status(404).json({
        error: "Item da lista de contatos não encontrado",
        code: "ERR_NO_CONTACTLISTITEM_FOUND"
      });
    }

    // Para outros erros, retornar erro genérico
    return res.status(500).json({
      error: "Erro interno do servidor",
      code: "ERR_INTERNAL_SERVER_ERROR"
    });
  }
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const data = req.body as StoreData;
    const { companyId } = req.user;
    const { id } = req.params;

    // Validação básica do ID
    if (!id || (typeof id === 'string' && id.trim() === '')) {
      return res.status(400).json({ 
        error: "ID inválido fornecido",
        code: "ERR_INVALID_ID" 
      });
    }

    const schema = Yup.object().shape({
      name: Yup.string().required()
    });

    try {
      await schema.validate(data);
    } catch (err: any) {
      return res.status(400).json({
        error: err.message,
        code: "ERR_VALIDATION_ERROR"
      });
    }

    const record = await UpdateService({
      ...data,
      id
    });

    const io = getIO();
    io.emit(`company-${companyId}-ContactListItem`, {
      action: "update",
      record
    });

    return res.status(200).json(record);
  } catch (error: any) {
    console.error(`❌ Erro no controller update ContactListItem - ID: ${req.params.id}`, error);

    if (error.statusCode === 404) {
      return res.status(404).json({
        error: "Item da lista de contatos não encontrado",
        code: "ERR_NO_CONTACTLISTITEM_FOUND"
      });
    }

    return res.status(500).json({
      error: "Erro interno do servidor",
      code: "ERR_INTERNAL_SERVER_ERROR"
    });
  }
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const { companyId } = req.user;

    // Validação básica do ID
    if (!id || (typeof id === 'string' && id.trim() === '')) {
      return res.status(400).json({ 
        error: "ID inválido fornecido",
        code: "ERR_INVALID_ID" 
      });
    }

    await DeleteService(id);

    const io = getIO();
    io.emit(`company-${companyId}-ContactListItem`, {
      action: "delete",
      id
    });

    return res.status(200).json({ message: "Contact deleted" });
  } catch (error: any) {
    console.error(`❌ Erro no controller remove ContactListItem - ID: ${req.params.id}`, error);

    if (error.statusCode === 404) {
      return res.status(404).json({
        error: "Item da lista de contatos não encontrado",
        code: "ERR_NO_CONTACTLISTITEM_FOUND"
      });
    }

    return res.status(500).json({
      error: "Erro interno do servidor",
      code: "ERR_INTERNAL_SERVER_ERROR"
    });
  }
};

export const findList = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const params = req.query as unknown as FindParams;
  const records: ContactListItem[] = await FindService(params);

  return res.status(200).json(records);
};

import * as Yup from "yup";
import { Request, Response } from "express";
import { getIO } from "../libs/socket";

import ListProductsService from "../services/ProductServices/ListProductsService";
import CreateProductService from "../services/ProductServices/CreateProductService";
import ShowProductService from "../services/ProductServices/ShowProductService";
import UpdateProductService from "../services/ProductServices/UpdateProductService";
import DeleteProductService from "../services/ProductServices/DeleteProductService";
import BulkDeleteProductService from "../services/ProductServices/BulkDeleteProductService";
import DuplicateProductService from "../services/ProductServices/DuplicateProductService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

type StoreData = {
  name: string;
  description?: string;
  image?: string;
  storeLink?: string;
  priceFrom?: number;
  priceTo?: number;
  variations?: any;
  stock?: number;
  type: string;
};

type UpdateData = {
  name?: string;
  description?: string;
  image?: string;
  storeLink?: string;
  priceFrom?: number;
  priceTo?: number;
  variations?: any;
  stock?: number;
  type?: string;
  active?: boolean;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;
  const { companyId } = req.user;

  const { products, count, hasMore } = await ListProductsService({
    searchParam,
    pageNumber,
    companyId
  });

  return res.json({ products, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const data = req.body as StoreData;

  const schema = Yup.object().shape({
    name: Yup.string().required(),
    description: Yup.string(),
    image: Yup.string().nullable(),
    storeLink: Yup.string().url().nullable(),
    priceFrom: Yup.number().nullable().positive(),
    priceTo: Yup.number().nullable().positive(),
    variations: Yup.mixed(),
    stock: Yup.number().nullable().integer().min(0),
    type: Yup.string().oneOf(["product", "service"]).required()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new Error(err.message);
  }

  const product = await CreateProductService({
    ...data,
    companyId
  });

  const io = getIO();
  io.emit(`company-${companyId}-product`, {
    action: "create",
    product
  });

  return res.status(200).json(product);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { productId } = req.params;
  const { companyId } = req.user;

  const product = await ShowProductService(productId, companyId);

  return res.status(200).json(product);
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const data = req.body as UpdateData;
  const { productId } = req.params;

  const schema = Yup.object().shape({
    name: Yup.string(),
    description: Yup.string(),
    image: Yup.string().nullable(),
    storeLink: Yup.string().url().nullable(),
    priceFrom: Yup.number().nullable().positive(),
    priceTo: Yup.number().nullable().positive(),
    variations: Yup.mixed(),
    stock: Yup.number().nullable().integer().min(0),
    type: Yup.string().oneOf(["product", "service"]),
    active: Yup.boolean()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new Error(err.message);
  }

  const product = await UpdateProductService(data, productId, companyId);

  const io = getIO();
  io.emit(`company-${companyId}-product`, {
    action: "update",
    product
  });

  return res.status(200).json(product);
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const { productId } = req.params;
  const { companyId } = req.user;

  await DeleteProductService(productId, companyId);

  const io = getIO();
  io.emit(`company-${companyId}-product`, {
    action: "delete",
    productId
  });

  return res.status(200).json({ message: "Product deleted" });
};

export const bulkDelete = async (req: Request, res: Response): Promise<Response> => {
  const { productIds } = req.body;
  const { companyId } = req.user;

  const schema = Yup.object().shape({
    productIds: Yup.array().of(Yup.number().required()).required()
  });

  try {
    await schema.validate({ productIds });
  } catch (err: any) {
    throw new Error(err.message);
  }

  await BulkDeleteProductService(productIds, companyId);

  const io = getIO();
  io.emit(`company-${companyId}-product`, {
    action: "bulkDelete",
    productIds
  });

  return res.status(200).json({ message: "Products deleted" });
};

export const duplicate = async (req: Request, res: Response): Promise<Response> => {
  const { productId } = req.params;
  const { companyId } = req.user;

  const duplicatedProduct = await DuplicateProductService(productId, companyId);

  const io = getIO();
  io.emit(`company-${companyId}-product`, {
    action: "create",
    product: duplicatedProduct
  });

  return res.status(200).json(duplicatedProduct);
};
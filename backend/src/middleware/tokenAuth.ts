import { Request, Response, NextFunction } from "express";

import AppError from "../errors/AppError";
import Whatsapp from "../models/Whatsapp";

type HeaderParams = {
  Bearer: string;
};

const tokenAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    console.log("🔐 [TOKENAUTH] Headers recebidos:", req.headers.authorization);
    
    if (!req.headers.authorization) {
      console.log("❌ [TOKENAUTH] Nenhum header Authorization encontrado");
      throw new Error("No authorization header");
    }

    const token = req.headers.authorization.replace('Bearer ', '');
    console.log("🔑 [TOKENAUTH] Token extraído:", token);
    
    const whatsapp = await Whatsapp.findOne({ where: { token } });
    console.log("📱 [TOKENAUTH] WhatsApp encontrado:", whatsapp ? `ID: ${whatsapp.id}, Nome: ${whatsapp.name}` : "NENHUM");
    
    if (whatsapp) {
      req.params = {
        ...req.params,
        whatsappId: whatsapp.id.toString()
      }
      console.log("✅ [TOKENAUTH] Token válido, whatsappId definido:", whatsapp.id);
      return next();
    } else {
      console.log("❌ [TOKENAUTH] Token não encontrado no banco");
      throw new Error("Token not found");
    }
  } catch (err) {
    console.log("💥 [TOKENAUTH] Erro:", err.message);
    throw new AppError(
      "Invalid token. We'll try to assign a new one on next request",
      403
    );
  }
};

export default tokenAuth;

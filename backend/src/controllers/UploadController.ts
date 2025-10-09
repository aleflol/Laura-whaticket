import { Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configuração do multer para upload de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const { companyId } = req.user;
    const uploadPath = path.join(__dirname, "..", "..", "public", "companies", companyId.toString(), "products");
    
    // Criar diretórios se não existirem
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, `product-${uniqueSuffix}${extension}`);
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  // Aceitar apenas imagens
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Apenas arquivos de imagem são permitidos!'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB máximo
  }
});

export const uploadProductImage = upload.single('image');

export const uploadImage = async (req: Request, res: Response): Promise<Response> => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Nenhuma imagem foi enviada" });
    }

    const { companyId } = req.user;
    const { oldImagePath } = req.body; // Caminho da imagem antiga para deletar
    
    // Se há uma imagem antiga, deletar ela
    if (oldImagePath) {
      const oldImageFullPath = path.join(__dirname, "..", "..", "public", oldImagePath);
      if (fs.existsSync(oldImageFullPath)) {
        try {
          fs.unlinkSync(oldImageFullPath);
          console.log('Imagem antiga deletada:', oldImagePath);
        } catch (deleteError) {
          console.error('Erro ao deletar imagem antiga:', deleteError);
          // Não falhar o upload se não conseguir deletar a imagem antiga
        }
      }
    }

    const imagePath = `/companies/${companyId}/products/${req.file.filename}`;

    return res.json({
      message: "Imagem enviada com sucesso",
      imageUrl: imagePath,
      filename: req.file.filename
    });
  } catch (error) {
    console.error("Erro no upload:", error);
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
};
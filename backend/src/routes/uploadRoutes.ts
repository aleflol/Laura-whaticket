import { Router } from "express";
import isAuth from "../middleware/isAuth";
import { uploadProductImage, uploadImage } from "../controllers/UploadController";

const uploadRoutes = Router();

uploadRoutes.post("/products/image", isAuth, uploadProductImage, uploadImage);

export default uploadRoutes;
import Product from "../../models/Product";
import CreateProductService from "./CreateProductService";

const DuplicateProductService = async (id: string | number, companyId: number): Promise<Product> => {
  // Buscar o produto original
  const originalProduct = await Product.findOne({
    where: {
      id,
      companyId
    }
  });

  if (!originalProduct) {
    throw new Error("Produto não encontrado");
  }

  // Criar dados para o produto duplicado
  const duplicateData = {
    name: `${originalProduct.name} - Cópia`,
    description: originalProduct.description,
    image: originalProduct.image,
    storeLink: originalProduct.storeLink,
    priceFrom: originalProduct.priceFrom,
    priceTo: originalProduct.priceTo,
    variations: originalProduct.variations,
    stock: originalProduct.stock,
    type: originalProduct.type,
    active: false, // Produto duplicado inicia como inativo
    companyId
  };

  // Criar o produto duplicado
  const duplicatedProduct = await CreateProductService(duplicateData);

  return duplicatedProduct;
};

export default DuplicateProductService;
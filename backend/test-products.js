// Teste básico da API de produtos
const testProductAPI = async () => {
  try {
    // Este é um arquivo de teste para verificar a API de produtos
    console.log("Testando API de produtos...");
    
    // Teste de criação de produto
    const productData = {
      name: "Produto Teste",
      description: "Descrição do produto teste",
      priceFrom: 10.99,
      priceTo: 8.99,
      variations: {
        size: ["P", "M", "G"],
        color: ["Azul", "Vermelho"]
      },
      stock: 100,
      type: "product"
    };
    
    console.log("Dados do produto:", productData);
    
    // Teste de listagem de produtos
    const listParams = {
      searchParam: "",
      pageNumber: 1
    };
    
    console.log("Parâmetros de listagem:", listParams);
    
  } catch (error) {
    console.error("Erro no teste:", error);
  }
};

export default testProductAPI;
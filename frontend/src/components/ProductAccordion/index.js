import React, { useState, useEffect } from "react";
import { Search, ShoppingCart, Image, ExternalLink } from "lucide-react";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import api from "../../services/api";
import toastError from "../../errors/toastError";

const ProductAccordion = ({ onAddToMessage, ticketId }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(product =>
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    }
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/products");
      // Verificar se data é um array ou se tem uma propriedade products
      const productsArray = Array.isArray(data) ? data : (data.products || []);
      setProducts(productsArray);
      setFilteredProducts(productsArray);
    } catch (err) {
      console.error("Erro ao buscar produtos:", err);
      toastError(err);
      setProducts([]);
      setFilteredProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (product) => {
    if (product.priceFrom && product.priceTo) {
      if (product.priceFrom === product.priceTo) {
        return new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        }).format(product.priceFrom);
      } else {
        return `${new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        }).format(product.priceFrom)} - ${new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        }).format(product.priceTo)}`;
      }
    } else if (product.priceFrom) {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      }).format(product.priceFrom);
    } else if (product.priceTo) {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      }).format(product.priceTo);
    }
    return "Preço sob consulta";
  };

  const handleAddProduct = async (product) => {
    const price = formatPrice(product);
    
    // Verificar se o produto tem imagem válida
    let imageUrl = '';
    const hasValidImage = product.image && product.image.trim() !== '';
    
    if (hasValidImage) {
      imageUrl = product.image.startsWith('http') ? product.image : `${backendUrl}/public${product.image}`;
    }
    
    // Montar mensagem SEM a URL da imagem (será enviada como arquivo separado)
    let messageText = `🛍️ *${product.name}*\n\n`;
    
    // Adicionar descrição se disponível
    if (product.description) {
      messageText += `${product.description}\n\n`;
    }
    
    // Adicionar preço
    messageText += `💰 *Preço: ${price}*`;
    
    // Adicionar link da loja se disponível
    if (product.storeLink) {
      messageText += `\n\n🔗 *Mais informações:* ${product.storeLink}`;
    }

    if (onAddToMessage) {
      // Enviar a mensagem de texto primeiro
      onAddToMessage(messageText);
      
      // Somente enviar a imagem se o produto tiver uma imagem válida
      if (hasValidImage && imageUrl) {
        console.log('📸 Produto tem imagem, enviando:', imageUrl);
        setTimeout(() => {
          handleSendProductImage(imageUrl, product.name);
        }, 1000); // Aguarda 1 segundo para enviar a imagem após o texto
      } else {
        console.log('⚠️ Produto sem imagem, enviando apenas texto:', product.name);
      }
    }
  };

  const handleSendProductImage = async (imageUrl, productName) => {
    try {
      console.log('🖼️ Enviando imagem do produto:', imageUrl);
      
      if (!ticketId) {
        console.warn('⚠️ TicketId não fornecido, não foi possível enviar a imagem');
        return;
      }

      // Verificar se a URL da imagem é válida
      if (!imageUrl || imageUrl.trim() === '') {
        console.warn('⚠️ URL da imagem inválida ou vazia');
        return;
      }
      
      // Buscar a imagem do backend
      const response = await fetch(imageUrl);
      if (!response.ok) {
        console.warn('⚠️ Não foi possível carregar a imagem:', imageUrl, 'Status:', response.status);
        return;
      }
      
      const blob = await response.blob();
      
      // Verificar se o blob tem conteúdo
      if (!blob || blob.size === 0) {
        console.warn('⚠️ Arquivo de imagem vazio ou inválido');
        return;
      }
      
      const file = new File([blob], `${productName.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`, { 
        type: blob.type || 'image/jpeg' 
      });
      
      console.log('📁 Arquivo criado:', file);
      
      // Enviar a imagem via API usando o mesmo formato do MessageInputCustom
      const formData = new FormData();
      formData.append("fromMe", true);
      formData.append("medias", file);
      formData.append("body", `📸 ${productName}`);
      
      console.log('📤 Enviando imagem para ticket:', ticketId);
      await api.post(`/messages/${ticketId}`, formData);
      console.log('✅ Imagem do produto enviada com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao enviar imagem do produto:', error);
      console.log('ℹ️ Continuando sem enviar a imagem...');
    }
  };

  return (
    <div className="space-y-2">
      {/* Filtro de busca */}
      <div className="relative">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-500" />
        <Input
          placeholder="Buscar produtos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-7 h-7 text-xs"
          style={{ borderColor: '#DDDDDD' }}
        />
      </div>

      {/* Lista de produtos */}
      <div className="space-y-1 max-h-80 overflow-y-auto">
        {loading ? (
          <div className="text-center py-4 text-gray-500">
            Carregando produtos...
          </div>
        ) : !Array.isArray(filteredProducts) || filteredProducts.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            {searchTerm ? "Nenhum produto encontrado" : "Nenhum produto cadastrado"}
          </div>
        ) : (
          filteredProducts.map((product) => (
            <Card key={product.id} className="p-2 hover:bg-gray-50 transition-colors">
              <div className="flex gap-2">
                {/* Imagem do produto */}
                <div className="flex-shrink-0">
                  {product.image ? (
                    <img
                      src={product.image.startsWith('http') ? product.image : `${backendUrl}/public${product.image}`}
                      alt={product.name}
                      className="w-10 h-10 object-cover rounded"
                      style={{ borderRadius: '100px' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div 
                      className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center"
                      style={{ borderRadius: '100px', backgroundColor: '#F0F0F0' }}
                    >
                      <Image className="h-5 w-5 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Informações do produto */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-xs truncate" style={{ color: '#00142a' }}>
                        {product.name}
                      </h4>
                      {product.description && (
                        <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
                          {product.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1 mt-1">
                        <Badge 
                          variant="secondary" 
                          className="text-xs px-1 py-0"
                          style={{ backgroundColor: '#b48032', color: 'white', fontSize: '10px' }}
                        >
                          {formatPrice(product)}
                        </Badge>
                        {product.storeLink && (
                          <ExternalLink className="h-3 w-3 text-gray-400" />
                        )}
                      </div>
                    </div>
                    
                    {/* Botão adicionar */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAddProduct(product)}
                      className="ml-1 flex-shrink-0 h-6 px-1 text-xs"
                      style={{ borderColor: '#00142a', color: '#00142a' }}
                    >
                      <ShoppingCart className="h-3 w-3 mr-0.5" />
                      Enviar
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductAccordion;
import React, { useState, useEffect, useContext } from "react";
import { toast } from "react-toastify";

// Context
import { AuthContext } from "../../context/Auth/AuthContext";

// Shadcn/UI Components
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Switch } from "../ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";

// Hooks
import useProducts from "../../hooks/useProducts";
import useImageUpload from "../../hooks/useImageUpload";

const ProductModal = ({ open, onClose, productId, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';
  const [product, setProduct] = useState({
    name: "",
    description: "",
    image: "",
    storeLink: "",
    priceFrom: "",
    priceTo: "",
    variations: {},
    stock: "",
    type: "product",
    active: true
  });

  const [variations, setVariations] = useState([
    { id: 1, type: "size", name: "", values: [] },
    { id: 2, type: "color", name: "", values: [] }
  ]);

  const { create, update, find } = useProducts();
  const { uploadImage, uploading } = useImageUpload();

  useEffect(() => {
    if (productId) {
      const fetchProduct = async () => {
        try {
          const response = await find(productId);
          setProduct({
            name: response.name || "",
            description: response.description || "",
            image: response.image || "",
            storeLink: response.storeLink || "",
            priceFrom: response.priceFrom || "",
            priceTo: response.priceTo || "",
            variations: response.variations || {},
            stock: response.stock || "",
            type: response.type || "product",
            active: response.active !== undefined ? response.active : true
          });
          
          // Parse variations se existirem
          if (response.variations) {
            const parsedVariations = Object.keys(response.variations).map((key, index) => ({
              id: index + 1,
              type: key,
              name: key.charAt(0).toUpperCase() + key.slice(1),
              values: response.variations[key] || []
            }));
            setVariations(parsedVariations);
          }
        } catch (err) {
          toast.error("Erro ao carregar produto");
        }
      };
      fetchProduct();
    }
  }, [productId]); // Removido 'find' das dependências

  useEffect(() => {
    if (!open) {
      setProduct({
        name: "",
        description: "",
        image: "",
        storeLink: "",
        priceFrom: "",
        priceTo: "",
        variations: {},
        stock: "",
        type: "product",
        active: true
      });
      setHasUnsavedChanges(false);
      setVariations([
        { id: 1, type: "size", name: "Tamanho", values: [] },
        { id: 2, type: "color", name: "Cor", values: [] }
      ]);
    }
  }, [open]);

  const handleInputChange = (field, value) => {
    setProduct(prev => ({
      ...prev,
      [field]: value
    }));
    if (!productId) {
      setHasUnsavedChanges(true);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      // Guardar o caminho da imagem antiga antes de fazer upload
      const oldImagePath = product.image && !product.image.startsWith('http') ? product.image : null;
      
      const imageUrl = await uploadImage(file, oldImagePath);
      if (imageUrl) {
        setProduct(prev => ({
          ...prev,
          image: imageUrl
        }));
        
        // Se estamos editando um produto existente, salvar automaticamente
        if (productId) {
          const productData = {
            ...product,
            image: imageUrl,
            priceFrom: product.priceFrom && product.priceFrom !== "" ? parseFloat(product.priceFrom) : null,
            priceTo: product.priceTo && product.priceTo !== "" ? parseFloat(product.priceTo) : null,
            stock: product.stock && product.stock !== "" ? parseInt(product.stock) : null,
          };
          
          try {
            await update(productId, productData);
            toast.success("Imagem atualizada com sucesso");
            onSuccess(); // Atualizar a lista
          } catch (err) {
            toast.error("Erro ao atualizar imagem");
          }
        } else {
          toast.info("Imagem carregada. Clique em 'Salvar' para finalizar.");
          setHasUnsavedChanges(true);
        }
      }
    }
  };

  const handleAddVariationValue = (variationId, value) => {
    if (!value.trim()) return;
    
    setVariations(prev => prev.map(variation => 
      variation.id === variationId 
        ? { ...variation, values: [...variation.values, value.trim()] }
        : variation
    ));
  };

  const handleRemoveVariationValue = (variationId, valueIndex) => {
    setVariations(prev => prev.map(variation => 
      variation.id === variationId 
        ? { ...variation, values: variation.values.filter((_, index) => index !== valueIndex) }
        : variation
    ));
  };

  const handleSubmit = async () => {
    if (!product.name.trim()) {
      toast.error("Nome é obrigatório");
      return;
    }

    if (!product.type) {
      toast.error("Tipo é obrigatório");
      return;
    }

    setLoading(true);

    try {
      // Preparar variations para salvar
      const variationsToSave = {};
      variations.forEach(variation => {
        if (variation.values.length > 0) {
          variationsToSave[variation.type] = variation.values;
        }
      });

      const productData = {
        ...product,
        priceFrom: product.priceFrom && product.priceFrom !== "" ? parseFloat(product.priceFrom) : null,
        priceTo: product.priceTo && product.priceTo !== "" ? parseFloat(product.priceTo) : null,
        stock: product.stock && product.stock !== "" ? parseInt(product.stock) : null,
        variations: Object.keys(variationsToSave).length > 0 ? variationsToSave : null
      };

      if (productId) {
        await update(productId, productData);
        toast.success("Produto atualizado com sucesso");
      } else {
        await create(productData);
        toast.success("Produto criado com sucesso");
      }

      onSuccess();
      setHasUnsavedChanges(false);
    } catch (err) {
      toast.error("Erro ao salvar produto");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" style={{ borderRadius: '12px' }}>
        <DialogHeader>
          <DialogTitle style={{ color: '#1E1E1E' }}>
            {productId ? "Editar Produto" : "Novo Produto"}
          </DialogTitle>
          <DialogDescription style={{ color: '#5E5E5E' }}>
            {productId ? "Altere as informações do produto" : "Preencha as informações do novo produto"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Informações Básicas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                value={product.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Digite o nome do produto"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipo *</Label>
              <Select value={product.type} onValueChange={(value) => handleInputChange("type", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="product">Produto</SelectItem>
                  <SelectItem value="service">Serviço</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={product.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Digite a descrição do produto"
              rows={3}
            />
          </div>

          {/* Imagem e Link da Loja */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="image">Imagem do Produto</Label>
              <div className="space-y-2">
                {/* Preview da imagem */}
                {product.image && (
                  <div className="relative">
                    <img
                      src={product.image.startsWith('http') ? product.image : `${backendUrl}/public${product.image}`}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-lg border"
                      style={{ border: '1px solid #DDDDDD' }}
                    />
                    <Button
                      type="button"
                      onClick={() => setProduct(prev => ({ ...prev, image: "" }))}
                      size="sm"
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        backgroundColor: '#DC2626',
                        color: '#FFFFFF',
                        borderRadius: '100px',
                        width: '24px',
                        height: '24px',
                        padding: '0'
                      }}
                    >
                      ×
                    </Button>
                  </div>
                )}
                
                {/* Upload de arquivo */}
                <div>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    style={{ marginBottom: '8px' }}
                  />
                  {uploading && <p className="text-sm text-gray-500">Enviando imagem...</p>}
                </div>
                
                {/* Ou URL manual */}
                <div>
                  <Label htmlFor="imageUrl" className="text-sm">Ou insira uma URL:</Label>
                  <Input
                    id="imageUrl"
                    type="url"
                    value={product.image}
                    onChange={(e) => handleInputChange("image", e.target.value)}
                    placeholder="https://exemplo.com/imagem.jpg"
                    disabled={uploading}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="storeLink">Link da Loja</Label>
              <Input
                id="storeLink"
                type="url"
                value={product.storeLink}
                onChange={(e) => handleInputChange("storeLink", e.target.value)}
                placeholder="https://loja.com/produto"
              />
            </div>
          </div>

          {/* Preços */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priceFrom">Preço De (R$)</Label>
              <Input
                id="priceFrom"
                type="number"
                step="0.01"
                value={product.priceFrom}
                onChange={(e) => handleInputChange("priceFrom", e.target.value)}
                placeholder="0,00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priceTo">Preço Por (R$)</Label>
              <Input
                id="priceTo"
                type="number"
                step="0.01"
                value={product.priceTo}
                onChange={(e) => handleInputChange("priceTo", e.target.value)}
                placeholder="0,00"
              />
            </div>
          </div>

          {/* Estoque (apenas para produtos) */}
          {product.type === "product" && (
            <div className="space-y-2">
              <Label htmlFor="stock">Estoque</Label>
              <Input
                id="stock"
                type="number"
                value={product.stock}
                onChange={(e) => handleInputChange("stock", e.target.value)}
                placeholder="0"
                className="max-w-xs"
              />
            </div>
          )}

          {/* Variações */}
          <div className="space-y-4">
            <Label>Variações</Label>
            {variations.map((variation) => (
              <div key={variation.id} className="space-y-2 p-4 border rounded-lg" style={{ borderColor: '#DDDDDD' }}>
                <Label>{variation.name}</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder={`Adicionar ${variation.name.toLowerCase()}`}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAddVariationValue(variation.id, e.target.value);
                        e.target.value = '';
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={(e) => {
                      const input = e.target.parentElement.querySelector('input');
                      handleAddVariationValue(variation.id, input.value);
                      input.value = '';
                    }}
                    style={{
                      borderRadius: '100px',
                      color: '#00142a',
                      borderColor: '#00142a'
                    }}
                  >
                    Adicionar
                  </Button>
                </div>
                {variation.values.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {variation.values.map((value, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1 px-3 py-1 text-sm"
                        style={{ 
                          backgroundColor: '#F3F4F6', 
                          color: '#374151',
                          borderRadius: '100px'
                        }}
                      >
                        {value}
                        <button
                          type="button"
                          onClick={() => handleRemoveVariationValue(variation.id, index)}
                          className="ml-1 text-red-500 hover:text-red-700"
                          style={{
                            borderRadius: '100px',
                            width: '16px',
                            height: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Status */}
          <div className="flex items-center space-x-2">
            <Switch
              id="active"
              checked={product.active}
              onCheckedChange={(checked) => handleInputChange("active", checked)}
            />
            <Label htmlFor="active">Produto ativo</Label>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            style={{ 
              borderRadius: '100px',
              color: '#5E5E5E',
              borderColor: '#DDDDDD'
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              backgroundColor: '#00142a',
              color: '#FFFFFF',
              borderRadius: '100px'
            }}
          >
            {loading ? "Salvando..." : productId ? "Atualizar" : "Criar"}
            {!productId && hasUnsavedChanges && " *"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProductModal;
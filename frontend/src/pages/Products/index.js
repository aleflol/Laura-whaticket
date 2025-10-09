import React, { useState, useEffect, useContext } from "react";
import { toast } from "react-toastify";

// Context
import { AuthContext } from "../../context/Auth/AuthContext";

// Shadcn/UI Components
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Checkbox } from "../../components/ui/checkbox";

// Components
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import Title from "../../components/Title";
import Icon from "../../components/Icon";
import ConfirmationModal from "../../components/ConfirmationModal";

// Hooks
import useProducts from "../../hooks/useProducts";
import { i18n } from "../../translate/i18n";

// Modals
import ProductModal from "../../components/ProductModal";

// Componente principal
const Products = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';
  const [selectAll, setSelectAll] = useState(false);
  const [products, setProducts] = useState([]);
  const [searchParam, setSearchParam] = useState("");
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const { list, remove, bulkDelete, duplicate } = useProducts();

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  const dispatch = (action) => {
    if (action.type === "RESET") {
      setProducts([]);
      setSelectedProducts([]);
      setSelectAll(false);
    } else if (action.type === "LOAD_PRODUCTS") {
      setProducts(action.payload);
    } else if (action.type === "UPDATE_PRODUCTS") {
      setProducts((prev) => [...prev, ...action.payload]);
    } else if (action.type === "CREATE_PRODUCT") {
      setProducts((prev) => [action.payload, ...prev]);
    } else if (action.type === "UPDATE_PRODUCT") {
      setProducts((prev) =>
        prev.map((product) =>
          product.id === action.payload.id ? action.payload : product
        )
      );
    } else if (action.type === "DELETE_PRODUCT") {
      setProducts((prev) =>
        prev.filter((product) => product.id !== action.payload)
      );
    }
  };

  const fetchProducts = async () => {
    try {
      const { products: fetchedProducts, count, hasMore: hasMoreProducts } = await list({
        searchParam,
        pageNumber,
      });

      if (pageNumber === 1) {
        dispatch({ type: "LOAD_PRODUCTS", payload: fetchedProducts });
      } else {
        dispatch({ type: "UPDATE_PRODUCTS", payload: fetchedProducts });
      }

      setHasMore(hasMoreProducts);
      setLoading(false);
    } catch (err) {
      toast.error("Erro ao carregar produtos");
      setLoading(false);
    }
  };

  const handleOpenProductModal = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const handleCloseProductModal = () => {
    setEditingProduct(null);
    setProductModalOpen(false);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await remove(productId);
      dispatch({ type: "DELETE_PRODUCT", payload: productId });
      toast.success("Produto excluído com sucesso");
    } catch (err) {
      toast.error("Erro ao excluir produto");
    }
    setDeletingProduct(null);
  };

  const handleDuplicateProduct = async (productId) => {
    try {
      const duplicatedProduct = await duplicate(productId);
      dispatch({ type: "CREATE_PRODUCT", payload: duplicatedProduct });
      toast.success("Produto duplicado com sucesso");
    } catch (err) {
      toast.error("Erro ao duplicar produto");
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedProducts((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map((product) => product.id));
    }
    setSelectAll(!selectAll);
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDelete(selectedProducts);
      selectedProducts.forEach((productId) => {
        dispatch({ type: "DELETE_PRODUCT", payload: productId });
      });
      setSelectedProducts([]);
      setSelectAll(false);
      toast.success("Produtos excluídos com sucesso");
    } catch (err) {
      toast.error("Erro ao excluir produtos");
    }
    setConfirmModalOpen(false);
  };

  const loadMore = () => {
    setPageNumber((prevState) => prevState + 1);
  };

  const handleScroll = (e) => {
    if (!hasMore || loading) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - (scrollTop + 100) < clientHeight) {
      loadMore();
    }
  };

  const formatPrice = (price) => {
    if (!price) return "N/A";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  return (
    <MainContainer>
      <ConfirmationModal
        title="Excluir Produtos"
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={handleBulkDelete}
      >
        Tem certeza que deseja excluir os {selectedProducts.length} produtos selecionados?
      </ConfirmationModal>

      <ConfirmationModal
        title="Excluir Produto"
        open={deletingProduct !== null}
        onClose={() => setDeletingProduct(null)}
        onConfirm={() => handleDeleteProduct(deletingProduct)}
      >
        Tem certeza que deseja excluir este produto?
      </ConfirmationModal>

      <ProductModal
        open={productModalOpen}
        onClose={handleCloseProductModal}
        productId={editingProduct?.id}
        onSuccess={() => {
          fetchProducts();
          handleCloseProductModal();
        }}
      />

      <MainHeader>
        <Title>Produtos</Title>
        <MainHeaderButtonsWrapper>
          <div className="flex gap-2">
            {selectedProducts.length > 0 && (
              <Button
                variant="contained"
                onClick={() => setConfirmModalOpen(true)}
                className="flex items-center gap-2"
                style={{
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  borderRadius: '100px',
                  fontSize: '14px',
                  fontWeight: 'medium',
                  padding: '10px 20px',
                  textTransform: 'none'
                }}
              >
                <Icon name="trash-01" className="w-4 h-4" style={{ filter: 'invert(1) brightness(1)' }} />
                Excluir Selecionados ({selectedProducts.length})
              </Button>
            )}
            <Button
              onClick={handleOpenProductModal}
              variant="contained"
              className="flex items-center gap-2"
              style={{
                backgroundColor: '#00142a',
                color: '#FFFFFF',
                borderRadius: '100px',
                fontSize: '14px',
                fontWeight: 'medium',
                padding: '10px 20px',
                textTransform: 'none'
              }}
            >
              <Icon name="plus" className="w-4 h-4" style={{ filter: 'brightness(0) saturate(100%) invert(100%) sepia(0%) saturate(0%) hue-rotate(93deg) brightness(103%) contrast(103%)' }} />
              Adicionar Produto
            </Button>
          </div>
        </MainHeaderButtonsWrapper>
      </MainHeader>

      <div className="p-4">
        <Card style={{ border: '1px solid #DDDDDD', borderRadius: '12px' }}>
          <CardHeader style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle style={{ color: '#1E1E1E' }}>
                  Produtos
                </CardTitle>
                <CardDescription style={{ color: '#5E5E5E' }}>
                  Gerencie os produtos da sua empresa
                </CardDescription>
              </div>
              <div className="w-80">
                <Input
                  placeholder="Pesquisar produtos..."
                  value={searchParam}
                  onChange={(e) => setSearchParam(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-hidden">
              <div className="overflow-x-auto" onScroll={handleScroll} style={{ maxHeight: '70vh' }}>
                <table className="w-full">
                  <thead style={{ backgroundColor: '#F9F9F9', borderBottom: '1px solid #DDDDDD' }}>
                    <tr>
                      <th className="p-4 text-left">
                        <Checkbox
                          checked={selectAll}
                          onCheckedChange={handleSelectAll}
                        />
                      </th>
                      <th className="p-4 text-left text-sm font-medium" style={{ color: '#5E5E5E' }}>
                        Imagem
                      </th>
                      <th className="p-4 text-left text-sm font-medium" style={{ color: '#5E5E5E' }}>
                        Nome
                      </th>
                      <th className="p-4 text-left text-sm font-medium" style={{ color: '#5E5E5E' }}>
                        Tipo
                      </th>
                      <th className="p-4 text-left text-sm font-medium" style={{ color: '#5E5E5E' }}>
                        Preço
                      </th>
                      <th className="p-4 text-left text-sm font-medium" style={{ color: '#5E5E5E' }}>
                        Estoque
                      </th>
                      <th className="p-4 text-left text-sm font-medium" style={{ color: '#5E5E5E' }}>
                        Status
                      </th>
                      <th className="p-4 text-center text-sm font-medium" style={{ color: '#5E5E5E' }}>
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 && !loading ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center" style={{ color: '#5E5E5E' }}>
                          Nenhum produto encontrado
                        </td>
                      </tr>
                    ) : (
                      products.map((product) => (
                        <tr
                          key={product.id}
                          className="border-b hover:bg-gray-50"
                          style={{ borderColor: '#DDDDDD' }}
                        >
                          <td className="p-4">
                            <Checkbox
                              checked={selectedProducts.includes(product.id)}
                              onCheckedChange={() => handleSelectProduct(product.id)}
                            />
                          </td>
                          <td className="p-4">
                            {product.image ? (
                              <img
                                src={product.image.startsWith('http') ? product.image : `${backendUrl}/public${product.image}`}
                                alt={product.name}
                                className="w-12 h-12 object-cover rounded-lg"
                                style={{ border: '1px solid #DDDDDD' }}
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div 
                                className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center"
                                style={{ backgroundColor: '#F9F9F9', border: '1px solid #DDDDDD' }}
                              >
                                <Icon name="image-01" className="w-6 h-6" style={{ color: '#9A9A9A' }} />
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            <div>
                              <div className="font-medium" style={{ color: '#1E1E1E' }}>
                                {product.name}
                              </div>
                              {product.description && (
                                <div className="text-sm" style={{ color: '#5E5E5E' }}>
                                  {product.description.length > 50
                                    ? `${product.description.substring(0, 50)}...`
                                    : product.description}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge
                              variant={product.type === 'product' ? 'default' : 'secondary'}
                              style={{
                                backgroundColor: product.type === 'product' ? '#00142a' : '#b48032',
                                color: '#FFFFFF',
                                borderRadius: '100px',
                                fontSize: '12px',
                                fontWeight: 'medium',
                                padding: '4px 12px'
                              }}
                            >
                              {product.type === 'product' ? "Produto" : "Serviço"}
                            </Badge>
                          </td>
                          <td className="p-4" style={{ color: '#1E1E1E' }}>
                            {product.priceFrom && product.priceTo ? (
                              <div>
                                <div>De: {formatPrice(product.priceFrom)}</div>
                                <div>Por: {formatPrice(product.priceTo)}</div>
                              </div>
                            ) : product.priceFrom ? (
                              formatPrice(product.priceFrom)
                            ) : product.priceTo ? (
                              formatPrice(product.priceTo)
                            ) : (
                              "N/A"
                            )}
                          </td>
                          <td className="p-4" style={{ color: '#1E1E1E' }}>
                            {product.type === 'service' ? 'N/A' : (product.stock || 0)}
                          </td>
                          <td className="p-4">
                            <Badge
                              variant={product.active ? 'default' : 'secondary'}
                              style={{
                                backgroundColor: product.active ? '#00CC00' : '#9A9A9A',
                                color: '#FFFFFF',
                                borderRadius: '100px',
                                fontSize: '12px',
                                fontWeight: 'medium',
                                padding: '4px 12px'
                              }}
                            >
                              {product.active ? "Ativo" : "Inativo"}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex justify-center gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleEditProduct(product)}
                                style={{
                                  backgroundColor: '#00142a',
                                  color: '#FFFFFF',
                                  borderRadius: '100px',
                                  padding: '6px 16px',
                                  minWidth: '32px',
                                  height: '32px'
                                }}
                              >
                                <Icon name="edit-01" className="w-4 h-4" white />
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleDuplicateProduct(product.id)}
                                style={{
                                  backgroundColor: '#16a34a',
                                  color: '#FFFFFF',
                                  borderRadius: '100px',
                                  padding: '6px 16px',
                                  minWidth: '32px',
                                  height: '32px'
                                }}
                                title="Duplicar produto"
                              >
                                <Icon name="copy-01" className="w-4 h-4" white />
                              </Button>
                              {product.storeLink && (
                                <Button
                                  size="sm"
                                  onClick={() => window.open(product.storeLink, '_blank')}
                                  style={{
                                    backgroundColor: '#b48032',
                                    color: '#FFFFFF',
                                    borderRadius: '100px',
                                    padding: '6px 16px',
                                    minWidth: '32px',
                                    height: '32px'
                                  }}
                                  title="Ver na Loja"
                                >
                                  <Icon name="external-link" className="w-4 h-4" white />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                onClick={() => setDeletingProduct(product.id)}
                                style={{
                                  backgroundColor: '#DC2626',
                                  color: '#FFFFFF',
                                  borderRadius: '100px',
                                  padding: '6px 16px',
                                  minWidth: '32px',
                                  height: '32px'
                                }}
                              >
                                <Icon name="trash-01" className="w-4 h-4" white />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                    {loading && <TableRowSkeleton avatar columns={8} />}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainContainer>
  );
};

export default Products;
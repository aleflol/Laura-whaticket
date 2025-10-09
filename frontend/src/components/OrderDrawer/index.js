import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft, Plus, Trash2, Package } from "lucide-react";

// Shadcn/UI Components
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";

import api from "../../services/api";
import toastError from "../../errors/toastError";

const OrderDrawer = ({ open, onClose, orderId, onSave, initialCustomerPhone, contact }) => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [orderItems, setOrderItems] = useState([]);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      customerName: contact?.name || "",
      customerPhone: initialCustomerPhone || contact?.number || "",
      customerEmail: "",
      paymentMethod: "",
      deliveryMethod: "",
      notes: "",
      status: "pending"
    }
  });

  useEffect(() => {
    if (open) {
      fetchProducts();
      if (orderId) {
        fetchOrder();
      } else {
        reset({
          customerName: contact?.name || "",
          customerPhone: initialCustomerPhone || contact?.number || "",
          customerEmail: "",
          paymentMethod: "",
          deliveryMethod: "",
          notes: "",
          status: "pending"
        });
        setOrderItems([]);
      }
    }
  }, [open, orderId, reset, initialCustomerPhone, contact]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const { data } = await api.get("/products");
      const productsArray = Array.isArray(data) ? data : (data.products || []);
      setProducts(productsArray);
    } catch (err) {
      toastError(err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/${orderId}`);
      reset({
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || "",
        paymentMethod: data.paymentMethod || "",
        deliveryMethod: data.deliveryMethod || "",
        notes: data.notes || "",
        status: data.status
      });
      
      // Converter items do pedido para o formato de orderItems
      const items = data.items.map((item) => ({
        id: Date.now() + Math.random(),
        productId: item.productId || "",
        productName: item.productName,
        productDescription: item.productDescription || "",
        quantity: item.quantity,
        unitPrice: parseFloat(item.unitPrice),
        variations: item.variations || {}
      }));
      setOrderItems(items);
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const submitData = {
        ...data,
        items: orderItems.map(item => ({
          productId: item.productId,
          productName: item.productName,
          productDescription: item.productDescription,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          variations: item.variations
        }))
      };

      if (orderId) {
        await api.put(`/orders/${orderId}`, submitData);
        toast.success("Pedido atualizado com sucesso!");
      } else {
        await api.post("/orders", submitData);
        toast.success("Pedido criado com sucesso!");
      }
      
      console.log('✅ Pedido salvo, chamando onSave callback...');
      if (onSave) {
        onSave();
      }
      onClose();
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = (productId) => {
    if (!productId) return;
    
    const product = products.find(p => p.id === parseInt(productId));
    if (!product) return;

    const newItem = {
      id: Date.now() + Math.random(),
      productId: product.id,
      productName: product.name,
      productDescription: product.description || "",
      quantity: 1,
      unitPrice: parseFloat(product.priceFrom || 0),
      variations: {}
    };

    setOrderItems(prev => [...prev, newItem]);
  };

  const handleUpdateItemQuantity = (itemId, quantity) => {
    if (quantity < 1) return;
    setOrderItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, quantity: parseInt(quantity) } : item
      )
    );
  };

  const handleUpdateItemPrice = (itemId, price) => {
    if (price < 0) return;
    setOrderItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, unitPrice: parseFloat(price) } : item
      )
    );
  };

  const handleRemoveItem = (itemId) => {
    setOrderItems(prev => prev.filter(item => item.id !== itemId));
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      return total + (item.quantity * item.unitPrice);
    }, 0);
  };

  // Função para badge de status com cores da página Orders
  const getStatusBadge = (status) => {
    const styles = {
      pending: { backgroundColor: "#FEF3C7", color: "#92400E", border: "1px solid #FDE68A" },
      confirmed: { backgroundColor: "#DBEAFE", color: "#1E40AF", border: "1px solid #93C5FD" },
      preparing: { backgroundColor: "#FED7AA", color: "#C2410C", border: "1px solid #FDBA74" },
      ready: { backgroundColor: "#DCFCE7", color: "#166534", border: "1px solid #86EFAC" },
      out_for_delivery: { backgroundColor: "#E9D5FF", color: "#7C2D12", border: "1px solid #C4B5FD" },
      delivered: { backgroundColor: "#D1FAE5", color: "#065F46", border: "1px solid #6EE7B7" },
      cancelled: { backgroundColor: "#FEE2E2", color: "#991B1B", border: "1px solid #FCA5A5" }
    };

    const labels = {
      pending: "Pendente",
      confirmed: "Confirmado", 
      preparing: "Preparando",
      ready: "Pronto",
      out_for_delivery: "Saiu para entrega",
      delivered: "Entregue",
      cancelled: "Cancelado"
    };

    const style = styles[status] || styles.pending;
    const label = labels[status] || "Pendente";

    return (
      <span style={{
        ...style,
        borderRadius: "100px",
        fontSize: "11px",
        fontWeight: "500",
        padding: "4px 8px",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap"
      }}>
        {label}
      </span>
    );
  };

  if (!open) return null;

  return (
    <div className="w-full h-full flex flex-col bg-white border-l border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-7 w-7 p-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4" style={{ color: '#00142a' }} />
            <h2 className="text-sm font-semibold pb-1" style={{ color: '#00142a' }}>
              {orderId ? "Editar Pedido" : "Novo Pedido"}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {orderId && watch("status") && getStatusBadge(watch("status"))}
          <Badge variant="outline" className="text-xs" style={{ color: '#6b7280' }}>
            {contact?.name || "Cliente"}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="text-gray-500 text-sm">Carregando...</div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="order-form">
            {/* Informações do Cliente */}
            <Card className="border border-gray-200">
              <CardHeader className="pb-3 px-3 pt-3">
                <CardTitle className="text-sm font-medium pb-2">Informações do Cliente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-3 pb-3">
                <div>
                  <Label className="text-xs font-medium mb-2 block">Nome do Cliente *</Label>
                  <Controller
                    name="customerName"
                    control={control}
                    rules={{ required: "Nome é obrigatório" }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Digite o nome do cliente"
                        className="w-full text-xs h-8"
                      />
                    )}
                  />
                  {errors.customerName && (
                    <p className="text-red-500 text-xs mt-1">{errors.customerName.message}</p>
                  )}
                </div>

                <div>
                  <Label className="text-xs font-medium mb-2 block">Telefone *</Label>
                  <Controller
                    name="customerPhone"
                    control={control}
                    rules={{ required: "Telefone é obrigatório" }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        placeholder="Digite o telefone do cliente"
                        className="w-full text-xs h-8"
                      />
                    )}
                  />
                  {errors.customerPhone && (
                    <p className="text-red-500 text-xs mt-1">{errors.customerPhone.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Informações do Pedido */}
            <Card className="border border-gray-200">
              <CardHeader className="pb-3 px-3 pt-3">
                <CardTitle className="text-sm font-medium pb-2">Informações do Pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-3 pb-3">
                <div>
                  <Label className="text-xs font-medium mb-2 block">Forma de Pagamento</Label>
                  <Controller
                    name="paymentMethod"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full text-xs h-8">
                          <SelectValue placeholder="Selecione a forma de pagamento" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dinheiro">Dinheiro</SelectItem>
                          <SelectItem value="cartao_credito">Cartão de Crédito</SelectItem>
                          <SelectItem value="cartao_debito">Cartão de Débito</SelectItem>
                          <SelectItem value="pix">PIX</SelectItem>
                          <SelectItem value="transferencia">Transferência</SelectItem>
                          <SelectItem value="outros">Outros</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                {orderId && (
                  <div>
                    <Label className="text-xs font-medium mb-2 block">Status</Label>
                    <Controller
                      name="status"
                      control={control}
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="w-full text-xs h-8">
                            <SelectValue placeholder="Selecione o status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                                <span className="text-xs">Pendente</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="confirmed">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                                <span className="text-xs">Confirmado</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="preparing">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                                <span className="text-xs">Preparando</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="ready">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-400"></div>
                                <span className="text-xs">Pronto</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="out_for_delivery">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                                <span className="text-xs">Saiu para entrega</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="delivered">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-600"></div>
                                <span className="text-xs">Entregue</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="cancelled">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-400"></div>
                                <span className="text-xs">Cancelado</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                )}

                <div>
                  <Label className="text-xs font-medium mb-2 block">Forma de Entrega</Label>
                  <Controller
                    name="deliveryMethod"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        placeholder="Descreva a forma de entrega (retirada, delivery, endereço, etc.)"
                        rows={2}
                        className="w-full text-xs"
                      />
                    )}
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium mb-2 block">Observações</Label>
                  <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        placeholder="Observações adicionais sobre o pedido"
                        rows={2}
                        className="w-full text-xs"
                      />
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Adicionar Produtos */}
            <Card className="border border-gray-200">
              <CardHeader className="pb-3 px-3 pt-3">
                <CardTitle className="text-sm font-medium pb-2">Adicionar Produto</CardTitle>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <Select onValueChange={handleAddProduct}>
                  <SelectTrigger className="w-full text-xs h-8">
                    <SelectValue placeholder="Selecione um produto para adicionar" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id.toString()}>
                        <div className="text-xs">
                          {product.name} - R$ {parseFloat(product.priceFrom || 0).toFixed(2)}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Lista de Itens */}
            {orderItems.length > 0 && (
              <Card className="border border-gray-200">
                <CardHeader className="pb-3 px-3 pt-3">
                  <CardTitle className="text-sm font-medium pb-2">Itens do Pedido ({orderItems.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 px-3 pb-3">
                  {orderItems.map((item) => (
                    <div key={item.id} className="border border-gray-200 rounded p-3 bg-gray-50">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-medium truncate pb-1">{item.productName}</h4>
                          {item.productDescription && (
                            <p className="text-xs text-gray-600 mt-1">{item.productDescription}</p>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveItem(item.id)}
                          className="h-6 w-6 p-0 text-red-500 hover:text-red-700 ml-2"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <Label className="text-xs mb-2 block font-medium">Qtd</Label>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateItemQuantity(item.id, e.target.value)}
                            className="text-xs h-7"
                          />
                        </div>
                        <div>
                          <Label className="text-xs mb-2 block font-medium">Preço</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={item.unitPrice}
                            onChange={(e) => handleUpdateItemPrice(item.id, e.target.value)}
                            className="text-xs h-7"
                          />
                        </div>
                        <div>
                          <Label className="text-xs mb-2 block font-medium">Total</Label>
                          <div className="text-xs h-7 flex items-center px-2 bg-gray-100 rounded border">
                            R$ {(item.quantity * item.unitPrice).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="text-right border-t border-gray-200 pt-2 mt-3">
                    <p className="text-sm font-semibold" style={{ color: '#00142a' }}>
                      Total Geral: R$ {calculateTotal().toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </form>
        )}
      </div>

      {/* Footer */}
      <div className="flex gap-3 p-4 border-t border-gray-200 bg-gray-50">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          style={{
            borderRadius: "100px",
            backgroundColor: "#F5F5F5",
            color: "#5E5E5E",
            border: "1px solid #DDDDDD",
            fontSize: "11px",
            fontWeight: "500",
            padding: "6px 12px",
            height: "32px"
          }}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          form="order-form"
          disabled={loading}
          style={{ 
            backgroundColor: '#00142a', 
            borderColor: '#00142a', 
            color: 'white',
            borderRadius: '100px',
            fontSize: '11px',
            fontWeight: '500',
            padding: '6px 12px',
            height: '32px'
          }}
          className="flex-1"
        >
          {loading ? "Salvando..." : orderId ? "Atualizar" : "Criar Pedido"}
        </Button>
      </div>
    </div>
  );
};

export default OrderDrawer;
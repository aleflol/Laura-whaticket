import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Controller, useForm, useFieldArray } from "react-hook-form";

import Icon from "../Icon";

// Shadcn/UI Components
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Badge } from "../ui/badge";

import api from "../../services/api";
import toastError from "../../errors/toastError";

const OrderModal = ({ open, onClose, orderId, onSave, initialCustomerPhone }) => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      customerName: "",
      customerPhone: initialCustomerPhone || "",
      customerEmail: "",
      paymentMethod: "",
      deliveryMethod: "",
      notes: "",
      status: "pending",
      items: [
        {
          productId: "",
          productName: "",
          productDescription: "",
          quantity: 1,
          unitPrice: 0,
          variations: {}
        }
      ]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  const watchedItems = watch("items");

  // Função para obter o produto selecionado
  const getSelectedProduct = (index) => {
    const productId = watchedItems[index]?.productId;
    if (!productId) return null;
    return products.find(p => p.id === parseInt(productId));
  };

  useEffect(() => {
    if (open) {
      fetchProducts();
      if (orderId) {
        fetchOrder();
      } else {
        reset({
          customerName: "",
          customerPhone: initialCustomerPhone || "",
          customerEmail: "",
          paymentMethod: "",
          deliveryMethod: "",
          notes: "",
          status: "pending",
          items: [
            {
              productId: "",
              productName: "",
              productDescription: "",
              quantity: 1,
              unitPrice: 0,
              variations: {}
            }
          ]
        });
      }
    }
  }, [open, orderId, reset, initialCustomerPhone]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const { data } = await api.get("/products");
      // Verificar se data é um array ou se tem uma propriedade products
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
        status: data.status,
        items: data.items.map((item) => ({
          productId: item.productId || "",
          productName: item.productName,
          productDescription: item.productDescription || "",
          quantity: item.quantity,
          unitPrice: parseFloat(item.unitPrice),
          variations: item.variations || {}
        }))
      });
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (orderId) {
        await api.put(`/orders/${orderId}`, data);
        toast.success("Pedido atualizado com sucesso!");
      } else {
        await api.post("/orders", data);
        toast.success("Pedido criado com sucesso!");
      }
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

  const handleProductSelect = (index, productId) => {
    const product = products.find((p) => p.id === parseInt(productId));
    if (product) {
      setValue(`items.${index}.productId`, product.id);
      setValue(`items.${index}.productName`, product.name);
      setValue(`items.${index}.productDescription`, product.description || "");
      setValue(`items.${index}.unitPrice`, parseFloat(product.priceFrom || 0));
    }
  };

  const calculateTotal = () => {
    return watchedItems.reduce((total, item) => {
      return total + (item.quantity * (parseFloat(item.unitPrice) || 0));
    }, 0);
  };

  const addItem = () => {
    append({
      productId: "",
      productName: "",
      productDescription: "",
      quantity: 1,
      unitPrice: 0,
      variations: {}
    });
  };

  const removeItem = (index) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle style={{ color: '#00142a', fontSize: '20px', fontWeight: '600' }}>
            {orderId ? "Editar Pedido" : "Novo Pedido"}
          </DialogTitle>
          <DialogDescription style={{ color: '#5E5E5E' }}>
            {orderId ? "Edite as informações do pedido" : "Crie um novo pedido"}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="text-gray-500">Carregando...</div>
          </div>
        ) : (
          <div className="max-h-[70vh] overflow-y-auto">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" id="order-form">
              {/* Informações do Cliente */}
              <Card style={{ borderRadius: '12px', border: '1px solid #E5E7EB' }}>
                <CardHeader style={{ padding: '20px 20px 12px' }}>
                  <CardTitle className="text-lg" style={{ color: '#00142a', fontWeight: '600' }}>Informações do Cliente</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4" style={{ padding: '0 20px 20px' }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Nome do Cliente *</Label>
                      <Controller
                        name="customerName"
                        control={control}
                        rules={{ required: "Nome é obrigatório" }}
                        render={({ field }) => (
                          <Input
                            {...field}
                            placeholder="Digite o nome do cliente"
                            error={!!errors.customerName}
                            style={{ borderRadius: "8px" }}
                          />
                        )}
                      />
                      {errors.customerName && (
                        <p className="text-red-500 text-sm mt-1">{errors.customerName.message}</p>
                      )}
                    </div>

                    <div>
                      <Label>Telefone *</Label>
                      <Controller
                        name="customerPhone"
                        control={control}
                        rules={{ required: "Telefone é obrigatório" }}
                        render={({ field }) => (
                          <Input
                            {...field}
                            placeholder="Digite o telefone do cliente"
                            error={!!errors.customerPhone}
                            style={{ borderRadius: "8px" }}
                          />
                        )}
                      />
                      {errors.customerPhone && (
                        <p className="text-red-500 text-sm mt-1">{errors.customerPhone.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label>E-mail</Label>
                    <Controller
                      name="customerEmail"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="email"
                          placeholder="Digite o e-mail do cliente (opcional)"
                          style={{ borderRadius: "8px" }}
                        />
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Itens do Pedido */}
              <Card style={{ borderRadius: '12px', border: '1px solid #E5E7EB' }}>
                <CardHeader style={{ padding: '20px 20px 12px' }}>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg" style={{ color: '#00142a', fontWeight: '600' }}>Itens do Pedido</CardTitle>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addItem}
                      style={{ 
                        borderRadius: '100px',
                        borderColor: '#b48032',
                        color: '#b48032'
                      }}
                    >
                      <Icon name="plus" className="w-4 h-4 mr-2" style={{ color: '#b48032' }} />
                      Adicionar Item
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4" style={{ padding: '0 20px 20px' }}>
                  {fields.map((field, index) => (
                    <div key={field.id} className="border rounded-lg p-4" style={{ borderColor: "#E5E7EB", borderRadius: '12px', backgroundColor: '#F9F9F9' }}>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium">Item {index + 1}</h4>
                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeItem(index)}
                            style={{ 
                              borderRadius: '100px',
                              borderColor: '#DC2626',
                              color: '#DC2626'
                            }}
                          >
                            <Icon name="trash-02" className="w-4 h-4" style={{ color: '#DC2626' }} />
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Produto</Label>
                          <Controller
                            name={`items.${index}.productId`}
                            control={control}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString() || ""}
                                onValueChange={(value) => {
                                  if (value === "custom") {
                                    field.onChange("");
                                    setValue(`items.${index}.productName`, "");
                                    setValue(`items.${index}.productDescription`, "");
                                    setValue(`items.${index}.unitPrice`, 0);
                                  } else {
                                    handleProductSelect(index, value);
                                  }
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione um produto">
                                    {(() => {
                                      const selectedProduct = getSelectedProduct(index);
                                      if (field.value === "" || field.value === "custom") {
                                        return (
                                          <div className="flex items-center gap-2">
                                            <div 
                                              className="w-6 h-6 rounded flex items-center justify-center text-xs"
                                              style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}
                                            >
                                              +
                                            </div>
                                            <span>Produto Personalizado</span>
                                          </div>
                                        );
                                      }
                                      if (selectedProduct) {
                                        return (
                                          <div className="flex items-center gap-2">
                                            {selectedProduct.image ? (
                                              <img
                                                src={`${process.env.REACT_APP_BACKEND_URL}/public/${selectedProduct.image}`}
                                                alt={selectedProduct.name}
                                                className="w-6 h-6 rounded object-cover"
                                                style={{ border: '1px solid #E5E7EB' }}
                                              />
                                            ) : (
                                              <div 
                                                className="w-6 h-6 rounded flex items-center justify-center text-xs"
                                                style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}
                                              >
                                                IMG
                                              </div>
                                            )}
                                            <span>{selectedProduct.name}</span>
                                          </div>
                                        );
                                      }
                                      return null;
                                    })()}
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="custom">
                                    <div className="flex items-center gap-3">
                                      <div 
                                        className="w-8 h-8 rounded-md flex items-center justify-center text-xs"
                                        style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}
                                      >
                                        +
                                      </div>
                                      <span>Produto Personalizado</span>
                                    </div>
                                  </SelectItem>
                                  {products.map((product) => (
                                    <SelectItem key={product.id} value={product.id.toString()}>
                                      <div className="flex items-center gap-3">
                                        {product.image ? (
                                          <img
                                            src={`${process.env.REACT_APP_BACKEND_URL}/public/${product.image}`}
                                            alt={product.name}
                                            className="w-8 h-8 rounded-md object-cover"
                                            style={{ border: '1px solid #E5E7EB' }}
                                          />
                                        ) : (
                                          <div 
                                            className="w-8 h-8 rounded-md flex items-center justify-center text-xs"
                                            style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}
                                          >
                                            IMG
                                          </div>
                                        )}
                                        <div className="flex flex-col">
                                          <span className="font-medium">{product.name}</span>
                                          <span className="text-sm text-gray-500">
                                            R$ {parseFloat(product.priceFrom || 0).toFixed(2)}
                                          </span>
                                        </div>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </div>

                        <div>
                          <Label>Nome do Produto *</Label>
                          <Controller
                            name={`items.${index}.productName`}
                            control={control}
                            rules={{ required: "Nome do produto é obrigatório" }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                placeholder="Digite o nome do produto"
                                style={{ borderRadius: "8px" }}
                              />
                            )}
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <Label>Descrição</Label>
                        <Controller
                          name={`items.${index}.productDescription`}
                          control={control}
                          render={({ field }) => (
                            <Textarea
                              {...field}
                              placeholder="Descrição do produto (opcional)"
                              rows={2}
                              style={{ borderRadius: "8px" }}
                            />
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                          <Label>Quantidade *</Label>
                          <Controller
                            name={`items.${index}.quantity`}
                            control={control}
                            rules={{ 
                              required: "Quantidade é obrigatória",
                              min: { value: 1, message: "Quantidade mínima é 1" }
                            }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                type="number"
                                min="1"
                                placeholder="1"
                                style={{ borderRadius: "8px" }}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                              />
                            )}
                          />
                        </div>

                        <div>
                          <Label>Preço Unitário *</Label>
                          <Controller
                            name={`items.${index}.unitPrice`}
                            control={control}
                            rules={{ 
                              required: "Preço é obrigatório",
                              min: { value: 0.01, message: "Preço mínimo é R$ 0,01" }
                            }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="0,00"
                                style={{ borderRadius: "8px" }}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              />
                            )}
                          />
                        </div>
                      </div>

                      <div className="mt-2 text-right">
                        <span className="text-sm text-gray-600">
                          Subtotal: R$ {((watchedItems[index]?.quantity || 0) * (watchedItems[index]?.unitPrice || 0)).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="text-right border-t pt-4" style={{ borderColor: "#DDDDDD" }}>
                    <p className="text-lg font-semibold">
                      Total: R$ {calculateTotal().toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Informações do Pedido */}
              <Card style={{ borderRadius: '12px', border: '1px solid #E5E7EB' }}>
                <CardHeader style={{ padding: '20px 20px 12px' }}>
                  <CardTitle className="text-lg" style={{ color: '#00142a', fontWeight: '600' }}>Informações do Pedido</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4" style={{ padding: '0 20px 20px' }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Forma de Pagamento</Label>
                      <Controller
                        name="paymentMethod"
                        control={control}
                        render={({ field }) => {
                          const getPaymentMethodLabel = (value) => {
                            const options = {
                              "dinheiro": "Dinheiro",
                              "cartao_credito": "Cartão de Crédito",
                              "cartao_debito": "Cartão de Débito",
                              "pix": "PIX",
                              "transferencia": "Transferência",
                              "outros": "Outros"
                            };
                            return options[value] || "Selecione a forma de pagamento";
                          };
                          
                          return (
                            <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione a forma de pagamento">
                                  {field.value ? getPaymentMethodLabel(field.value) : null}
                                </SelectValue>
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
                          );
                        }}
                      />
                    </div>

                    {orderId && (
                      <div>
                        <Label>Status</Label>
                        <Controller
                          name="status"
                          control={control}
                          render={({ field }) => {
                            const getStatusLabel = (value) => {
                              const options = {
                                "pending": "Pendente",
                                "confirmed": "Confirmado",
                                "preparing": "Preparando",
                                "ready": "Pronto",
                                "out_for_delivery": "Saiu para entrega",
                                "delivered": "Entregue",
                                "cancelled": "Cancelado"
                              };
                              return options[value] || "Selecione o status";
                            };
                            
                            return (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o status">
                                    {field.value ? getStatusLabel(field.value) : null}
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pendente</SelectItem>
                                  <SelectItem value="confirmed">Confirmado</SelectItem>
                                  <SelectItem value="preparing">Preparando</SelectItem>
                                  <SelectItem value="ready">Pronto</SelectItem>
                                  <SelectItem value="out_for_delivery">Saiu para entrega</SelectItem>
                                  <SelectItem value="delivered">Entregue</SelectItem>
                                  <SelectItem value="cancelled">Cancelado</SelectItem>
                                </SelectContent>
                              </Select>
                            );
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <Label>Forma de Entrega</Label>
                    <Controller
                      name="deliveryMethod"
                      control={control}
                      render={({ field }) => (
                        <Textarea
                          {...field}
                          placeholder="Descreva a forma de entrega (retirada, delivery, endereço, etc.)"
                          rows={3}
                          style={{ borderRadius: "8px" }}
                        />
                      )}
                    />
                  </div>

                  <div>
                    <Label>Observações</Label>
                    <Controller
                      name="notes"
                      control={control}
                      render={({ field }) => (
                        <Textarea
                          {...field}
                          placeholder="Observações adicionais sobre o pedido"
                          rows={3}
                          style={{ borderRadius: "8px" }}
                        />
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </form>
          </div>
        )}

        <div className="flex justify-end gap-4 mt-6 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            style={{ 
              borderRadius: '100px',
              padding: '12px 24px',
              borderColor: '#DDDDDD',
              color: '#5E5E5E'
            }}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="order-form"
            disabled={loading}
            style={{
              borderRadius: '100px',
              padding: '12px 24px',
              backgroundColor: '#00142a',
              borderColor: '#00142a',
              color: '#FFFFFF'
            }}
          >
            {loading ? "Salvando..." : orderId ? "Atualizar" : "Criar Pedido"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderModal;
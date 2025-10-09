import React, { useState, useEffect } from "react";
import { Plus, Package, Calendar, Filter, Eye, Edit } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const OrderAccordion = ({ contact, onOrderDrawerOpen, refreshTrigger }) => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const contactNumber = contact?.number;
    if (contactNumber) {
      fetchOrders();
    } else {
      setOrders([]);
      setFilteredOrders([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contact?.number]);

  useEffect(() => {
    if (statusFilter === "all") {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(order => order.status === statusFilter));
    }
  }, [statusFilter, orders]);

  // Novo useEffect para reagir ao refreshTrigger
  useEffect(() => {
    if (refreshTrigger > 0 && contact?.number) {
      console.log('🔄 Atualizando lista de pedidos...');
      fetchOrders();
    }
  }, [refreshTrigger, contact?.number]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Normalizar o número do contato da mesma forma que o backend faz
      const normalizedNumber = contact.number.replace(/\D/g, "");
      const { data } = await api.get(`/orders?customerPhone=${normalizedNumber}`);
      
      // Verificar se data é um array ou se tem uma propriedade orders
      const ordersArray = Array.isArray(data) ? data : (data.orders || []);
      
      // Debug: verificar estrutura dos pedidos
      console.log('📋 Pedidos recebidos:', ordersArray);
      if (ordersArray.length > 0) {
        console.log('📋 Estrutura do primeiro pedido:', ordersArray[0]);
      }
      
      setOrders(ordersArray);
      setFilteredOrders(ordersArray);
    } catch (err) {
      console.error("Erro ao buscar pedidos:", err);
      toastError(err);
      setOrders([]);
      setFilteredOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#92400E',     // Cor do texto do badge amarelo da página Orders
      confirmed: '#1E40AF',   // Cor do texto do badge azul da página Orders
      preparing: '#C2410C',   // Cor do texto do badge laranja da página Orders
      ready: '#166534',       // Cor do texto do badge verde da página Orders
      out_for_delivery: '#7C2D12', // Cor do texto do badge roxo da página Orders
      delivered: '#065F46',   // Cor do texto do badge verde escuro da página Orders
      cancelled: '#991B1B'    // Cor do texto do badge vermelho da página Orders
    };
    return colors[status] || '#6b7280';
  };

  const getStatusBgColor = (status) => {
    const bgColors = {
      pending: '#FEF3C7',     // Fundo amarelo da página Orders
      confirmed: '#DBEAFE',   // Fundo azul da página Orders
      preparing: '#FED7AA',   // Fundo laranja da página Orders
      ready: '#DCFCE7',       // Fundo verde da página Orders
      out_for_delivery: '#E9D5FF', // Fundo roxo da página Orders
      delivered: '#D1FAE5',   // Fundo verde escuro da página Orders
      cancelled: '#FEE2E2'    // Fundo vermelho da página Orders
    };
    return bgColors[status] || '#F3F4F6';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pendente',
      confirmed: 'Confirmado',
      preparing: 'Preparando',
      ready: 'Pronto',
      out_for_delivery: 'Saiu para entrega',
      delivered: 'Entregue',
      cancelled: 'Cancelado'
    };
    return labels[status] || status;
  };

  const getPaymentMethodLabel = (method) => {
    const labels = {
      cash: 'Dinheiro',
      dinheiro: 'Dinheiro',
      card: 'Cartão',
      cartao_credito: 'Cartão de Crédito',
      cartao_debito: 'Cartão de Débito',
      pix: 'PIX',
      transfer: 'Transferência',
      transferencia: 'Transferência',
      outros: 'Outros'
    };
    return labels[method] || method;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  // Função para calcular o total do pedido a partir dos itens
  const calculateOrderTotal = (order) => {
    // Primeiro tenta usar o total já calculado
    if (order.totalValue) return order.totalValue;
    if (order.total) return order.total;
    
    // Se não tem total, calcula a partir dos itens
    if (order.items && order.items.length > 0) {
      const total = order.items.reduce((sum, item) => {
        const quantity = parseInt(item.quantity) || 0;
        const unitPrice = parseFloat(item.unitPrice) || 0;
        return sum + (quantity * unitPrice);
      }, 0);
      console.log(`💰 Total calculado para pedido #${order.id}:`, total);
      return total;
    }
    
    return 0;
  };

  const handleCreateOrder = () => {
    if (onOrderDrawerOpen) {
      onOrderDrawerOpen(null, contact);
    }
  };

  const handleEditOrder = (order) => {
    if (onOrderDrawerOpen) {
      onOrderDrawerOpen(order, contact);
    }
  };

  return (
    <div className="space-y-2">
      {/* Header com filtros e botão criar */}
      <div className="flex items-center justify-between gap-2">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32 h-7 text-xs">
            <SelectValue placeholder="Filtrar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="pending">Pendente</SelectItem>
            <SelectItem value="confirmed">Confirmado</SelectItem>
            <SelectItem value="preparing">Preparando</SelectItem>
            <SelectItem value="ready">Pronto</SelectItem>
            <SelectItem value="out_for_delivery">Saiu para entrega</SelectItem>
            <SelectItem value="delivered">Entregue</SelectItem>
            <SelectItem value="cancelled">Cancelado</SelectItem>
          </SelectContent>
        </Select>
        
        <Button
          size="sm"
          onClick={handleCreateOrder}
          className="flex items-center gap-1 h-7 px-2 text-xs text-white"
          style={{ backgroundColor: '#00142a', color: 'white', border: 'none' }}
        >
          <Plus className="h-3 w-3" />
          Novo
        </Button>
      </div>

      {/* Lista de pedidos */}
      <div className="space-y-1 max-h-80 overflow-y-auto">
        {loading ? (
          <div className="text-center py-4 text-gray-500">
            Carregando pedidos...
          </div>
        ) : !Array.isArray(filteredOrders) || filteredOrders.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            {statusFilter === "all" ? "Nenhum pedido encontrado para este contato" : "Nenhum pedido com este status"}
          </div>
        ) : (
          filteredOrders.map((order) => (
            <Card 
              key={order.id} 
              className="p-2 hover:bg-blue-50 hover:border-blue-200 transition-colors cursor-pointer border"
              onClick={() => handleEditOrder(order)}
              style={{ borderColor: '#e5e7eb' }}
            >
              <div className="space-y-1">
                {/* Header do pedido */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Package className="h-3 w-3 text-gray-500" />
                    <span className="font-medium text-xs" style={{ color: '#00142a' }}>
                      Pedido #{order.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 text-gray-400">
                    <span className="text-xs">Clique para editar</span>
                    <Edit className="h-3 w-3" />
                  </div>
                </div>

                {/* Status e informações */}
                <div className="flex items-center justify-between">
                  <span 
                    style={{ 
                      backgroundColor: getStatusBgColor(order.status),
                      color: getStatusColor(order.status),
                      border: `1px solid ${getStatusColor(order.status)}20`,
                      borderRadius: "100px",
                      fontSize: "11px",
                      fontWeight: "500",
                      padding: "4px 8px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {getStatusLabel(order.status)}
                  </span>
                  
                  <div className="text-xs text-gray-600 flex items-center gap-0.5">
                    <Calendar className="h-2 w-2" />
                    {format(new Date(order.createdAt), "dd/MM/yy", { locale: ptBR })}
                  </div>
                </div>

                {/* Detalhes do pedido */}
                <div className="space-y-0.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">Total:</span>
                    <span className="text-xs font-medium" style={{ color: '#b48032' }}>
                      {formatPrice(calculateOrderTotal(order))}
                    </span>
                  </div>
                  
                  {order.paymentMethod && (
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-600">Pagamento:</span>
                      <span className="text-xs">{getPaymentMethodLabel(order.paymentMethod)}</span>
                    </div>
                  )}
                  
                  {order.items && order.items.length > 0 && (
                    <div className="text-xs text-gray-600">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                    </div>
                  )}
                </div>

                {/* Observações */}
                {order.observations && (
                  <div className="text-xs text-gray-600 bg-gray-50 p-1 rounded" style={{ borderRadius: '100px' }}>
                    {order.observations}
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default OrderAccordion;
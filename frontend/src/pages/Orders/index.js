import React, { useState, useEffect, useReducer, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

import MainContainer from "../../components/MainContainer";
import Title from "../../components/Title";
import Icon from "../../components/Icon";
import PrintOrder from "../../components/PrintOrder";

// Shadcn/UI Components
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogContent,
  DialogFooter,
} from "../../components/ui/dialog";
import { Checkbox } from "../../components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";

import OrderModal from "../../components/OrderModal";
import api from "../../services/api";
import { socketConnection } from "../../services/socket";
import toastError from "../../errors/toastError";

const reducer = (state, action) => {
  if (action.type === "LOAD_ORDERS") {
    // Se for append (scroll infinito), concatena
    if (action.append) {
      // Evita duplicatas
      const existingIds = state.map(order => order.id);
      const newOrders = action.payload.filter(order => !existingIds.includes(order.id));
      return [...state, ...newOrders];
    }
    // Senão, substitui completamente (paginação tradicional ou reset)
    return action.payload;
  }

  if (action.type === "UPDATE_ORDERS") {
    const order = action.payload;
    const orderIndex = state.findIndex((s) => s.id === order.id);

    if (orderIndex !== -1) {
      state[orderIndex] = order;
      return [...state];
    } else {
      return [order, ...state];
    }
  }

  if (action.type === "DELETE_ORDER") {
    const orderId = action.payload;
    const orderIndex = state.findIndex((s) => s.id === orderId);
    if (orderIndex !== -1) {
      state.splice(orderIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const Orders = () => {
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [deletingOrders, setDeletingOrders] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); // Novo filtro por status
  const [orders, dispatch] = useReducer(reducer, []);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [printingOrders, setPrintingOrders] = useState([]);
  const [infiniteScrollEnabled, setInfiniteScrollEnabled] = useState(true); // Padrão: scroll infinito
  const scrollContainerRef = useRef(null);

  // Mapeamento de status para exibição
  const statusLabels = {
    "": "Filtrar por status",
    "pending": "Pendente",
    "confirmed": "Confirmado", 
    "preparing": "Preparando",
    "ready": "Pronto",
    "out_for_delivery": "Saiu para entrega",
    "delivered": "Entregue",
    "cancelled": "Cancelado"
  };

  // Cores dos status para o select
  const statusColors = {
    "": "bg-gray-400",
    "pending": "bg-orange-400",
    "confirmed": "bg-blue-400",
    "preparing": "bg-yellow-400", 
    "ready": "bg-green-400",
    "out_for_delivery": "bg-purple-400",
    "delivered": "bg-green-600",
    "cancelled": "bg-red-400"
  };

  // Função para renderizar o valor selecionado no select
  const renderSelectedStatus = (value) => {
    if (!value || value === "") {
      return <span className="text-gray-500 text-xs">Filtrar por status</span>;
    }
    return (
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${statusColors[value]}`}></div>
        <span className="text-xs">{statusLabels[value]}</span>
      </div>
    );
  };

  // Hook para scroll infinito - sempre ativo
  useEffect(() => {
    if (loading || !hasMore) return;

    const handleScroll = () => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const { scrollTop, scrollHeight, clientHeight } = container;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 200; // 200px antes do final

      if (isNearBottom && !loading && hasMore) {
        console.log("🔄 Scroll infinito acionado, carregando página:", pageNumber + 1);
        setPageNumber(prev => prev + 1);
      }
    };

    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [loading, hasMore, pageNumber]);

  const fetchOrders = useCallback(async () => {
    try {
      console.log("🔍 Buscando pedidos:", {
        searchParam,
        pageNumber,
        startDate,
        endDate,
        statusFilter
      });
      
      const { data } = await api.get("/orders", {
        params: { searchParam, pageNumber, startDate, endDate, status: statusFilter },
      });
      
      console.log("📋 Resposta da API:", {
        ordersCount: data.orders.length,
        totalCount: data.count,
        hasMore: data.hasMore,
        currentPage: pageNumber
      });
      
      // Determinar se deve fazer append (scroll infinito e página > 1)
      const shouldAppend = pageNumber > 1;
      
      dispatch({ 
        type: "LOAD_ORDERS", 
        payload: data.orders,
        append: shouldAppend
      });
      
      setHasMore(data.hasMore);
      setTotalCount(data.count);
      setLoading(false);
    } catch (err) {
      console.error("❌ Erro ao buscar pedidos:", err);
      toastError(err);
      setLoading(false);
    }
  }, [searchParam, pageNumber, startDate, endDate, statusFilter]); // Removido infiniteScrollEnabled das dependências

  useEffect(() => {
    // Reset apenas quando mudam os filtros (não quando muda modo de scroll)
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam, startDate, endDate, statusFilter]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      fetchOrders();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [fetchOrders]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    socket.on(`company-${companyId}-order`, (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_ORDERS", payload: data.order });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_ORDER", payload: +data.orderId });
      }

      if (data.action === "bulkDelete") {
        data.orderIds.forEach((orderId) => {
          dispatch({ type: "DELETE_ORDER", payload: +orderId });
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleOpenOrderModal = () => {
    setSelectedOrder(null);
    setOrderModalOpen(true);
  };

  const handleCloseOrderModal = () => {
    setSelectedOrder(null);
    setOrderModalOpen(false);
  };

  const handleEditOrder = (order) => {
    setSelectedOrder(order);
    setOrderModalOpen(true);
  };

  const handleViewOrder = (order) => {
    setViewingOrder(order);
    setViewModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setViewingOrder(null);
    setViewModalOpen(false);
  };

  const handleDeleteOrder = async (orderId) => {
    setOrderToDelete(orderId);
    setDeleteModalOpen(true);
  };

  const confirmDeleteOrder = async () => {
    try {
      await api.delete(`/orders/${orderToDelete}`);
      toast.success("Pedido excluído com sucesso!");
      setDeleteModalOpen(false);
      setOrderToDelete(null);
    } catch (err) {
      toastError(err);
    }
  };

  const cancelDeleteOrder = () => {
    setDeleteModalOpen(false);
    setOrderToDelete(null);
  };

  const handleSelectOrder = (orderId) => {
    setSelectedOrders((prev) => {
      if (prev.includes(orderId)) {
        return prev.filter((id) => id !== orderId);
      }
      return [...prev, orderId];
    });
  };

  const handleSelectAllOrders = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map((order) => order.id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedOrders.length === 0) return;

    setDeletingOrders(true);
    try {
      await api.post("/orders/bulk-delete", {
        orderIds: selectedOrders,
      });
      setSelectedOrders([]);
      setConfirmModalOpen(false);
      toast.success(`${selectedOrders.length} pedido(s) excluído(s) com sucesso!`);
    } catch (err) {
      toastError(err);
    }
    setDeletingOrders(false);
  };

  const handlePrintOrder = (order) => {
    setPrintingOrders([order]);
  };

  const handlePrintSelectedOrders = () => {
    if (selectedOrders.length === 0) {
      toast.error("Selecione pelo menos um pedido para imprimir");
      return;
    }
    
    const ordersToPrint = orders.filter(order => selectedOrders.includes(order.id));
    setPrintingOrders(ordersToPrint);
  };

  const handlePrintComplete = () => {
    setPrintingOrders([]);
  };

  // Paginação simples - não precisamos mais de scroll infinito

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { 
        label: "Pendente", 
        style: { 
          backgroundColor: "#FEF3C7", 
          color: "#92400E", 
          border: "1px solid #FDE68A",
          borderRadius: "100px",
          fontSize: "11px",
          fontWeight: "500",
          padding: "4px 8px"
        }
      },
      confirmed: { 
        label: "Confirmado", 
        style: { 
          backgroundColor: "#DBEAFE", 
          color: "#1E40AF", 
          border: "1px solid #93C5FD",
          borderRadius: "100px",
          fontSize: "11px",
          fontWeight: "500",
          padding: "4px 8px"
        }
      },
      preparing: { 
        label: "Preparando", 
        style: { 
          backgroundColor: "#FED7AA", 
          color: "#C2410C", 
          border: "1px solid #FDBA74",
          borderRadius: "100px",
          fontSize: "11px",
          fontWeight: "500",
          padding: "4px 8px"
        }
      },
      ready: { 
        label: "Pronto", 
        style: { 
          backgroundColor: "#DCFCE7", 
          color: "#166534", 
          border: "1px solid #86EFAC",
          borderRadius: "100px",
          fontSize: "11px",
          fontWeight: "500",
          padding: "4px 8px"
        }
      },
      out_for_delivery: { 
        label: "Saiu para entrega", 
        style: { 
          backgroundColor: "#E9D5FF", 
          color: "#7C2D12", 
          border: "1px solid #C4B5FD",
          borderRadius: "100px",
          fontSize: "11px",
          fontWeight: "500",
          padding: "4px 8px"
        }
      },
      delivered: { 
        label: "Entregue", 
        style: { 
          backgroundColor: "#D1FAE5", 
          color: "#065F46", 
          border: "1px solid #6EE7B7",
          borderRadius: "100px",
          fontSize: "11px",
          fontWeight: "500",
          padding: "4px 8px"
        }
      },
      cancelled: { 
        label: "Cancelado", 
        style: { 
          backgroundColor: "#FEE2E2", 
          color: "#991B1B", 
          border: "1px solid #FCA5A5",
          borderRadius: "100px",
          fontSize: "11px",
          fontWeight: "500",
          padding: "4px 8px"
        }
      },
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span style={{
        ...config.style,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap"
      }}>
        {config.label}
      </span>
    );
  };

  return (
    <MainContainer>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <Title>Pedidos</Title>
          <Button
            onClick={handleOpenOrderModal}
            className="rounded-full"
            style={{
              backgroundColor: "#00142a",
              borderColor: "#00142a",
              color: "#FFFFFF"
            }}
          >
            <Icon name="plus" className="w-4 h-4 mr-2" style={{ color: "#FFFFFF" }} />
            Novo Pedido
          </Button>
        </div>

        <Card className="flex-1 flex flex-col">
          <CardHeader className="border-b" style={{ borderColor: "#DDDDDD", paddingBottom: "24px" }}>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Icon
                    name="search-lg"
                    className="absolute left-3 top-3 w-4 h-4 text-gray-400"
                  />
                  <Input
                    placeholder="Buscar por cliente, telefone ou número do pedido..."
                    value={searchParam}
                    onChange={handleSearch}
                    className="pl-10"
                    style={{ borderRadius: "8px" }}
                  />
                </div>
              </div>
              <div className="flex gap-2 items-center">
                <div className="relative">
                  <Icon
                    name="filter"
                    className="absolute left-3 top-3 w-4 h-4 text-gray-400"
                  />
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger style={{ borderRadius: "8px", minWidth: "170px", paddingLeft: "36px", fontSize: "12px" }}>
                      {renderSelectedStatus(statusFilter)}
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                          <span className="text-xs">Todos os status</span>
                        </div>
                      </SelectItem>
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
                </div>
                
                <Input
                  type="date"
                  placeholder="Data inicial"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{ borderRadius: "8px", minWidth: "140px" }}
                />
                <Input
                  type="date"
                  placeholder="Data final"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{ borderRadius: "8px", minWidth: "140px" }}
                />
                
                {/* Botão para limpar filtros */}
                {(statusFilter || startDate || endDate || searchParam) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setStatusFilter("");
                      setStartDate("");
                      setEndDate("");
                      setSearchParam("");
                    }}
                    style={{ borderRadius: "8px" }}
                    title="Limpar todos os filtros"
                  >
                    <Icon name="x" className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            {selectedOrders.length > 0 && (
              <div className="flex items-center justify-between mt-4 p-3 rounded-lg bg-blue-50">
                <span className="text-sm text-blue-700">
                  {selectedOrders.length} pedido(s) selecionado(s)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrintSelectedOrders}
                    className="rounded-full"
                    style={{
                      borderColor: '#00142a',
                      color: '#00142a'
                    }}
                  >
                    <Icon name="printer" className="w-4 h-4 mr-2" style={{ color: '#00142a' }} />
                    Imprimir
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setConfirmModalOpen(true)}
                    disabled={deletingOrders}
                    className="rounded-full"
                  >
                    <Icon name="trash-02" className="w-4 h-4 mr-2" style={{ color: "#FFFFFF" }} />
                    Excluir Selecionados
                  </Button>
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent className="flex-1 p-0">
            <div 
              ref={scrollContainerRef}
              className="overflow-auto h-full"
              style={{ 
                maxHeight: 'calc(100vh - 260px)', // Altura máxima otimizada (removido controles)
                minHeight: '500px' // Altura mínima maior para melhor experiência
              }}
            >
              {orders.length === 0 && !loading ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <Icon name="shopping-cart-01" className="w-12 h-12 mb-4 opacity-50" />
                  <p className="text-lg font-medium">Nenhum pedido encontrado</p>
                  <p className="text-sm">Clique em "Novo Pedido" para criar seu primeiro pedido</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
                    {orders.map((order) => (
                    <Card 
                      key={order.id} 
                      className="relative overflow-hidden hover:shadow-lg transition-shadow duration-200 cursor-pointer" 
                      style={{ borderRadius: '12px' }}
                      onClick={() => handleViewOrder(order)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={selectedOrders.includes(order.id)}
                              onCheckedChange={() => handleSelectOrder(order.id)}
                              className="mt-1"
                            />
                          </div>
                          <div onClick={(e) => e.stopPropagation()}>
                            {getStatusBadge(order.status)}
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <h3 className="font-semibold text-gray-900 text-sm mb-1">Pedido #{order.id}</h3>
                            <p className="font-medium text-gray-800 text-sm">{order.customerName}</p>
                            <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                              <Icon name="phone" className="h-3 w-3" />
                              {order.customerPhone}
                            </p>
                          </div>
                          
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Icon name="calendar" className="h-3 w-3" />
                            {format(new Date(order.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                          </div>
                          
                          {order.items && order.items.length > 0 && (
                            <div className="bg-gray-50 rounded-lg p-3">
                              <p className="text-xs font-medium text-gray-700 mb-2">Itens ({order.items.length}):</p>
                              <div className="space-y-1">
                                {order.items.slice(0, 2).map((item, index) => (
                                  <p key={index} className="text-xs text-gray-600 truncate">
                                    {item.quantity}x {item.productName}
                                  </p>
                                ))}
                                {order.items.length > 2 && (
                                  <p className="text-xs text-gray-500">
                                    +{order.items.length - 2} mais...
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                          
                          <div className="border-t pt-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-gray-700">Total:</span>
                              <span className="font-bold text-lg text-green-600">R$ {parseFloat(order.totalAmount).toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-end space-x-2 mt-4 pt-4 border-t">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePrintOrder(order);
                            }}
                            style={{ 
                              borderRadius: '100px',
                              borderColor: '#E5E7EB',
                              color: '#6B7280',
                              backgroundColor: '#F9FAFB',
                              fontSize: '10px',
                              padding: '4px 8px',
                              height: '28px',
                              minWidth: 'auto'
                            }}
                            className="flex items-center gap-1 hover:bg-gray-100"
                          >
                            <Icon name="printer" className="h-3 w-3" />
                            Imprimir
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditOrder(order);
                            }}
                            style={{ 
                              borderRadius: '100px',
                              borderColor: '#DBEAFE',
                              color: '#3B82F6',
                              backgroundColor: '#EFF6FF',
                              fontSize: '10px',
                              padding: '4px 8px',
                              height: '28px',
                              minWidth: 'auto'
                            }}
                            className="flex items-center gap-1 hover:bg-blue-100"
                          >
                            <Icon name="edit-01" className="h-3 w-3" />
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteOrder(order.id);
                            }}
                            style={{ 
                              borderRadius: '100px',
                              borderColor: '#FECACA',
                              color: '#EF4444',
                              backgroundColor: '#FEF2F2',
                              fontSize: '10px',
                              padding: '4px 8px',
                              height: '28px',
                              minWidth: 'auto'
                            }}
                            className="flex items-center gap-1 hover:bg-red-100"
                          >
                            <Icon name="trash-02" className="h-3 w-3" />
                            Excluir
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  </div>

                  {/* Loading indicator no final da lista para scroll infinito */}
                  {loading && hasMore && (
                    <div className="flex justify-center p-6">
                      <div className="flex items-center gap-3 text-gray-500">
                        <div className="animate-spin w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full"></div>
                        <span>Carregando mais pedidos...</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Loading indicator inicial */}
                  {loading && orders.length === 0 && (
                    <div className="flex justify-center p-4">
                      <div className="flex items-center gap-2 text-gray-500">
                        <div className="animate-spin w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full"></div>
                        <span>Carregando pedidos...</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Mensagem de fim para scroll infinito */}
                  {!loading && !hasMore && orders.length > 0 && (
                    <div className="flex justify-center p-6">
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Icon name="check-circle" className="w-4 h-4" />
                        <span>Todos os pedidos foram carregados</span>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Paginação inteligente */}
              {totalCount > 0 && (
                <div className="sticky bottom-0 bg-white border-t shadow-lg">
                  <div className="flex justify-between items-center px-6 py-4">
                    <div className="text-sm text-gray-600">
                      Carregados <strong>{orders.length}</strong> de <strong>{totalCount}</strong> pedidos
                      {(statusFilter || startDate || endDate || searchParam) && (
                        <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                          <Icon name="filter" className="w-3 h-3 inline mr-1" />
                          Filtros ativos
                        </span>
                      )}
                      {hasMore && (
                        <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                          Role para carregar mais
                        </span>
                      )}
                      {!hasMore && orders.length > 0 && (
                        <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                          Todos carregados
                        </span>
                      )}
                    </div>
                    
                    {/* Indicador de loading para scroll infinito */}
                    {loading && hasMore && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <div className="animate-spin w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full"></div>
                        Carregando mais...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <OrderModal
        open={orderModalOpen}
        onClose={handleCloseOrderModal}
        orderId={selectedOrder?.id}
      />

      {/* Modal de Confirmação de Exclusão Individual */}
      <Dialog open={deleteModalOpen} onClose={cancelDeleteOrder}>
        <DialogContent style={{ maxWidth: '400px', width: '90%' }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#DC2626', fontSize: '18px', fontWeight: 'bold' }}>
              Confirmar Exclusão
            </DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir este pedido?
            </DialogDescription>
          </DialogHeader>
          <div className="p-4">
            <p className="text-sm text-gray-600 mb-4">
              Esta ação não pode ser desfeita. O pedido será removido permanentemente do sistema.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={cancelDeleteOrder}
                style={{
                  borderRadius: "100px",
                  backgroundColor: "#F5F5F5",
                  color: "#5E5E5E",
                  border: "1px solid #DDDDDD",
                  flex: 1
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={confirmDeleteOrder}
                style={{
                  borderRadius: "100px",
                  backgroundColor: "#DC2626",
                  color: "#FFFFFF",
                  flex: 1
                }}
              >
                Excluir Pedido
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmação de Exclusão em Lote */}
      <Dialog open={confirmModalOpen} onClose={() => setConfirmModalOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar exclusão em lote</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir {selectedOrders.length} pedido(s)? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="p-6">
            <p className="text-sm" style={{ color: '#5E5E5E' }}>
              Esta ação não pode ser desfeita.
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmModalOpen(false)}
              style={{
                borderRadius: "100px",
                backgroundColor: "#F5F5F5",
                color: "#5E5E5E",
                border: "1px solid #DDDDDD"
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleBulkDelete}
              disabled={deletingOrders}
              style={{
                borderRadius: "100px",
                backgroundColor: "#FF4444",
                color: "#FFFFFF"
              }}
            >
              {deletingOrders ? "Excluindo..." : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Visualização Completa do Pedido */}
      <Dialog open={viewModalOpen} onClose={handleCloseViewModal}>
        <DialogContent style={{ maxWidth: '600px', width: '90%' }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#00142a', fontSize: '20px', fontWeight: 'bold' }}>
              Pedido #{viewingOrder?.id}
            </DialogTitle>
            <DialogDescription>
              Visualização completa do pedido
            </DialogDescription>
          </DialogHeader>
          
          {viewingOrder && (
            <div className="space-y-6 p-6">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-700">Status:</span>
                {getStatusBadge(viewingOrder.status)}
              </div>

              {/* Informações do Cliente */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Icon name="user-01" className="h-4 w-4" style={{ color: '#00142a' }} />
                  Dados do Cliente
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nome:</span>
                    <span className="font-medium">{viewingOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Telefone:</span>
                    <span className="font-medium">{viewingOrder.customerPhone}</span>
                  </div>
                  {viewingOrder.customerEmail && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">E-mail:</span>
                      <span className="font-medium">{viewingOrder.customerEmail}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Informações do Pedido */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Icon name="shopping-cart-01" className="h-4 w-4" style={{ color: '#00142a' }} />
                  Informações do Pedido
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Data/Hora:</span>
                    <span className="font-medium">
                      {format(new Date(viewingOrder.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                  {viewingOrder.paymentMethod && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pagamento:</span>
                      <span className="font-medium">{viewingOrder.paymentMethod}</span>
                    </div>
                  )}
                  {viewingOrder.deliveryMethod && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Entrega:</span>
                      <span className="font-medium">{viewingOrder.deliveryMethod}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Itens do Pedido */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Icon name="package" className="h-4 w-4" style={{ color: '#00142a' }} />
                  Itens do Pedido ({viewingOrder.items?.length || 0})
                </h3>
                <div className="space-y-3">
                  {viewingOrder.items && viewingOrder.items.length > 0 ? (
                    viewingOrder.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-start p-3 bg-white rounded border">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.productName}</h4>
                          {item.productDescription && (
                            <p className="text-sm text-gray-600 mt-1">{item.productDescription}</p>
                          )}
                          <p className="text-sm text-gray-500 mt-1">
                            Quantidade: {item.quantity} × R$ {parseFloat(item.unitPrice).toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-semibold text-green-600">
                            R$ {(item.quantity * parseFloat(item.unitPrice)).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">Nenhum item encontrado</p>
                  )}
                </div>
              </div>

              {/* Observações */}
              {viewingOrder.notes && (
                <div className="border rounded-lg p-4 bg-gray-50">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Icon name="file-01" className="h-4 w-4" style={{ color: '#00142a' }} />
                    Observações
                  </h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{viewingOrder.notes}</p>
                </div>
              )}

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-semibold text-gray-900">Total:</span>
                  <span className="text-2xl font-bold text-green-600">
                    R$ {parseFloat(viewingOrder.totalAmount).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Botões de Ação */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => {
                    handleCloseViewModal();
                    handlePrintOrder(viewingOrder);
                  }}
                  style={{
                    backgroundColor: "#00142a",
                    color: "#FFFFFF",
                    borderRadius: "100px",
                    flex: 1
                  }}
                  className="flex items-center justify-center gap-2"
                >
                  <Icon name="printer" className="h-4 w-4" style={{ color: "#FFFFFF" }} />
                  Imprimir
                </Button>
                <Button
                  onClick={() => {
                    handleCloseViewModal();
                    handleEditOrder(viewingOrder);
                  }}
                  style={{
                    backgroundColor: "#00142a",
                    color: "#FFFFFF",
                    borderRadius: "100px",
                    flex: 1
                  }}
                  className="flex items-center justify-center gap-2"
                >
                  <Icon name="edit-01" className="h-4 w-4" style={{ color: "#FFFFFF" }} />
                  Editar Pedido
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Componente de Impressão */}
      {printingOrders.length > 0 && (
        <PrintOrder 
          orders={printingOrders} 
          onClose={handlePrintComplete}
        />
      )}
    </MainContainer>
  );
};

export default Orders;
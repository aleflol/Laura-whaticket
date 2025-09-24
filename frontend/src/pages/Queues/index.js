import React, { useEffect, useReducer, useState } from "react";
import { Edit, Trash2, Plus, MessageSquare } from "lucide-react";
import { toast } from "react-toastify";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import QueueModal from "../../components/QueueModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import { socketConnection } from "../../services/socket";

const reducer = (state, action) => {
  if (action.type === "LOAD_QUEUES") {
    const queues = action.payload;
    const newQueues = [];

    queues.forEach((queue) => {
      const queueIndex = state.findIndex((q) => q.id === queue.id);
      if (queueIndex !== -1) {
        state[queueIndex] = queue;
      } else {
        newQueues.push(queue);
      }
    });

    return [...state, ...newQueues];
  }

  if (action.type === "UPDATE_QUEUES") {
    const queue = action.payload;
    const queueIndex = state.findIndex((u) => u.id === queue.id);

    if (queueIndex !== -1) {
      state[queueIndex] = queue;
      return [...state];
    } else {
      return [queue, ...state];
    }
  }

  if (action.type === "DELETE_QUEUE") {
    const queueId = action.payload;
    const queueIndex = state.findIndex((q) => q.id === queueId);
    if (queueIndex !== -1) {
      state.splice(queueIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const Queues = () => {
  const [queues, dispatch] = useReducer(reducer, []);
  const [loading, setLoading] = useState(false);

  const [queueModalOpen, setQueueModalOpen] = useState(false);
  const [selectedQueue, setSelectedQueue] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/queue");
        dispatch({ type: "LOAD_QUEUES", payload: data });

        setLoading(false);
      } catch (err) {
        toastError(err);
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    socket.on(`company-${companyId}-queue`, (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_QUEUES", payload: data.queue });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_QUEUE", payload: data.queueId });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleOpenQueueModal = () => {
    setQueueModalOpen(true);
    setSelectedQueue(null);
  };

  const handleCloseQueueModal = () => {
    setQueueModalOpen(false);
    setSelectedQueue(null);
  };

  const handleEditQueue = (queue) => {
    setSelectedQueue(queue);
    setQueueModalOpen(true);
  };

  const handleCloseConfirmationModal = () => {
    setConfirmModalOpen(false);
    setSelectedQueue(null);
  };

  const handleDeleteQueue = async (queueId) => {
    try {
      await api.delete(`/queue/${queueId}`);
      toast.success(i18n.t("Queue deleted successfully!"));
    } catch (err) {
      toastError(err);
    }
    setSelectedQueue(null);
  };

  return (
    <MainContainer>
      <ConfirmationModal
        title={
          selectedQueue &&
          `${i18n.t("queues.confirmationModal.deleteTitle")} ${
            selectedQueue.name
          }?`
        }
        open={confirmModalOpen}
        onClose={handleCloseConfirmationModal}
        onConfirm={() => handleDeleteQueue(selectedQueue.id)}
      >
        {i18n.t("queues.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <QueueModal
        open={queueModalOpen}
        onClose={handleCloseQueueModal}
        queueId={selectedQueue?.id}
      />
      <MainHeader>
        <Title>{i18n.t("queues.title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            onClick={handleOpenQueueModal}
            className="flex items-center gap-2 px-6 py-3 h-12"
            style={{
              backgroundColor: '#00142a',
              color: '#FFFFFF',
              borderRadius: '100px',
              fontSize: '16px',
              fontWeight: '500'
            }}
          >
            <Plus className="h-5 w-5" />
            {i18n.t("queues.buttons.add")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      
      <div className="flex-1 p-4">
        <Card 
          className="bg-white shadow-sm h-full" 
          style={{ border: '1px solid #DDDDDD', borderRadius: '12px' }}
        >
          <CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
            <div className="flex items-center gap-3">
              <div 
                className="flex items-center justify-center w-10 h-10 rounded-full" 
                style={{ backgroundColor: '#00142a' }}
              >
                <MessageSquare className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold" style={{ color: '#00142a' }}>
                  {i18n.t("queues.title")}
                </CardTitle>
                <CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
                  Gerencie as filas de atendimento do sistema
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div 
              className="overflow-y-auto"
              style={{ maxHeight: 'calc(100vh - 280px)' }}
            >
              {/* Header da Tabela */}
              <div className="grid grid-cols-4 gap-4 p-4 border-b" style={{ borderColor: '#DDDDDD', backgroundColor: '#F9F9F9' }}>
                <div className="text-sm font-semibold" style={{ color: '#1E1E1E' }}>
                  {i18n.t("queues.table.name")}
                </div>
                <div className="text-sm font-semibold" style={{ color: '#1E1E1E' }}>
                  {i18n.t("queues.table.color")}
                </div>
                <div className="text-sm font-semibold" style={{ color: '#1E1E1E' }}>
                  {i18n.t("queues.table.greeting")}
                </div>
                <div className="text-sm font-semibold text-center" style={{ color: '#1E1E1E' }}>
                  {i18n.t("queues.table.actions")}
                </div>
              </div>

              {/* Dados da Tabela */}
              {queues.map((queue, index) => (
                <div 
                  key={queue.id} 
                  className="grid grid-cols-4 gap-4 p-4 border-b hover:bg-gray-50 transition-colors duration-200"
                  style={{ 
                    borderColor: '#DDDDDD',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAFAFA'
                  }}
                >
                  <div className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                    {queue.name}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-full border-2 border-gray-200 flex-shrink-0"
                      style={{ backgroundColor: queue.color }}
                      title={`Cor: ${queue.color}`}
                    />
                    <span className="text-xs font-mono" style={{ color: '#5E5E5E' }}>
                      {queue.color}
                    </span>
                  </div>
                  
                  <div className="text-sm" style={{ color: '#5E5E5E' }}>
                    <div 
                      className="truncate max-w-xs" 
                      title={queue.greetingMessage}
                      style={{ maxWidth: '300px' }}
                    >
                      {queue.greetingMessage || (
                        <span style={{ color: '#9A9A9A', fontStyle: 'italic' }}>
                          Nenhuma mensagem definida
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditQueue(queue)}
                      className="h-10 w-10 p-0 hover:bg-blue-50"
                      style={{ color: '#00142a' }}
                    >
                      <Edit className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedQueue(queue);
                        setConfirmModalOpen(true);
                      }}
                      className="h-10 w-10 p-0 hover:bg-red-50"
                      style={{ color: '#DC2626' }}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="p-8 text-center">
                  <div className="flex items-center justify-center gap-2" style={{ color: '#5E5E5E' }}>
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                    Carregando filas...
                  </div>
                </div>
              )}

              {!loading && queues.length === 0 && (
                <div className="p-8 text-center">
                  <MessageSquare className="h-16 w-16 mx-auto mb-4" style={{ color: '#9A9A9A' }} />
                  <p className="text-base mb-2" style={{ color: '#1E1E1E', fontWeight: '500' }}>
                    Nenhuma fila cadastrada
                  </p>
                  <p className="text-sm mb-6" style={{ color: '#5E5E5E' }}>
                    Comece criando sua primeira fila de atendimento para organizar os contatos.
                  </p>
                  <Button
                    onClick={handleOpenQueueModal}
                    className="mt-4 px-6 py-3 h-12"
                    style={{
                      backgroundColor: '#00142a',
                      color: '#FFFFFF',
                      borderRadius: '100px',
                      fontSize: '16px',
                      fontWeight: '500'
                    }}
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Criar primeira fila
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainContainer>
  );
};

export default Queues;

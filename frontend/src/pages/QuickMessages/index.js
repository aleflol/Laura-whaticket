import React, { useState, useEffect, useContext } from "react";
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import Title from "../../components/Title";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Plus, Trash2 } from "lucide-react";

import QuickMessagesTable from "../../components/QuickMessagesTable";
import QuickMessageDialog from "../../components/QuickMessageDialog";
import ConfirmationModal from "../../components/ConfirmationModal";

import { i18n } from "../../translate/i18n";
import { toast } from "react-toastify";

import useQuickMessages from "../../hooks/useQuickMessages";
import { AuthContext } from "../../context/Auth/AuthContext";

function QuickMessages(props) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [messageSelected, setMessageSelected] = useState({});
  const [showOnDeleteDialog, setShowOnDeleteDialog] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  const {
    list: listMessages,
    save: saveMessage,
    update: updateMessage,
    deleteRecord: deleteMessage,
  } = useQuickMessages();

  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      await loadingQuickMessages();
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadingQuickMessages = async () => {
    setLoading(true);
    try {
      const companyId = localStorage.getItem("companyId");
      const messages = await listMessages({ companyId, userId: user.id });
      setMessages(messages);
    } catch (e) {
      toast.error(e);
    }
    setLoading(false);
  };

  const handleOpenToAdd = () => {
    setModalOpen(true);
  };

  const handleOpenToEdit = (message) => {
    setMessageSelected(message);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setMessageSelected({ id: null, message: "", shortcode: "" });
  };

  const handleSave = async (message) => {
    handleCloseModal();
    try {
      await saveMessage(message);
      await loadingQuickMessages();
      toast.success("Messagem adicionada com sucesso.");
    } catch (e) {
      toast.error(e);
    }
  };

  const handleEdit = async (message) => {
    handleCloseModal();
    try {
      await updateMessage(message);
      await loadingQuickMessages();
      toast.success("Messagem atualizada com sucesso.");
    } catch (e) {
      toast.error(e);
    }
  };

  const handleDelete = async (message) => {
    handleCloseModal();
    try {
      await deleteMessage(message.id);
      await loadingQuickMessages();
      toast.success("Mensagem excluída com sucesso.");
    } catch (e) {
      toast.error(e);
    }
  };

  // Função para seleção em massa
  const handleSelectAll = (checked) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedMessages(messages.map(msg => msg.id));
    } else {
      setSelectedMessages([]);
    }
  };

  const handleSelectMessage = (messageId, checked) => {
    if (checked) {
      setSelectedMessages(prev => [...prev, messageId]);
    } else {
      setSelectedMessages(prev => prev.filter(id => id !== messageId));
      setSelectAll(false);
    }
  };

  // Função para exclusão em massa
  const handleDeleteSelected = async () => {
    if (selectedMessages.length === 0) {
      toast.warning("Nenhuma mensagem selecionada para exclusão.");
      return;
    }

    const confirmDelete = window.confirm(
      `Tem certeza que deseja excluir ${selectedMessages.length} mensagem(ns) selecionada(s)? Esta ação não pode ser desfeita.`
    );

    if (!confirmDelete) return;

    try {
      setLoading(true);
      
      // Excluir mensagens em paralelo para melhor performance
      await Promise.all(
        selectedMessages.map(messageId => deleteMessage(messageId))
      );

      await loadingQuickMessages();
      setSelectedMessages([]);
      setSelectAll(false);
      
      toast.success(`${selectedMessages.length} mensagem(ns) excluída(s) com sucesso.`);
    } catch (e) {
      toast.error("Erro ao excluir mensagens: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Atualizar selectAll quando todas as mensagens estão selecionadas
  useEffect(() => {
    if (messages.length > 0 && selectedMessages.length === messages.length) {
      setSelectAll(true);
    } else {
      setSelectAll(false);
    }
  }, [selectedMessages, messages]);

  return (
    <MainContainer>
      <MainHeader>
        <Title>{i18n.t("quickMessages.title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button 
            onClick={handleOpenToAdd}
            className="rounded-[100px] px-6 py-3 h-12"
            style={{
              backgroundColor: '#00142a',
              color: '#FFFFFF',
              fontSize: '16px',
              fontWeight: '500',
              borderRadius: '100px'
            }}
          >
            <Plus className="h-5 w-5 mr-2" />
            {i18n.t("quickMessages.buttons.add")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      
      <Card 
        className="flex-1 overflow-y-auto"
        style={{ 
          backgroundColor: '#FFFFFF',
          borderColor: '#DDDDDD'
        }}
      >
        {/* Controles de seleção */}
        <div className="flex items-center justify-between mb-3 p-2 border-b border-[#DDDDDD]">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="select-all"
              checked={selectAll}
              onCheckedChange={handleSelectAll}
              className="border-[#DDDDDD]"
            />
            <label 
              htmlFor="select-all" 
              className="text-sm font-medium cursor-pointer"
              style={{ color: '#00142a' }}
            >
              Selecionar todos ({selectedMessages.length} de {messages.length})
            </label>
          </div>
          
          {selectedMessages.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm" style={{ color: '#5E5E5E' }}>
                {selectedMessages.length} item(s) selecionado(s)
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDeleteSelected}
                disabled={loading}
                className="rounded-[100px] border-red-500 text-red-500 hover:bg-red-50 disabled:opacity-50"
                style={{ borderRadius: '100px' }}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Excluir selecionados
              </Button>
            </div>
          )}
        </div>

        <QuickMessagesTable
          readOnly={false}
          messages={messages}
          showLoading={loading}
          editMessage={handleOpenToEdit}
          deleteMessage={(message) => {
            setMessageSelected(message);
            setShowOnDeleteDialog(true);
          }}
          selectedMessages={selectedMessages}
          onSelectMessage={handleSelectMessage}
        />
      </Card>
      
      <QuickMessageDialog
        messageSelected={messageSelected}
        modalOpen={modalOpen}
        onClose={handleCloseModal}
        editMessage={handleEdit}
        saveMessage={handleSave}
      />
      <ConfirmationModal
        title="Excluir Registro"
        open={showOnDeleteDialog}
        onClose={setShowOnDeleteDialog}
        onConfirm={async () => {
          await handleDelete(messageSelected);
        }}
      >
        Deseja realmente excluir este registro?
      </ConfirmationModal>
    </MainContainer>
  );
}

export default QuickMessages;

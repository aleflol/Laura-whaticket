import React, { useContext, useState } from "react";
import { useHistory, useParams } from "react-router-dom";

// Shadcn/UI Components
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";

// Lucide React Icons
import { Edit, Trash2, MessageCircle } from "lucide-react";

// Componentes locais
import ConfirmationModal from "../../components/ConfirmationModal";

// Context e Services
import { AuthContext } from "../../context/Auth/AuthContext";
import { useDate } from "../../hooks/useDate";
import api from "../../services/api";

export default function ChatList({
  chats,
  handleSelectChat,
  handleDeleteChat,
  handleEditChat,
  pageInfo,
  loading,
}) {
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const { datetimeToClient } = useDate();

  const [confirmationModal, setConfirmModalOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState({});

  const { id } = useParams();

  const goToMessages = async (chat) => {
    if (unreadMessages(chat) > 0) {
      try {
        await api.post(`/chats/${chat.id}/read`, { userId: user.id });
      } catch (err) {}
    }

    if (id !== chat.uuid) {
      history.push(`/chats/${chat.uuid}`);
      handleSelectChat(chat);
    }
  };

  const handleDelete = () => {
    handleDeleteChat(selectedChat);
  };

  const unreadMessages = (chat) => {
    const currentUser = chat.users.find((u) => u.userId === user.id);
    return currentUser.unreads;
  };

  const getMainContent = (chat) => {
    const unreads = unreadMessages(chat);
    return (
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2 flex-1">
          <MessageCircle className="h-5 w-5" style={{ color: '#5E5E5E' }} />
          <span className="font-medium text-sm" style={{ color: '#1E1E1E' }}>
            {chat.title}
          </span>
          {unreads > 0 && (
            <Badge 
              variant="destructive" 
              className="h-5 px-2 text-xs font-medium"
              style={{
                backgroundColor: '#DC2626',
                color: '#FFFFFF',
                borderRadius: '10px'
              }}
            >
              {unreads}
            </Badge>
          )}
        </div>
      </div>
    );
  };

  const getSecondaryContent = (chat) => {
    if (!chat.lastMessage) return null;
    
    return (
      <div className="mt-1">
        <p className="text-xs" style={{ color: '#5E5E5E' }}>
          {datetimeToClient(chat.updatedAt)}: {chat.lastMessage}
        </p>
      </div>
    );
  };

  const isSelected = (chat) => chat.uuid === id;

  return (
    <>
      <ConfirmationModal
        title={"Excluir Conversa"}
        open={confirmationModal}
        onClose={setConfirmModalOpen}
        onConfirm={handleDelete}
      >
        Esta ação não pode ser revertida, confirmar?
      </ConfirmationModal>
      
      <div 
        className="flex flex-col h-full"
        style={{ backgroundColor: '#F8F9FA' }}
      >
        <div 
          className="flex-1 overflow-y-auto p-3 space-y-2"
          style={{ 
            scrollbarWidth: 'thin',
            scrollbarColor: '#DDDDDD transparent'
          }}
        >
          {Array.isArray(chats) && chats.length > 0 ? (
            chats.map((chat, key) => (
              <Card
                key={key}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                  isSelected(chat) ? 'ring-2' : ''
                }`}
                style={{
                  borderColor: isSelected(chat) ? '#00142a' : '#DDDDDD',
                  backgroundColor: isSelected(chat) ? '#F0F4FF' : '#FFFFFF',
                  borderRadius: '8px',
                  borderLeftWidth: isSelected(chat) ? '4px' : '1px',
                  borderLeftColor: isSelected(chat) ? '#00142a' : '#DDDDDD',
                  borderLeftStyle: 'solid'
                }}
                onClick={() => goToMessages(chat)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {getMainContent(chat)}
                      {getSecondaryContent(chat)}
                    </div>
                    
                    {chat.ownerId === user.id && (
                      <div className="flex items-center gap-1 ml-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-10 w-10 p-0 hover:bg-gray-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            goToMessages(chat).then(() => {
                              handleEditChat(chat);
                            });
                          }}
                        >
                          <Edit className="h-5 w-5" style={{ color: '#5E5E5E' }} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-10 w-10 p-0 hover:bg-red-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedChat(chat);
                            setConfirmModalOpen(true);
                          }}
                        >
                          <Trash2 className="h-5 w-5" style={{ color: '#DC2626' }} />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <MessageCircle className="h-12 w-12 mb-2" style={{ color: '#9CA3AF' }} />
              <p className="text-sm" style={{ color: '#5E5E5E' }}>
                Nenhuma conversa encontrada
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

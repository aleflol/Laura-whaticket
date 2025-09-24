import React, { useContext, useEffect, useRef, useState } from "react";
import { useParams, useHistory } from "react-router-dom";
import { Helmet } from "react-helmet";
import { MessageCircle, Plus, X } from "lucide-react";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import ChatList from "./ChatList";
import ChatMessages from "./ChatMessages";
import { UsersFilter } from "../../components/UsersFilter";
import api from "../../services/api";
import { socketConnection } from "../../services/socket";

import { has, isObject } from "lodash";

import { AuthContext } from "../../context/Auth/AuthContext";

export function ChatModal({
  open,
  chat,
  type,
  handleClose,
  handleLoadNewChat,
}) {
  const [users, setUsers] = useState([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    setTitle("");
    setUsers([]);
    if (type === "edit") {
      const userList = chat.users.map((u) => ({
        id: u.user.id,
        name: u.user.name,
      }));
      setUsers(userList);
      setTitle(chat.title);
    }
  }, [chat, open, type]);

  const handleSave = async () => {
    try {
      if (type === "edit") {
        await api.put(`/chats/${chat.id}`, {
          users,
          title,
        });
      } else {
        const { data } = await api.post("/chats", {
          users,
          title,
        });
        handleLoadNewChat(data);
      }
      handleClose();
    } catch (err) {}
  };

  if (!open) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={handleClose}
    >
      <div 
        className="relative w-full max-w-lg mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div 
          className="relative rounded-lg shadow-xl"
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #DDDDDD' }}
        >
          {/* Modal Header */}
          <div 
            className="flex items-center justify-between p-6 border-b"
            style={{ borderColor: '#DDDDDD' }}
          >
            <h2 
              className="text-xl font-semibold"
              style={{ color: '#00142a' }}
            >
              {type === "edit" ? "Editar Conversa" : "Nova Conversa"}
            </h2>
            <button
              onClick={handleClose}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              type="button"
            >
              <X className="h-4 w-4" style={{ color: '#5E5E5E' }} />
            </button>
          </div>
          
          {/* Modal Content */}
          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <label 
                className="text-sm font-medium"
                style={{ color: '#1E1E1E' }}
              >
                Título da Conversa
              </label>
              <Input
                placeholder="Digite o título da conversa"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  borderColor: '#DDDDDD',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  fontSize: '14px'
                }}
              />
            </div>
            
            <div className="space-y-2">
              <label 
                className="text-sm font-medium"
                style={{ color: '#1E1E1E' }}
              >
                Participantes
              </label>
              <UsersFilter
                onFiltered={(users) => setUsers(users)}
                initialUsers={users}
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div 
            className="flex items-center justify-end gap-3 p-6 border-t"
            style={{ borderColor: '#DDDDDD' }}
          >
            <Button
              onClick={handleClose}
              variant="outline"
              className="px-4 py-2 h-10"
              style={{
                borderColor: '#DDDDDD',
                color: '#5E5E5E',
                borderRadius: '100px',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              Cancelar
            </Button>
            
            <Button
              onClick={handleSave}
              className="px-6 py-2 h-10"
              style={{
                backgroundColor: '#00142a',
                color: '#FFFFFF',
                borderRadius: '100px',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              {type === "edit" ? "Salvar" : "Criar"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Chat() {
  const { user } = useContext(AuthContext);
  const history = useHistory();

  const [showDialog, setShowDialog] = useState(false);
  const [dialogType, setDialogType] = useState("new");
  const [currentChat, setCurrentChat] = useState({});
  const [chats, setChats] = useState([]);
  const [chatsPageInfo, setChatsPageInfo] = useState({ hasMore: false });
  const [messages, setMessages] = useState([]);
  const [messagesPageInfo, setMessagesPageInfo] = useState({ hasMore: false });
  const [messagesPage, setMessagesPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("chats");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const isMounted = useRef(true);
  const scrollToBottomRef = useRef();
  const { id } = useParams();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (isMounted.current) {
      findChats().then((data) => {
        const { records } = data;
        if (records.length > 0) {
          setChats(records);
          setChatsPageInfo(data);

          if (id && records.length) {
            const chat = records.find((r) => r.uuid === id);
            selectChat(chat);
          }
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isObject(currentChat) && has(currentChat, "id")) {
      findMessages(currentChat.id).then(() => {
        if (typeof scrollToBottomRef.current === "function") {
          setTimeout(() => {
            scrollToBottomRef.current();
          }, 300);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentChat]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    socket.on(`company-${companyId}-chat-user-${user.id}`, (data) => {
      if (data.action === "create") {
        setChats((prev) => [data.record, ...prev]);
      }
      if (data.action === "update") {
        const changedChats = chats.map((chat) => {
          if (chat.id === data.record.id) {
            setCurrentChat(data.record);
            return {
              ...data.record,
            };
          }
          return chat;
        });
        setChats(changedChats);
      }
    });

    socket.on(`company-${companyId}-chat`, (data) => {
      if (data.action === "delete") {
        const filteredChats = chats.filter((c) => c.id !== +data.id);
        setChats(filteredChats);
        setMessages([]);
        setMessagesPage(1);
        setMessagesPageInfo({ hasMore: false });
        setCurrentChat({});
        history.push("/chats");
      }
    });

    if (isObject(currentChat) && has(currentChat, "id")) {
      socket.on(`company-${companyId}-chat-${currentChat.id}`, (data) => {
        if (data.action === "new-message") {
          setMessages((prev) => [...prev, data.newMessage]);
          const changedChats = chats.map((chat) => {
            if (chat.id === data.newMessage.chatId) {
              return {
                ...data.chat,
              };
            }
            return chat;
          });
          setChats(changedChats);
          scrollToBottomRef.current();
        }

        if (data.action === "update") {
          const changedChats = chats.map((chat) => {
            if (chat.id === data.chat.id) {
              return {
                ...data.chat,
              };
            }
            return chat;
          });
          setChats(changedChats);
          scrollToBottomRef.current();
        }
      });
    }

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentChat]);

  const selectChat = (chat) => {
    try {
      setMessages([]);
      setMessagesPage(1);
      setCurrentChat(chat);
      setActiveTab("messages");
    } catch (err) {}
  };

  const sendMessage = async (contentMessage) => {
    setLoading(true);
    try {
      await api.post(`/chats/${currentChat.id}/messages`, {
        message: contentMessage,
      });
    } catch (err) {}
    setLoading(false);
  };

  const deleteChat = async (chat) => {
    try {
      await api.delete(`/chats/${chat.id}`);
    } catch (err) {}
  };

  const findMessages = async (chatId) => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/chats/${chatId}/messages?pageNumber=${messagesPage}`
      );
      setMessagesPage((prev) => prev + 1);
      setMessagesPageInfo(data);
      setMessages((prev) => [...data.records, ...prev]);
    } catch (err) {}
    setLoading(false);
  };

  const loadMoreMessages = async () => {
    if (!loading) {
      findMessages(currentChat.id);
    }
  };

  const findChats = async () => {
    try {
      const { data } = await api.get("/chats");
      return data;
    } catch (err) {
      console.log(err);
    }
  };

  const renderDesktopLayout = () => {
    return (
      <div 
        className="flex h-full"
        style={{ 
          border: '1px solid #DDDDDD',
          borderRadius: '8px',
          backgroundColor: '#FFFFFF'
        }}
      >
        {/* Chat List Side */}
        <div className="w-1/3 border-r" style={{ borderColor: '#DDDDDD', backgroundColor: '#F8F9FA' }}>
          {user.profile === "admin" && (
            <div className="p-4 border-b" style={{ borderColor: '#DDDDDD' }}>
              <Button
                onClick={() => {
                  setDialogType("new");
                  setShowDialog(true);
                }}
                className="w-full h-10"
                style={{
                  backgroundColor: '#00142a',
                  color: '#FFFFFF',
                  borderRadius: '100px',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                <Plus className="h-5 w-5 mr-2" />
                Nova Conversa
              </Button>
            </div>
          )}
          <ChatList
            chats={chats}
            pageInfo={chatsPageInfo}
            loading={loading}
            handleSelectChat={(chat) => selectChat(chat)}
            handleDeleteChat={(chat) => deleteChat(chat)}
            handleEditChat={() => {
              setDialogType("edit");
              setShowDialog(true);
            }}
          />
        </div>
        
        {/* Messages Side */}
        <div className="w-2/3">
          {isObject(currentChat) && has(currentChat, "id") ? (
            <ChatMessages
              chat={currentChat}
              scrollToBottomRef={scrollToBottomRef}
              pageInfo={messagesPageInfo}
              messages={messages}
              loading={loading}
              handleSendMessage={sendMessage}
              handleLoadMore={loadMoreMessages}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <MessageCircle className="h-20 w-20 mx-auto mb-4" style={{ color: '#9CA3AF' }} />
                <h3 className="text-lg font-medium mb-2" style={{ color: '#1E1E1E' }}>
                  Selecione uma conversa
                </h3>
                <p className="text-sm" style={{ color: '#5E5E5E' }}>
                  Escolha uma conversa da lista para começar a conversar
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderMobileLayout = () => {
    return (
      <div 
        className="h-full"
        style={{ 
          border: '1px solid #DDDDDD',
          borderRadius: '8px',
          backgroundColor: '#FFFFFF'
        }}
      >
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <div className="border-b" style={{ borderColor: '#DDDDDD' }}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="chats">Conversas</TabsTrigger>
              <TabsTrigger value="messages">Mensagens</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="chats" className="flex-1 mt-0">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b" style={{ borderColor: '#DDDDDD' }}>
                <Button
                  onClick={() => {
                    setDialogType("new");
                    setShowDialog(true);
                  }}
                  className="w-full h-10"
                  style={{
                    backgroundColor: '#00142a',
                    color: '#FFFFFF',
                    borderRadius: '100px',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Nova Conversa
                </Button>
              </div>
              <div className="flex-1">
                <ChatList
                  chats={chats}
                  pageInfo={chatsPageInfo}
                  loading={loading}
                  handleSelectChat={(chat) => selectChat(chat)}
                  handleDeleteChat={(chat) => deleteChat(chat)}
                  handleEditChat={() => {
                    setDialogType("edit");
                    setShowDialog(true);
                  }}
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="messages" className="flex-1 mt-0">
            {isObject(currentChat) && has(currentChat, "id") ? (
              <ChatMessages
                chat={currentChat}
                scrollToBottomRef={scrollToBottomRef}
                pageInfo={messagesPageInfo}
                messages={messages}
                loading={loading}
                handleSendMessage={sendMessage}
                handleLoadMore={loadMoreMessages}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-center p-8">
                <div>
                  <MessageCircle className="h-20 w-20 mx-auto mb-4" style={{ color: '#9CA3AF' }} />
                  <h3 className="text-lg font-medium mb-2" style={{ color: '#1E1E1E' }}>
                    Nenhuma conversa selecionada
                  </h3>
                  <p className="text-sm" style={{ color: '#5E5E5E' }}>
                    Volte para a aba Conversas e selecione uma conversa
                  </p>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  };

  return (
    <div className="h-screen" style={{ backgroundColor: '#F3F4F6' }}>
      <Helmet>
        <title>Chat - Laura Whaticket</title>
      </Helmet>
      <div className="h-full p-2">
        {isMobile ? renderMobileLayout() : renderDesktopLayout()}
      </div>
      {/* Modal de Chat */}
      <ChatModal
        type={dialogType}
        open={showDialog}
        chat={currentChat}
        handleLoadNewChat={(data) => {
          setMessages([]);
          setMessagesPage(1);
          setCurrentChat(data);
          setActiveTab("messages");
          history.push(`/chats/${data.uuid}`);
        }}
        handleClose={() => setShowDialog(false)}
      />
    </div>
  );
}

export default Chat;

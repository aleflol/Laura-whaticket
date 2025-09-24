import React, { useContext, useEffect, useRef, useState } from "react";

// Shadcn/UI Components
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

// Lucide React Icons
import { Send, User } from "lucide-react";

// Context e Services
import { AuthContext } from "../../context/Auth/AuthContext";
import { useDate } from "../../hooks/useDate";
import api from "../../services/api";

export default function ChatMessages({
  chat,
  messages,
  handleSendMessage,
  handleLoadMore,
  scrollToBottomRef,
  pageInfo,
  loading,
}) {
  const { user } = useContext(AuthContext);
  const { datetimeToClient } = useDate();
  const baseRef = useRef();

  const [contentMessage, setContentMessage] = useState("");

  const scrollToBottom = () => {
    if (baseRef.current) {
      baseRef.current.scrollIntoView({});
    }
  };

  const unreadMessages = (chat) => {
    if (chat !== undefined) {
      const currentUser = chat.users.find((u) => u.userId === user.id);
      return currentUser.unreads > 0;
    }
    return 0;
  };

  useEffect(() => {
    if (unreadMessages(chat) > 0) {
      try {
        api.post(`/chats/${chat.id}/read`, { userId: user.id });
      } catch (err) {}
    }
    scrollToBottomRef.current = scrollToBottom;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = (e) => {
    const { scrollTop } = e.currentTarget;
    if (!pageInfo.hasMore || loading) return;
    if (scrollTop < 600) {
      handleLoadMore();
    }
  };

  const handleSendClick = () => {
    if (contentMessage.trim() !== "") {
      handleSendMessage(contentMessage);
      setContentMessage("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey && contentMessage.trim() !== "") {
      e.preventDefault();
      handleSendClick();
    }
  };

  const renderMessage = (item, key) => {
    const isOwnMessage = item.senderId === user.id;
    
    return (
      <div
        key={key}
        className={`flex mb-4 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
      >
        <div
          className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
            isOwnMessage
              ? 'rounded-br-none'
              : 'rounded-bl-none'
          }`}
          style={{
            backgroundColor: isOwnMessage ? '#00142a' : '#FFFFFF',
            color: isOwnMessage ? '#FFFFFF' : '#1E1E1E',
            border: isOwnMessage ? 'none' : '1px solid #DDDDDD',
            borderRadius: '12px',
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <User className="h-4 w-4" />
            <span 
              className="text-xs font-medium"
              style={{
                color: isOwnMessage ? '#E5E7EB' : '#5E5E5E'
              }}
            >
              {item.sender.name}
            </span>
          </div>
          <p className="text-sm leading-relaxed break-words">
            {item.message}
          </p>
          <p 
            className="text-xs mt-1"
            style={{
              color: isOwnMessage ? '#E5E7EB' : '#9CA3AF'
            }}
          >
            {datetimeToClient(item.createdAt)}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div 
      className="flex flex-col h-full"
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #DDDDDD',
        borderRadius: '8px'
      }}
    >
      {/* Header do Chat */}
      <div 
        className="p-4 border-b"
        style={{ 
          borderColor: '#DDDDDD',
          backgroundColor: '#FAFBFB'
        }}
      >
        <h3 className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
          {chat.title}
        </h3>
      </div>

      {/* Lista de Mensagens */}
      <div 
        className="flex-1 overflow-y-auto p-4"
        onScroll={handleScroll}
        style={{
          backgroundColor: '#B9B9B9',
          scrollbarWidth: 'thin',
          scrollbarColor: '#DDDDDD transparent'
        }}
      >
        {Array.isArray(messages) && messages.length > 0 ? (
          messages.map((item, key) => renderMessage(item, key))
        ) : (
          <div className="flex items-center justify-center h-full text-center">
            <div>
              <User className="h-16 w-16 mx-auto mb-3" style={{ color: '#9CA3AF' }} />
              <p className="text-sm" style={{ color: '#5E5E5E' }}>
                Nenhuma mensagem ainda. Inicie a conversa!
              </p>
            </div>
          </div>
        )}
        <div ref={baseRef}></div>
      </div>

      {/* Área de Input */}
      <div 
        className="p-4 border-t"
        style={{ 
          borderColor: '#DDDDDD',
          backgroundColor: '#FFFFFF'
        }}
      >
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <textarea
              value={contentMessage}
              onChange={(e) => setContentMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Digite sua mensagem..."
              className="w-full resize-none border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-all"
              style={{
                borderColor: '#DDDDDD',
                backgroundColor: '#FFFFFF',
                color: '#1E1E1E',
                minHeight: '40px',
                maxHeight: '120px',
                fontFamily: 'Inter, sans-serif',
                lineHeight: '1.5'
              }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
              rows={1}
            />
          </div>
          <Button
            onClick={handleSendClick}
            disabled={!contentMessage.trim()}
            className="h-10 px-4 transition-all duration-200 hover:scale-105"
            style={{
              backgroundColor: contentMessage.trim() ? '#00142a' : '#E5E7EB',
              color: contentMessage.trim() ? '#FFFFFF' : '#9CA3AF',
              borderRadius: '8px',
              minWidth: '44px'
            }}
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

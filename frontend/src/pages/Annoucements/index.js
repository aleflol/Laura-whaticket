import React, { useState, useEffect, useReducer } from "react";
import { toast } from "react-toastify";
import { Plus, Search, Edit, Trash2, Megaphone, FileText, AlertCircle } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import AnnouncementModal from "../../components/AnnouncementModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { isArray } from "lodash";
import { socketConnection } from "../../services/socket";

const reducer = (state, action) => {
  if (action.type === "LOAD_ANNOUNCEMENTS") {
    const announcements = action.payload;
    const newAnnouncements = [];

    if (isArray(announcements)) {
      announcements.forEach((announcement) => {
        const announcementIndex = state.findIndex(
          (u) => u.id === announcement.id
        );
        if (announcementIndex !== -1) {
          state[announcementIndex] = announcement;
        } else {
          newAnnouncements.push(announcement);
        }
      });
    }

    return [...state, ...newAnnouncements];
  }

  if (action.type === "UPDATE_ANNOUNCEMENTS") {
    const announcement = action.payload;
    const announcementIndex = state.findIndex((u) => u.id === announcement.id);

    if (announcementIndex !== -1) {
      state[announcementIndex] = announcement;
      return [...state];
    } else {
      return [announcement, ...state];
    }
  }

  if (action.type === "DELETE_ANNOUNCEMENT") {
    const announcementId = action.payload;

    const announcementIndex = state.findIndex((u) => u.id === announcementId);
    if (announcementIndex !== -1) {
      state.splice(announcementIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const useStyles = null;

const Announcements = () => {
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [deletingAnnouncement, setDeletingAnnouncement] = useState(null);
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [announcements, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      fetchAnnouncements();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    socket.on(`company-announcement`, (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_ANNOUNCEMENTS", payload: data.record });
      }
      if (data.action === "delete") {
        dispatch({ type: "DELETE_ANNOUNCEMENT", payload: +data.id });
      }
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data } = await api.get("/announcements/", {
        params: { searchParam, pageNumber },
      });
      dispatch({ type: "LOAD_ANNOUNCEMENTS", payload: data.records });
      setHasMore(data.hasMore);
      setLoading(false);
    } catch (err) {
      toastError(err);
    }
  };

  const handleOpenAnnouncementModal = () => {
    setSelectedAnnouncement(null);
    setAnnouncementModalOpen(true);
  };

  const handleCloseAnnouncementModal = () => {
    setSelectedAnnouncement(null);
    setAnnouncementModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditAnnouncement = (announcement) => {
    setSelectedAnnouncement(announcement);
    setAnnouncementModalOpen(true);
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    try {
      await api.delete(`/announcements/${announcementId}`);
      toast.success(i18n.t("announcements.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingAnnouncement(null);
    setSearchParam("");
    setPageNumber(1);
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

  const getPriorityBadge = (priority) => {
    const configs = {
      1: { label: "Alta", color: "#DC2626", bgColor: "#FEF2F2" },
      2: { label: "Média", color: "#D97706", bgColor: "#FFFBEB" },
      3: { label: "Baixa", color: "#059669", bgColor: "#F0FDF4" }
    };
    
    const config = configs[priority] || configs[3];
    return (
      <Badge 
        variant="secondary"
        style={{ 
          backgroundColor: config.bgColor,
          color: config.color,
          border: `1px solid ${config.color}`,
          fontWeight: '500'
        }}
      >
        {config.label}
      </Badge>
    );
  };

  const getStatusBadge = (status) => {
    return (
      <Badge 
        variant={status ? "default" : "secondary"}
        style={{ 
          backgroundColor: status ? "#10B981" : "#6B7280",
          color: "#FFFFFF",
          fontWeight: '500'
        }}
      >
        {status ? "Ativo" : "Inativo"}
      </Badge>
    );
  };

  const renderAnnouncementCard = (announcement) => (
    <Card key={announcement.id} className="mb-4" style={{ border: '1px solid #DDDDDD', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
      <CardContent style={{ padding: '24px' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div 
              className="flex items-center justify-center w-12 h-12 rounded-full flex-shrink-0"
              style={{ backgroundColor: '#E6F2FF' }}
            >
              <Megaphone className="h-6 w-6" style={{ color: '#00142a' }} />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-semibold text-base truncate" style={{ color: '#1E1E1E' }}>
                  {announcement.title}
                </h3>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {getPriorityBadge(announcement.priority)}
                  {getStatusBadge(announcement.status)}
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm" style={{ color: '#5E5E5E' }}>
                <FileText className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{announcement.mediaName || "Sem anexo"}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 flex-shrink-0 ml-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleEditAnnouncement(announcement)}
              className="h-10 w-10 p-0 rounded-lg hover:bg-blue-50 transition-colors"
              style={{ 
                color: '#00142a',
                border: '1px solid #E5E7EB'
              }}
            >
              <Edit className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setConfirmModalOpen(true);
                setDeletingAnnouncement(announcement);
              }}
              className="h-10 w-10 p-0 rounded-lg hover:bg-red-50 transition-colors"
              style={{ 
                color: '#EF4444',
                border: '1px solid #E5E7EB'
              }}
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderEmptyState = () => (
    <Card style={{ border: '1px solid #DDDDDD', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
      <CardContent style={{ padding: '24px' }} className="flex flex-col items-center justify-center py-16 text-center">
        <div 
          className="flex items-center justify-center w-20 h-20 rounded-full mb-6"
          style={{ backgroundColor: '#F3F4F6' }}
        >
          <Megaphone className="h-10 w-10" style={{ color: '#9CA3AF' }} />
        </div>
        <h3 className="text-xl font-semibold mb-3" style={{ color: '#1E1E1E' }}>
          Nenhum anúncio encontrado
        </h3>
        <p className="text-sm mb-8 max-w-md" style={{ color: '#5E5E5E' }}>
          {searchParam 
            ? "Nenhum anúncio corresponde aos critérios de busca."
            : "Comece criando seu primeiro anúncio."
          }
        </p>
        {!searchParam && (
          <Button
            onClick={handleOpenAnnouncementModal}
            className="px-8 py-3 h-12"
            style={{
              backgroundColor: '#00142a',
              color: '#FFFFFF',
              borderRadius: '100px',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            <Plus className="h-5 w-5 mr-2" />
            Criar Primeiro Anúncio
          </Button>
        )}
      </CardContent>
    </Card>
  );

  const renderLoadingSkeleton = () => (
    Array.from({ length: 3 }).map((_, index) => (
      <Card key={index} className="mb-4" style={{ border: '1px solid #DDDDDD', borderRadius: '8px', backgroundColor: '#FFFFFF' }}>
        <CardContent style={{ padding: '24px' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="flex-1">
              <div className="h-5 bg-gray-200 rounded w-1/2 mb-3 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse"></div>
            </div>
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-gray-200 rounded animate-pulse"></div>
              <div className="w-10 h-10 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    ))
  );

  return (
    <MainContainer>
      <ConfirmationModal
        title={
          deletingAnnouncement &&
          `${i18n.t("announcements.confirmationModal.deleteTitle")} ${
            deletingAnnouncement.title
          }?`
        }
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={() => handleDeleteAnnouncement(deletingAnnouncement.id)}
      >
        {i18n.t("announcements.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      
      <AnnouncementModal
        resetPagination={() => {
          setPageNumber(1);
          fetchAnnouncements();
        }}
        open={announcementModalOpen}
        onClose={handleCloseAnnouncementModal}
        aria-labelledby="form-dialog-title"
        announcementId={selectedAnnouncement && selectedAnnouncement.id}
      />
      
      <MainHeader>
        <div className="px-6 py-4 w-full">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold" style={{ color: '#00142a' }}>
                {i18n.t("announcements.title")}
              </h1>
              <p className="text-sm mt-2" style={{ color: '#5E5E5E' }}>
                Gerencie os anúncios do sistema
              </p>
            </div>
            
            <div className="flex items-center space-x-4 flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5" style={{ color: '#5E5E5E' }} />
                <Input
                  placeholder={i18n.t("announcements.searchPlaceholder")}
                  value={searchParam}
                  onChange={handleSearch}
                  className="pl-11 h-11 w-80"
                  style={{ 
                    borderColor: '#DDDDDD',
                    fontSize: '14px',
                    borderRadius: '8px'
                  }}
                />
              </div>
              
              <Button
                onClick={handleOpenAnnouncementModal}
                className="px-6 py-2 h-11 whitespace-nowrap"
                style={{
                  backgroundColor: '#00142a',
                  color: '#FFFFFF',
                  borderRadius: '100px',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                <Plus className="h-5 w-5 mr-2" />
                {i18n.t("announcements.buttons.add")}
              </Button>
            </div>
          </div>
        </div>
      </MainHeader>
      
      <div className="flex-1 overflow-hidden p-6">
        <div 
          className="h-full overflow-y-auto space-y-4"
          onScroll={handleScroll}
          style={{ 
            maxHeight: 'calc(100vh - 240px)',
            scrollbarWidth: 'thin',
            scrollbarColor: '#DDDDDD transparent'
          }}
        >
          {loading && pageNumber === 1 ? (
            renderLoadingSkeleton()
          ) : announcements.length === 0 ? (
            renderEmptyState()
          ) : (
            <>
              {announcements.map(renderAnnouncementCard)}
              {loading && pageNumber > 1 && renderLoadingSkeleton()}
              
              {hasMore && !loading && (
                <div className="flex justify-center pt-6">
                  <Button
                    variant="outline"
                    onClick={loadMore}
                    className="px-8 py-3 h-12"
                    style={{
                      borderColor: '#00142a',
                      color: '#00142a',
                      borderRadius: '100px',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  >
                    Carregar mais
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </MainContainer>
  );
};

export default Announcements;

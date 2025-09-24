import React, {
  useState,
  useEffect,
  useReducer,
  useCallback,
  useContext,
} from "react";
import { toast } from "react-toastify";

// Shadcn/UI Components
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

// Lucide React Icons
import { Search, Edit, Trash2, Plus } from "lucide-react";

// Componentes locais
import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import TagModal from "../../components/TagModal";
import ConfirmationModal from "../../components/ConfirmationModal";

// Context e Services
import { AuthContext } from "../../context/Auth/AuthContext";
import { socketConnection } from "../../services/socket";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";

// Componente Tag personalizado
const TagBadge = ({ name, color }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '6px 16px',
      backgroundColor: color || '#1976d2',
      color: '#FFFFFF',
      textShadow: '1px 1px 1px rgba(0,0,0,0.8)',
      borderRadius: '100px',
      fontSize: '12px',
      fontWeight: '500',
      fontFamily: 'Inter, sans-serif',
      border: 'none',
      whiteSpace: 'nowrap'
    }}
  >
    {name}
  </span>
);

const reducer = (state, action) => {
  if (action.type === "LOAD_TAGS") {
    const tags = action.payload;
    const newTags = [];

    tags.forEach((tag) => {
      const tagIndex = state.findIndex((s) => s.id === tag.id);
      if (tagIndex !== -1) {
        state[tagIndex] = tag;
      } else {
        newTags.push(tag);
      }
    });

    return [...state, ...newTags];
  }

  if (action.type === "UPDATE_TAGS") {
    const tag = action.payload;
    const tagIndex = state.findIndex((s) => s.id === tag.id);

    if (tagIndex !== -1) {
      state[tagIndex] = tag;
      return [...state];
    } else {
      return [tag, ...state];
    }
  }

  if (action.type === "DELETE_TAG") {
    const tagId = action.payload;

    const tagIndex = state.findIndex((s) => s.id === tagId);
    if (tagIndex !== -1) {
      state.splice(tagIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const Tags = () => {
  const { user } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);
  const [deletingTag, setDeletingTag] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [tags, dispatch] = useReducer(reducer, []);
  const [tagModalOpen, setTagModalOpen] = useState(false);

  const fetchTags = useCallback(async () => {
    try {
      const { data } = await api.get("/tags/", {
        params: { searchParam, pageNumber },
      });
      dispatch({ type: "LOAD_TAGS", payload: data.tags });
      setHasMore(data.hasMore);
      setLoading(false);
    } catch (err) {
      toastError(err);
    }
  }, [searchParam, pageNumber]);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      fetchTags();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber, fetchTags]);

  useEffect(() => {
    const socket = socketConnection({ companyId: user.companyId });

    socket.on("user", (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_TAGS", payload: data.tags });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_USER", payload: +data.tagId });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const handleOpenTagModal = () => {
    setSelectedTag(null);
    setTagModalOpen(true);
  };

  const handleCloseTagModal = () => {
    setSelectedTag(null);
    setTagModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditTag = (tag) => {
    setSelectedTag(tag);
    setTagModalOpen(true);
  };

  const handleDeleteTag = async (tagId) => {
    try {
      await api.delete(`/tags/${tagId}`);
      toast.success(i18n.t("tags.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingTag(null);
    setSearchParam("");
    setPageNumber(1);

    dispatch({ type: "RESET" });
    setPageNumber(1);
    await fetchTags();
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

  return (
    <MainContainer>
      <ConfirmationModal
        title={deletingTag && `${i18n.t("tags.confirmationModal.deleteTitle")}`}
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteTag(deletingTag.id)}
      >
        {i18n.t("tags.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <TagModal
        open={tagModalOpen}
        onClose={handleCloseTagModal}
        reload={fetchTags}
        aria-labelledby="form-dialog-title"
        tagId={selectedTag && selectedTag.id}
      />
      <MainHeader>
        <Title>{i18n.t("tags.title")}</Title>
        <MainHeaderButtonsWrapper>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: '#5E5E5E' }} />
            <Input
              placeholder={i18n.t("contacts.searchPlaceholder")}
              type="search"
              value={searchParam}
              onChange={handleSearch}
              className="pl-10"
              style={{
                borderColor: '#DDDDDD',
                borderRadius: '100px',
                height: '40px',
                fontSize: '14px',
                backgroundColor: '#FFFFFF',
                fontFamily: 'Inter, sans-serif'
              }}
            />
          </div>
          <Button
            onClick={handleOpenTagModal}
            className="h-10 px-6"
            style={{
              backgroundColor: '#00142a',
              color: '#FFFFFF',
              borderRadius: '100px',
              fontSize: '14px',
              fontWeight: '500',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            {i18n.t("tags.buttons.add")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <div 
        className="flex-1 overflow-y-auto p-4"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #DDDDDD',
          borderRadius: '12px',
          scrollbarWidth: 'thin',
          scrollbarColor: '#DDDDDD transparent'
        }}
        onScroll={handleScroll}
      >
        {/* Header da Tabela */}
        <div className="grid grid-cols-3 gap-4 p-4 mb-4" style={{ backgroundColor: '#F9F9F9', borderRadius: '12px', border: '1px solid #DDDDDD' }}>
          <div className="text-center font-semibold" style={{ color: '#1E1E1E', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
            {i18n.t("tags.table.name")}
          </div>
          <div className="text-center font-semibold" style={{ color: '#1E1E1E', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
            {i18n.t("tags.table.tickets")}
          </div>
          <div className="text-center font-semibold" style={{ color: '#1E1E1E', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
            {i18n.t("tags.table.actions")}
          </div>
        </div>

        {/* Corpo da Tabela */}
        <div className="space-y-3">
          {tags.map((tag) => (
            <div 
              key={tag.id} 
              className="grid grid-cols-3 gap-4 p-4 hover:bg-gray-50 transition-all duration-200"
              style={{
                border: '1px solid #DDDDDD',
                borderRadius: '12px',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
              }}
            >
              <div className="flex justify-center items-center">
                <TagBadge name={tag.name} color={tag.color} />
              </div>
              <div className="flex justify-center items-center">
                <span style={{ 
                  color: '#1E1E1E', 
                  fontSize: '14px', 
                  fontWeight: '500',
                  fontFamily: 'Inter, sans-serif'
                }}>
                  {tag.ticketsCount}
                </span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 p-0 hover:bg-blue-50 transition-colors duration-200"
                  onClick={() => handleEditTag(tag)}
                  style={{
                    borderRadius: '100px',
                    border: '1px solid transparent'
                  }}
                >
                  <Edit className="h-5 w-5" style={{ color: '#00142a' }} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 p-0 hover:bg-red-50 transition-colors duration-200"
                  onClick={(e) => {
                    setConfirmModalOpen(true);
                    setDeletingTag(tag);
                  }}
                  style={{
                    borderRadius: '100px',
                    border: '1px solid transparent'
                  }}
                >
                  <Trash2 className="h-5 w-5" style={{ color: '#DC2626' }} />
                </Button>
              </div>
            </div>
          ))}
          
          {/* Loading skeleton */}
          {loading && <TableRowSkeleton columns={3} />}
          
          {/* Estado vazio */}
          {!loading && tags.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div 
                className="p-4 mb-4" 
                style={{ 
                  backgroundColor: '#F9F9F9', 
                  borderRadius: '100px' 
                }}
              >
                <Search className="h-8 w-8" style={{ color: '#9CA3AF' }} />
              </div>
              <h3 
                className="text-lg font-medium mb-2" 
                style={{ 
                  color: '#1E1E1E',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Nenhuma tag encontrada
              </h3>
              <p 
                className="text-sm" 
                style={{ 
                  color: '#5E5E5E',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                {searchParam ? 'Tente outro termo de busca' : 'Comece criando sua primeira tag'}
              </p>
            </div>
          )}
        </div>
      </div>
    </MainContainer>
  );
};

export default Tags;

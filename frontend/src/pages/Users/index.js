import React, { useState, useEffect, useReducer } from "react";
import { toast } from "react-toastify";
import { Edit, Trash2, Plus, Search, Users as UsersIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import UserModal from "../../components/UserModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { socketConnection } from "../../services/socket";

const reducer = (state, action) => {
  if (action.type === "LOAD_USERS") {
    const users = action.payload;
    const newUsers = [];

    users.forEach((user) => {
      const userIndex = state.findIndex((u) => u.id === user.id);
      if (userIndex !== -1) {
        state[userIndex] = user;
      } else {
        newUsers.push(user);
      }
    });

    return [...state, ...newUsers];
  }

  if (action.type === "UPDATE_USERS") {
    const user = action.payload;
    const userIndex = state.findIndex((u) => u.id === user.id);

    if (userIndex !== -1) {
      state[userIndex] = user;
      return [...state];
    } else {
      return [user, ...state];
    }
  }

  if (action.type === "DELETE_USER") {
    const userId = action.payload;

    const userIndex = state.findIndex((u) => u.id === userId);
    if (userIndex !== -1) {
      state.splice(userIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const Users = () => {
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [users, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchUsers = async () => {
        try {
          const { data } = await api.get("/users/", {
            params: { searchParam, pageNumber },
          });
          dispatch({ type: "LOAD_USERS", payload: data.users });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchUsers();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    socket.on(`company-${companyId}-user`, (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_USERS", payload: data.user });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_USER", payload: +data.userId });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleOpenUserModal = () => {
    setSelectedUser(null);
    setUserModalOpen(true);
  };

  const handleCloseUserModal = () => {
    setSelectedUser(null);
    setUserModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setUserModalOpen(true);
  };

  const handleDeleteUser = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      toast.success(i18n.t("users.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingUser(null);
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

  return (
    <MainContainer>
      <ConfirmationModal
        title={
          deletingUser &&
          `${i18n.t("users.confirmationModal.deleteTitle")} ${
            deletingUser.name
          }?`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteUser(deletingUser.id)}
      >
        {i18n.t("users.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <UserModal
        open={userModalOpen}
        onClose={handleCloseUserModal}
        aria-labelledby="form-dialog-title"
        userId={selectedUser && selectedUser.id}
      />
      <MainHeader>
        <Title>{i18n.t("users.title")}</Title>
        <MainHeaderButtonsWrapper>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder={i18n.t("contacts.searchPlaceholder")}
              type="search"
              value={searchParam}
              onChange={handleSearch}
              className="pl-12 h-12"
              style={{ borderColor: '#DDDDDD', fontSize: '16px' }}
            />
          </div>
          <Button
            onClick={handleOpenUserModal}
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
            {i18n.t("users.buttons.add")}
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
                <UsersIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold" style={{ color: '#00142a' }}>
                  {i18n.t("users.title")}
                </CardTitle>
                <CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
                  Gerencie os usuários do sistema
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div 
              className="overflow-y-auto"
              style={{ maxHeight: 'calc(100vh - 280px)' }}
              onScroll={handleScroll}
            >
              {/* Header da Tabela */}
              <div className="grid grid-cols-4 gap-4 p-4 border-b" style={{ borderColor: '#DDDDDD', backgroundColor: '#F9F9F9' }}>
                <div className="text-sm font-semibold" style={{ color: '#1E1E1E' }}>
                  {i18n.t("users.table.name")}
                </div>
                <div className="text-sm font-semibold" style={{ color: '#1E1E1E' }}>
                  {i18n.t("users.table.email")}
                </div>
                <div className="text-sm font-semibold" style={{ color: '#1E1E1E' }}>
                  {i18n.t("users.table.profile")}
                </div>
                <div className="text-sm font-semibold text-center" style={{ color: '#1E1E1E' }}>
                  {i18n.t("users.table.actions")}
                </div>
              </div>

              {/* Dados da Tabela */}
              {users.map((user, index) => (
                <div 
                  key={user.id} 
                  className="grid grid-cols-4 gap-4 p-4 border-b hover:bg-gray-50 transition-colors duration-200"
                  style={{ 
                    borderColor: '#DDDDDD',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAFAFA'
                  }}
                >
                  <div className="text-sm" style={{ color: '#1E1E1E' }}>
                    {user.name}
                  </div>
                  <div className="text-sm" style={{ color: '#5E5E5E' }}>
                    {user.email}
                  </div>
                  <div className="text-sm" style={{ color: '#5E5E5E' }}>
                    <span 
                      className="px-2 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: user.profile === 'admin' ? '#E6F2FF' : '#FFF8E6',
                        color: user.profile === 'admin' ? '#00142a' : '#b48032'
                      }}
                    >
                      {user.profile}
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditUser(user)}
                      className="h-10 w-10 p-0 hover:bg-blue-50"
                      style={{ color: '#00142a' }}
                    >
                      <Edit className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        setConfirmModalOpen(true);
                        setDeletingUser(user);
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
                    Carregando usuários...
                  </div>
                </div>
              )}

              {!loading && users.length === 0 && (
                <div className="p-8 text-center">
                  <UsersIcon className="h-16 w-16 mx-auto mb-4" style={{ color: '#9A9A9A' }} />
                  <p className="text-base mb-2" style={{ color: '#1E1E1E', fontWeight: '500' }}>
                    {searchParam ? 'Nenhum usuário encontrado' : 'Nenhum usuário cadastrado'}
                  </p>
                  <p className="text-sm mb-6" style={{ color: '#5E5E5E' }}>
                    {searchParam 
                      ? 'Tente ajustar os termos da sua busca.' 
                      : 'Comece adicionando o primeiro usuário ao sistema.'
                    }
                  </p>
                  {!searchParam && (
                    <Button
                      onClick={handleOpenUserModal}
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
                      Adicionar primeiro usuário
                    </Button>
                  )}
                </div>
              )}

              {hasMore && !loading && (
                <div className="p-4 text-center">
                  <Button
                    variant="outline"
                    onClick={loadMore}
                    className="px-6 py-2"
                    style={{
                      borderColor: '#DDDDDD',
                      color: '#5E5E5E',
                      borderRadius: '100px'
                    }}
                  >
                    Carregar mais usuários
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

export default Users;

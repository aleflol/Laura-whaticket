import React, { useState, useEffect, useReducer } from "react";
import { toast } from "react-toastify";
import { useHistory } from "react-router-dom";

// Shadcn/UI Components
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";

// Lucide React Icons
import { Search, Edit, Trash2, Plus, Users, Download } from "lucide-react";

// Components
import ContactListDialog from "../../components/ContactListDialog";
import ConfirmationModal from "../../components/ConfirmationModal";

// Services and Utils
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import planilhaExemplo from "../../assets/planilha.xlsx";
import { socketConnection } from "../../services/socket";

const reducer = (state, action) => {
  if (action.type === "LOAD_CONTACTLISTS") {
    const contactLists = action.payload;
    const newContactLists = [];

    contactLists.forEach((contactList) => {
      const contactListIndex = state.findIndex((u) => u.id === contactList.id);
      if (contactListIndex !== -1) {
        state[contactListIndex] = contactList;
      } else {
        newContactLists.push(contactList);
      }
    });

    return [...state, ...newContactLists];
  }

  if (action.type === "UPDATE_CONTACTLIST") {
    const contactList = action.payload;
    const contactListIndex = state.findIndex((u) => u.id === contactList.id);

    if (contactListIndex !== -1) {
      state[contactListIndex] = contactList;
      return [...state];
    } else {
      return [contactList, ...state];
    }
  }

  if (action.type === "DELETE_CONTACTLIST") {
    const contactListId = action.payload;

    const contactListIndex = state.findIndex((u) => u.id === contactListId);
    if (contactListIndex !== -1) {
      state.splice(contactListIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const ContactLists = () => {
  const history = useHistory();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedContactList, setSelectedContactList] = useState(null);
  const [deletingContactList, setDeletingContactList] = useState(null);
  const [contactListModalOpen, setContactListModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [contactLists, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchContactLists = async () => {
        try {
          const { data } = await api.get("/contact-lists/", {
            params: { searchParam, pageNumber },
          });
          dispatch({ type: "LOAD_CONTACTLISTS", payload: data.records });
          setHasMore(data.hasMore);
          setLoading(false);
        } catch (err) {
          toastError(err);
        }
      };
      fetchContactLists();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    socket.on(`company-${companyId}-ContactList`, (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_CONTACTLIST", payload: data.record });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_CONTACTLIST", payload: +data.id });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleOpenContactListModal = () => {
    setSelectedContactList(null);
    setContactListModalOpen(true);
  };

  const handleCloseContactListModal = () => {
    setSelectedContactList(null);
    setContactListModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditContactList = (contactList) => {
    setSelectedContactList(contactList);
    setContactListModalOpen(true);
  };

  const handleDeleteContactList = async (contactListId) => {
    try {
      await api.delete(`/contact-lists/${contactListId}`);
      toast.success(i18n.t("contactLists.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingContactList(null);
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

  const goToContacts = (id) => {
    history.push(`/contact-lists/${id}/contacts`);
  };

  return (
    <div className="h-screen flex flex-col bg-[#F9F9F9]">
      <ConfirmationModal
        title={
          deletingContactList &&
          `${i18n.t("contactLists.confirmationModal.deleteTitle")} ${
            deletingContactList.name
          }?`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteContactList(deletingContactList.id)}
      >
        {i18n.t("contactLists.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <ContactListDialog
        open={contactListModalOpen}
        onClose={handleCloseContactListModal}
        aria-labelledby="form-dialog-title"
        contactListId={selectedContactList && selectedContactList.id}
      />
      
      <div className="flex-1 p-4 overflow-y-auto" onScroll={handleScroll}>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-full">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-[#00142a]">{i18n.t("contactLists.title")}</h1>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-[#5E5E5E]" />
                <Input
                  placeholder={i18n.t("contacts.searchPlaceholder")}
                  value={searchParam}
                  onChange={handleSearch}
                  className="pl-10 h-12 border-[#DDDDDD] focus:border-[#00142a] w-64"
                  style={{ borderRadius: "12px" }}
                />
              </div>
              <Button
                className="bg-[#00142a] hover:bg-[#001222] text-white h-10"
                style={{ borderRadius: "100px" }}
                onClick={handleOpenContactListModal}
              >
                <Plus className="h-4 w-4 mr-2" />
                {i18n.t("contactLists.buttons.add")}
              </Button>
            </div>
          </div>

          <div className="border border-[#DDDDDD] rounded-lg overflow-hidden">
            <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 border-b border-[#DDDDDD] font-medium text-[#00142a]">
              <div>{i18n.t("contactLists.table.name")}</div>
              <div className="text-center">{i18n.t("contactLists.table.contacts")}</div>
              <div className="text-center">{i18n.t("contactLists.table.actions")}</div>
            </div>
            
            {loading ? (
              <div className="p-8 text-center text-[#5E5E5E]">
                Carregando listas de contatos...
              </div>
            ) : (
              <div className="divide-y divide-[#DDDDDD]">
                {contactLists.map((contactList) => (
                  <div key={contactList.id} className="grid grid-cols-3 gap-4 p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-2 text-[#5E5E5E]" />
                      <span className="text-[#00142a] font-medium">{contactList.name}</span>
                    </div>
                    
                    <div className="flex justify-center">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        {contactList.contactsCount || 0} contatos
                      </Badge>
                    </div>
                    
                    <div className="flex justify-center space-x-2">
                      <a href={planilhaExemplo} download="planilha.xlsx">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-10 w-10 p-0 border-[#DDDDDD] hover:bg-green-50 hover:border-green-300"
                          title="Baixar Planilha Exemplo"
                        >
                          <Download className="h-4 w-4 text-green-600" />
                        </Button>
                      </a>

                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 w-10 p-0 border-[#DDDDDD] hover:bg-blue-50 hover:border-blue-300"
                        onClick={() => goToContacts(contactList.id)}
                        title="Ver Contatos"
                      >
                        <Users className="h-4 w-4 text-blue-600" />
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 w-10 p-0 border-[#DDDDDD] hover:bg-blue-50 hover:border-blue-300"
                        onClick={() => handleEditContactList(contactList)}
                        title="Editar"
                      >
                        <Edit className="h-4 w-4 text-blue-600" />
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 w-10 p-0 border-[#DDDDDD] hover:bg-red-50 hover:border-red-300"
                        onClick={(e) => {
                          setConfirmModalOpen(true);
                          setDeletingContactList(contactList);
                        }}
                        title="Excluir"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!loading && contactLists.length === 0 && (
              <div className="p-8 text-center text-[#5E5E5E]">
                Nenhuma lista de contatos encontrada
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactLists;

import React, {
  useState,
  useEffect,
  useReducer,
  useContext,
  useRef,
} from "react";

import { toast } from "react-toastify";
import { useParams, useHistory } from "react-router-dom";

// Shadcn/UI Components
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";

// Lucide React Icons
import { Search, Edit, Trash2, Plus, CheckCircle, XCircle, Download } from "lucide-react";

// Components
import ContactListItemModal from "../../components/ContactListItemModal";
import ConfirmationModal from "../../components/ConfirmationModal/";
import { Can } from "../../components/Can";

// Services and Context
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import useContactLists from "../../hooks/useContactLists";
import planilhaExemplo from "../../assets/planilha.xlsx";
import { socketConnection } from "../../services/socket";

const reducer = (state, action) => {
  if (action.type === "LOAD_CONTACTS") {
    const contacts = action.payload;
    const newContacts = [];

    contacts.forEach((contact) => {
      const contactIndex = state.findIndex((c) => c.id === contact.id);
      if (contactIndex !== -1) {
        state[contactIndex] = contact;
      } else {
        newContacts.push(contact);
      }
    });

    return [...state, ...newContacts];
  }

  if (action.type === "UPDATE_CONTACTS") {
    const contact = action.payload;
    const contactIndex = state.findIndex((c) => c.id === contact.id);

    if (contactIndex !== -1) {
      state[contactIndex] = contact;
      return [...state];
    } else {
      return [contact, ...state];
    }
  }

  if (action.type === "DELETE_CONTACT") {
    const contactId = action.payload;

    const contactIndex = state.findIndex((c) => c.id === contactId);
    if (contactIndex !== -1) {
      state.splice(contactIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const ContactListItems = () => {
  const { user } = useContext(AuthContext);
  const { contactListId } = useParams();
  const history = useHistory();

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [searchParam, setSearchParam] = useState("");
  const [contacts, dispatch] = useReducer(reducer, []);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [contactListItemModalOpen, setContactListItemModalOpen] = useState(false);
  const [deletingContact, setDeletingContact] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [contactListLoading, setContactListLoading] = useState(true); // Novo estado

  const { findById: findContactList } = useContactLists();
  const [contactList, setContactList] = useState({});

  const fileUploadRef = useRef();

  useEffect(() => {
    const fetchContactList = async () => {
      try {
        setContactListLoading(true);
        if (contactListId) {
          const data = await findContactList(contactListId);
          setContactList(data || {});
        }
      } catch (error) {
        console.error('Erro ao buscar lista de contatos:', error);
        setContactList({});
        toast.error('Erro ao carregar informações da lista de contatos');
      } finally {
        setContactListLoading(false);
      }
    };
    
    fetchContactList();
  }, [contactListId]); // Removido findContactList das dependências

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    // Só executa se tiver contactListId válido
    if (!contactListId || contactListId === 'undefined' || contactListId === 'null') {
      setLoading(false);
      return;
    }

    setLoading(true);
    
    const delayDebounceFn = setTimeout(() => {
      const fetchContacts = async () => {
        try {
          const { data } = await api.get(
            `/contact-list-items`,
            {
              params: { 
                contactListId,
                searchParam, 
                pageNumber 
              },
            }
          );
          
          dispatch({ type: "LOAD_CONTACTS", payload: data.contacts });
          setHasMore(data.hasMore);
        } catch (err) {
          console.error('Erro ao carregar contatos:', err);
          toastError(err);
          dispatch({ type: "RESET" }); // Limpa a lista em caso de erro
        } finally {
          setLoading(false);
        }
      };
      
      fetchContacts();
    }, 500);
    
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber, contactListId]);

  useEffect(() => {
    const socket = socketConnection({ companyId: user.companyId });

    socket.on("contact", (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_CONTACTS", payload: data.contact });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_CONTACT", payload: +data.contactId });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleOpenContactListItemModal = () => {
    setSelectedContactId(null);
    setContactListItemModalOpen(true);
  };

  const handleCloseContactListItemModal = () => {
    setSelectedContactId(null);
    setContactListItemModalOpen(false);
  };

  const hadleEditContact = (contactId) => {
    setSelectedContactId(contactId);
    setContactListItemModalOpen(true);
  };

  const handleDeleteContact = async (contactId) => {
    try {
      await api.delete(`/contact-list-items/${contactId}`);
      toast.success(i18n.t("contactListItems.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingContact(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const handleImportContacts = async () => {
    try {
      const formData = new FormData();
      formData.append("file", fileUploadRef.current.files[0]);
      await api.request({
        url: `/contact-lists/${contactListId}/contacts-import`,
        method: "POST",
        data: formData,
      });
    } catch (err) {
      toastError(err);
    }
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

  const goToContactLists = () => {
    history.push("/contact-lists");
  };

  return (
    <div className="h-screen flex flex-col bg-[#F9F9F9]">
      <ContactListItemModal
        open={contactListItemModalOpen}
        onClose={handleCloseContactListItemModal}
        aria-labelledby="form-dialog-title"
        contactId={selectedContactId}
      />
      <ConfirmationModal
        title={
          deletingContact
            ? `${i18n.t("contactListItems.confirmationModal.deleteTitle")} ${
                deletingContact.name
              }?`
            : `${i18n.t("contactListItems.confirmationModal.importTitlte")}`
        }
        open={confirmOpen}
        onClose={setConfirmOpen}
        onConfirm={() =>
          deletingContact
            ? handleDeleteContact(deletingContact.id)
            : handleImportContacts()
        }
      >
        {deletingContact ? (
          `${i18n.t("contactListItems.confirmationModal.deleteMessage")}`
        ) : (
          <>
            {i18n.t("contactListItems.confirmationModal.importMessage")}
            <br />
            <a href={planilhaExemplo} download="planilha.xlsx">
              Baixar planilha exemplo.
            </a>
          </>
        )}
      </ConfirmationModal>
      
      <div className="flex-1 p-4 overflow-y-auto" onScroll={handleScroll}>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-full">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                className="border-[#DDDDDD] text-[#00142a] hover:bg-[#00142a] hover:text-white h-10"
                style={{ borderRadius: "100px" }}
                onClick={goToContactLists}
              >
                ← Voltar
              </Button>
              <h1 className="text-2xl font-semibold text-[#00142a]">
                {contactListLoading ? "Carregando..." : 
                 contactList?.name ? `${contactList.name} - ` : ""}{i18n.t("contactListItems.title")}
              </h1>
            </div>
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
                variant="outline"
                className="border-[#DDDDDD] text-[#00142a] hover:bg-[#00142a] hover:text-white h-10"
                style={{ borderRadius: "100px" }}
                onClick={() => fileUploadRef.current.click()}
              >
                <Download className="h-4 w-4 mr-2" />
                {i18n.t("contactListItems.buttons.import")}
              </Button>
              <Button
                className="bg-[#00142a] hover:bg-[#001222] text-white h-10"
                style={{ borderRadius: "100px" }}
                onClick={handleOpenContactListItemModal}
              >
                <Plus className="h-4 w-4 mr-2" />
                {i18n.t("contactListItems.buttons.add")}
              </Button>
            </div>
          </div>

          <input
            style={{ display: "none" }}
            id="upload"
            name="file"
            type="file"
            accept=".xls,.xlsx"
            onChange={() => {
              setConfirmOpen(true);
            }}
            ref={fileUploadRef}
          />

          <div className="border border-[#DDDDDD] rounded-lg overflow-hidden">
            <div className="grid grid-cols-5 gap-4 p-4 bg-gray-50 border-b border-[#DDDDDD] font-medium text-[#00142a]">
              <div className="text-center">Status</div>
              <div>{i18n.t("contactListItems.table.name")}</div>
              <div className="text-center">{i18n.t("contactListItems.table.number")}</div>
              <div className="text-center">{i18n.t("contactListItems.table.email")}</div>
              <div className="text-center">{i18n.t("contactListItems.table.actions")}</div>
            </div>
            
            {loading ? (
              <div className="p-8 text-center text-[#5E5E5E]">
                Carregando contatos...
              </div>
            ) : (
              <div className="divide-y divide-[#DDDDDD]">
                {contacts.map((contact) => (
                  <div key={contact.id} className="grid grid-cols-5 gap-4 p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-center items-center">
                      {contact.isWhatsappValid ? (
                        <CheckCircle className="h-5 w-5 text-green-600" title="WhatsApp Válido" />
                      ) : (
                        <XCircle className="h-5 w-5 text-gray-400" title="WhatsApp Inválido" />
                      )}
                    </div>
                    
                    <div className="flex items-center">
                      <span className="text-[#00142a] font-medium">{contact.name}</span>
                    </div>
                    
                    <div className="flex justify-center items-center">
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {contact.number}
                      </Badge>
                    </div>
                    
                    <div className="flex justify-center items-center">
                      <span className="text-[#5E5E5E]">{contact.email || "-"}</span>
                    </div>
                    
                    <div className="flex justify-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 w-10 p-0 border-[#DDDDDD] hover:bg-blue-50 hover:border-blue-300"
                        onClick={() => hadleEditContact(contact.id)}
                        title="Editar"
                      >
                        <Edit className="h-4 w-4 text-blue-600" />
                      </Button>

                      <Can
                        role={user.profile}
                        perform="contacts-page:deleteContact"
                        yes={() => (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-10 w-10 p-0 border-[#DDDDDD] hover:bg-red-50 hover:border-red-300"
                            onClick={() => {
                              setConfirmOpen(true);
                              setDeletingContact(contact);
                            }}
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!loading && contacts.length === 0 && (
              <div className="p-8 text-center text-[#5E5E5E]">
                Nenhum contato encontrado
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactListItems;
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
import { Badge } from "../../components/ui/badge";

// Lucide React Icons
import { Search, Edit, Trash2, Plus, Calendar, Clock, User, MessageSquare } from "lucide-react";

// Componentes locais
import ScheduleModal from "../../components/ScheduleModal";
import ConfirmationModal from "../../components/ConfirmationModal";

// Context e Services
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import moment from "moment";
import { capitalize } from "lodash";
import { socketConnection } from "../../services/socket";
import { AuthContext } from "../../context/Auth/AuthContext";

const reducer = (state, action) => {
  if (action.type === "LOAD_SCHEDULES") {
    const schedules = action.payload;
    const newSchedules = [];

    schedules.forEach((schedule) => {
      const scheduleIndex = state.findIndex((s) => s.id === schedule.id);
      if (scheduleIndex !== -1) {
        state[scheduleIndex] = schedule;
      } else {
        newSchedules.push(schedule);
      }
    });

    return [...state, ...newSchedules];
  }

  if (action.type === "UPDATE_SCHEDULES") {
    const schedule = action.payload;
    const scheduleIndex = state.findIndex((s) => s.id === schedule.id);

    if (scheduleIndex !== -1) {
      state[scheduleIndex] = schedule;
      return [...state];
    } else {
      return [schedule, ...state];
    }
  }

  if (action.type === "DELETE_SCHEDULE") {
    const scheduleId = action.payload;

    const scheduleIndex = state.findIndex((s) => s.id === scheduleId);
    if (scheduleIndex !== -1) {
      state.splice(scheduleIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

// Helper function
const getUrlParam = (param) => {
  return new URLSearchParams(window.location.search).get(param);
};

const Schedules = () => {
  const { user } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [deletingSchedule, setDeletingSchedule] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [schedules, dispatch] = useReducer(reducer, []);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [contactId, setContactId] = useState(+getUrlParam("contactId"));

  const fetchSchedules = useCallback(async () => {
    try {
      const { data } = await api.get("/schedules/", {
        params: { searchParam, pageNumber },
      });
      dispatch({ type: "LOAD_SCHEDULES", payload: data.schedules });
      setHasMore(data.hasMore);
      setLoading(false);
    } catch (err) {
      toastError(err);
    }
  }, [searchParam, pageNumber]);

  const handleOpenScheduleModalFromContactId = useCallback(() => {
    if (contactId) {
      handleOpenScheduleModal();
    }
  }, [contactId]);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      fetchSchedules();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [
    searchParam,
    pageNumber,
    contactId,
    fetchSchedules,
    handleOpenScheduleModalFromContactId,
  ]);

  useEffect(() => {
    handleOpenScheduleModalFromContactId();
    const socket = socketConnection({ companyId: user.companyId });

    socket.on("user", (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_SCHEDULES", payload: data.schedules });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_USER", payload: +data.scheduleId });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [handleOpenScheduleModalFromContactId, user]);

  const cleanContact = () => {
    setContactId("");
  };

  const handleOpenScheduleModal = () => {
    setSelectedSchedule(null);
    setScheduleModalOpen(true);
  };

  const handleCloseScheduleModal = () => {
    setSelectedSchedule(null);
    setScheduleModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditSchedule = (schedule) => {
    setSelectedSchedule(schedule);
    setScheduleModalOpen(true);
  };

  const handleDeleteSchedule = async (scheduleId) => {
    try {
      await api.delete(`/schedules/${scheduleId}`);
      toast.success(i18n.t("schedules.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingSchedule(null);
    setSearchParam("");
    setPageNumber(1);

    dispatch({ type: "RESET" });
    setPageNumber(1);
    await fetchSchedules();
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

  const truncate = (str, len) => {
    if (str.length > len) {
      return str.substring(0, len) + "...";
    }
    return str;
  };

  return (
    <div className="h-screen flex flex-col bg-[#F9F9F9]">
      <ConfirmationModal
        title={
          deletingSchedule &&
          `${i18n.t("schedules.confirmationModal.deleteTitle")}`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteSchedule(deletingSchedule.id)}
      >
        {i18n.t("schedules.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <ScheduleModal
        open={scheduleModalOpen}
        onClose={handleCloseScheduleModal}
        reload={fetchSchedules}
        aria-labelledby="form-dialog-title"
        scheduleId={selectedSchedule && selectedSchedule.id}
        contactId={contactId}
        cleanContact={cleanContact}
      />
      
      <div className="flex-1 p-4 overflow-y-auto" onScroll={handleScroll}>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-full">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-[#00142a]">{i18n.t("schedules.title")}</h1>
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
                onClick={handleOpenScheduleModal}
              >
                <Plus className="h-4 w-4 mr-2" />
                {i18n.t("schedules.buttons.add")}
              </Button>
            </div>
          </div>

          <div className="border border-[#DDDDDD] rounded-lg overflow-hidden">
            <div className="grid grid-cols-5 gap-4 p-4 bg-gray-50 border-b border-[#DDDDDD] font-medium text-[#00142a]">
              <div>{i18n.t("schedules.table.contact")}</div>
              <div>{i18n.t("schedules.table.body")}</div>
              <div>{i18n.t("schedules.table.sendAt")}</div>
              <div>{i18n.t("schedules.table.status")}</div>
              <div className="text-center">{i18n.t("schedules.table.actions")}</div>
            </div>
            
            {loading ? (
              <div className="p-8 text-center text-[#5E5E5E]">
                Carregando agendamentos...
              </div>
            ) : (
              <div className="divide-y divide-[#DDDDDD]">
                {schedules.map((schedule) => (
                  <div key={schedule.id} className="grid grid-cols-5 gap-4 p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-2 text-[#5E5E5E]" />
                      <span className="text-[#00142a] font-medium">{schedule.contact.name}</span>
                    </div>
                    
                    <div className="flex items-center" title={schedule.body}>
                      <MessageSquare className="h-4 w-4 mr-2 text-[#5E5E5E]" />
                      <span className="text-[#00142a] truncate">{truncate(schedule.body, 25)}</span>
                    </div>
                    
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-[#5E5E5E]" />
                      <div>
                        <div className="text-[#00142a] font-medium">
                          {moment(schedule.sendAt).format("DD/MM/YYYY")}
                        </div>
                        <div className="text-[#5E5E5E] text-sm flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {moment(schedule.sendAt).format("HH:mm:ss")}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <Badge 
                        variant={schedule.status === 'ENVIADO' ? 'default' : 'secondary'}
                        className={schedule.status === 'ENVIADO' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                      >
                        {capitalize(schedule.status)}
                      </Badge>
                    </div>
                    
                    <div className="flex justify-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 w-10 p-0 border-[#DDDDDD] hover:bg-blue-50 hover:border-blue-300"
                        onClick={() => handleEditSchedule(schedule)}
                      >
                        <Edit className="h-5 w-5 text-blue-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 w-10 p-0 border-[#DDDDDD] hover:bg-red-50 hover:border-red-300"
                        onClick={(e) => {
                          setConfirmModalOpen(true);
                          setDeletingSchedule(schedule);
                        }}
                      >
                        <Trash2 className="h-5 w-5 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!loading && schedules.length === 0 && (
              <div className="p-8 text-center text-[#5E5E5E]">
                Nenhum agendamento encontrado
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Schedules;

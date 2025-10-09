import React, { useState, useEffect, useReducer, useContext } from "react";

// Shadcn/UI Components
import { Card } from "../ui/card";

import TicketListItem from "../TicketListItem";
import TicketsListSkeleton from "../TicketsListSkeleton";

import useTickets from "../../hooks/useTickets";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { socketConnection } from "../../services/socket";

const reducer = (state, action) => {
  if (action.type === "LOAD_TICKETS") {
    const newTickets = action.payload;
    const updatedState = [...state];

    newTickets.forEach((ticket) => {
      const ticketIndex = updatedState.findIndex((t) => t.id === ticket.id);
      if (ticketIndex !== -1) {
        // Atualiza ticket existente
        updatedState[ticketIndex] = ticket;
        if (ticket.unreadMessages > 0) {
          // Move para o topo apenas se tiver mensagens não lidas
          updatedState.unshift(updatedState.splice(ticketIndex, 1)[0]);
        }
      } else {
        // Adiciona novo ticket no final (para scroll infinito)
        updatedState.push(ticket);
      }
    });

    return updatedState; // Retorna estado acumulado, não apenas novos
  }

  if (action.type === "RESET_UNREAD") {
    const ticketId = action.payload;

    const ticketIndex = state.findIndex((t) => t.id === ticketId);
    if (ticketIndex !== -1) {
      state[ticketIndex].unreadMessages = 0;
    }

    return [...state];
  }

  if (action.type === "UPDATE_TICKET") {
    const ticket = action.payload;

    const ticketIndex = state.findIndex((t) => t.id === ticket.id);
    if (ticketIndex !== -1) {
      state[ticketIndex] = ticket;
    } else {
      state.unshift(ticket);
    }

    return [...state];
  }

  if (action.type === "UPDATE_TICKET_UNREAD_MESSAGES") {
    const ticket = action.payload;

    const ticketIndex = state.findIndex((t) => t.id === ticket.id);
    if (ticketIndex !== -1) {
      state[ticketIndex] = ticket;
      state.unshift(state.splice(ticketIndex, 1)[0]);
    } else {
      state.unshift(ticket);
    }

    return [...state];
  }

  if (action.type === "UPDATE_TICKET_CONTACT") {
    const contact = action.payload;
    const ticketIndex = state.findIndex((t) => t.contactId === contact.id);
    if (ticketIndex !== -1) {
      state[ticketIndex].contact = contact;
    }
    return [...state];
  }

  if (action.type === "DELETE_TICKET") {
    const ticketId = action.payload;
    const ticketIndex = state.findIndex((t) => t.id === ticketId);
    if (ticketIndex !== -1) {
      state.splice(ticketIndex, 1);
    }

    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }
};

const TicketsList = ({
  status,
  searchParam,
  tags,
  showAll,
  selectedQueueIds,
}) => {
  const [pageNumber, setPageNumber] = useState(1);
  const [ticketsList, dispatch] = useReducer(reducer, []);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [status, searchParam, dispatch, showAll, selectedQueueIds]);

  const { tickets, hasMore, loading } = useTickets({
    pageNumber,
    searchParam,
    tags: JSON.stringify(tags),
    status,
    showAll,
    queueIds: JSON.stringify(selectedQueueIds),
  });

  useEffect(() => {
    if (!status && !searchParam) return;
    dispatch({
      type: "LOAD_TICKETS",
      payload: tickets,
    });
  }, [tickets, status, searchParam]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    const shouldUpdateTicket = (ticket) =>
      (!ticket.userId || ticket.userId === user?.id || showAll) &&
      (!ticket.queueId || selectedQueueIds.indexOf(ticket.queueId) > -1);

    const notBelongsToUserQueues = (ticket) =>
      ticket.queueId && selectedQueueIds.indexOf(ticket.queueId) === -1;

    socket.on("connect", () => {
      if (status) {
        socket.emit("joinTickets", status);
      } else {
        socket.emit("joinNotification");
      }
    });

    socket.on(`company-${companyId}-ticket`, (data) => {
      if (data.action === "updateUnread") {
        dispatch({
          type: "RESET_UNREAD",
          payload: data.ticketId,
        });
      }

      if (data.action === "update" && shouldUpdateTicket(data.ticket)) {
        dispatch({
          type: "UPDATE_TICKET",
          payload: data.ticket,
        });
      }

      if (data.action === "update" && notBelongsToUserQueues(data.ticket)) {
        dispatch({ type: "DELETE_TICKET", payload: data.ticket.id });
      }

      if (data.action === "delete") {
        dispatch({ type: "DELETE_TICKET", payload: data.ticketId });
      }
    });

    socket.on(`company-${companyId}-appMessage`, (data) => {
      if (data.action === "create" && shouldUpdateTicket(data.ticket)) {
        dispatch({
          type: "UPDATE_TICKET_UNREAD_MESSAGES",
          payload: data.ticket,
        });
      }
    });

    socket.on(`company-${companyId}-contact`, (data) => {
      if (data.action === "update") {
        dispatch({
          type: "UPDATE_TICKET_CONTACT",
          payload: data.contact,
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [status, showAll, user, selectedQueueIds]);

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
    <div style={{ height: '500px', overflow: 'hidden' }}>
      <div 
        className="h-full overflow-y-auto bg-white border-t-2 border-[#DDDDDD]"
        style={{ 
          scrollbarWidth: 'thin',
          scrollbarColor: '#DDDDDD #F9F9F9'
        }}
        onScroll={handleScroll}
      >
        <div style={{ paddingTop: 0 }}>
          {status === "open" && (
            <div className="sticky top-0 z-10 bg-white border-b border-[#DDDDDD] p-4 flex items-center justify-between">
              <div className="text-[#00142a] font-medium text-sm">
                {i18n.t("ticketsList.assignedHeader")}
                <span className="ml-2 text-[#5E5E5E] font-normal text-sm">
                  {ticketsList.length}
                </span>
              </div>
            </div>
          )}
          {status === "pending" && (
            <div className="sticky top-0 z-10 bg-white border-b border-[#DDDDDD] p-4 flex items-center justify-between">
              <div className="text-[#00142a] font-medium text-sm">
                {i18n.t("ticketsList.pendingHeader")}
                <span className="ml-2 text-[#5E5E5E] font-normal text-sm">
                  {ticketsList.length}
                </span>
              </div>
            </div>
          )}
          {ticketsList.length === 0 && !loading ? (
            <div className="flex flex-col items-center justify-center h-24 mx-10 my-10">
              <h3 className="text-center text-[#00142a] text-base font-semibold mb-2">
                {i18n.t("ticketsList.noTicketsTitle")}
              </h3>
              <p className="text-center text-[#5E5E5E] text-sm leading-relaxed">
                {i18n.t("ticketsList.noTicketsMessage")}
              </p>
            </div>
          ) : (
            <div>
              {ticketsList.map((ticket) => (
                <TicketListItem ticket={ticket} key={ticket.id} />
              ))}
            </div>
          )}
          {loading && <TicketsListSkeleton />}
        </div>
      </div>
    </div>
  );
};

export default TicketsList;

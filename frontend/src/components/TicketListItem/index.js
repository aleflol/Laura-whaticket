import React, { useState, useEffect, useRef, useContext } from "react";

import { useHistory, useParams } from "react-router-dom";
import { parseISO, format, isSameDay } from "date-fns";
import clsx from "clsx";

// Shadcn/UI Components
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Avatar } from "../ui/avatar";

// Lucide React Icons
import { Loader2, Eye } from "lucide-react";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import MarkdownWrapper from "../MarkdownWrapper";
import { AuthContext } from "../../context/Auth/AuthContext";
import TicketMessagesDialog from "../TicketMessagesDialog";
import toastError from "../../errors/toastError";

const TicketListItem = ({ ticket }) => {
  const history = useHistory();
  const [loading, setLoading] = useState(false);
  const [openTicketMessageDialog, setOpenTicketMessageDialog] = useState(false);
  const { ticketId } = useParams();
  const isMounted = useRef(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleAcepptTicket = async (ticket) => {
    setLoading(true);
    try {
      await api.put(`/tickets/${ticket.id}`, {
        status: "open",
        userId: user?.id,
      });
    } catch (err) {
      setLoading(false);
      toastError(err);
    }
    if (isMounted.current) {
      setLoading(false);
    }
    history.push(`/tickets/${ticket.uuid}`);
  };

  const handleSelectTicket = (ticket) => {
    history.push(`/tickets/${ticket.uuid}`);
  };

  const isSelected = ticketId && +ticketId === ticket.id;
  const isPending = ticket.status === "pending";

  return (
    <div key={ticket.id}>
      <div
        onClick={(e) => {
          if (isPending) return;
          handleSelectTicket(ticket);
        }}
        className={clsx(
          "relative flex items-center p-4 border-b border-[#DDDDDD] transition-colors duration-200",
          {
            "cursor-pointer hover:bg-[#F9F9F9]": !isPending,
            "cursor-default": isPending,
            "bg-[#F0F8FF] border-[#00142a]": isSelected,
          }
        )}
      >
        {/* Queue Color Indicator */}
        <div
          className="absolute left-0 top-0 w-1 h-full rounded-r-sm"
          style={{ backgroundColor: ticket.queue?.color || "#7C7C7C" }}
          title={ticket.queue?.name || "Sem fila"}
        />

        {/* Avatar */}
        <div className="ml-2 mr-4">
          <Avatar 
            src={ticket?.contact?.profilePicUrl}
            fallback={ticket.contact.name?.charAt(0)}
            className="h-10 w-10"
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header: Contact Name + Status + Time */}
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <h4 className="text-[#00142a] font-medium text-sm truncate">
                {ticket.contact.name}
              </h4>
              {ticket.status === "closed" && (
                <Badge 
                  variant="secondary" 
                  className="text-xs bg-[#5E5E5E] text-white"
                >
                  closed
                </Badge>
              )}
            </div>
            {ticket.lastMessage && (
              <span className="text-[#5E5E5E] text-xs whitespace-nowrap ml-2">
                {isSameDay(parseISO(ticket.updatedAt), new Date()) ? (
                  format(parseISO(ticket.updatedAt), "HH:mm")
                ) : (
                  format(parseISO(ticket.updatedAt), "dd/MM/yyyy")
                )}
              </span>
            )}
          </div>

          {/* Footer: Last Message + Unread Count */}
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-[#5E5E5E] text-sm truncate">
                {ticket.lastMessage ? (
                  <MarkdownWrapper>{ticket.lastMessage}</MarkdownWrapper>
                ) : (
                  <span>&nbsp;</span>
                )}
              </p>
            </div>
            {ticket.unreadMessages > 0 && (
              <Badge 
                className="bg-green-500 text-white text-xs font-medium px-2 py-1 rounded-full"
              >
                {ticket.unreadMessages}
              </Badge>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="ml-4 flex items-center gap-2">
          {/* Espiar Conversa Button - Only for Admins and NOT for open tickets */}
          {user?.profile === "admin" && ticket.status !== "open" && (
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                setOpenTicketMessageDialog(true);
              }}
              className="p-2 h-10 w-10 hover:bg-gray-100"
              title="Espiar Conversa"
            >
              <Eye className="h-5 w-5 text-gray-600" />
            </Button>
          )}

          {/* Accept Button for Pending Tickets */}
          {isPending && (
            <Button
              size="sm"
              disabled={loading}
              onClick={(e) => {
                e.stopPropagation();
                handleAcepptTicket(ticket);
              }}
              className="bg-[#00142a] hover:bg-[#001020] text-white rounded-[100px]"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                i18n.t("ticketsList.buttons.accept")
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Ticket Messages Dialog */}
      <TicketMessagesDialog
        open={openTicketMessageDialog}
        handleClose={() => setOpenTicketMessageDialog(false)}
        ticketId={ticket.id}
      />
    </div>
  );
};

export default TicketListItem;

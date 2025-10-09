import React, { useState, useEffect, useContext } from "react";
import { useParams, useHistory } from "react-router-dom";

import { toast } from "react-toastify";
import { cn } from "../../lib/utils";

import { Card } from "../ui/card";

import ContactDrawer from "../ContactDrawer";
import MessageInput from "../MessageInputCustom/";
import TicketHeader from "../TicketHeader";
import TicketInfo from "../TicketInfo";
import TicketActionButtons from "../TicketActionButtonsCustom";
import MessagesList from "../MessagesList";
import api from "../../services/api";
import { ReplyMessageProvider } from "../../context/ReplyingMessage/ReplyingMessageContext";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { TagsContainer } from "../TagsContainer";
import { socketConnection } from "../../services/socket";
import { useDrawer } from "../../context/DrawerContext";

const drawerWidth = 400;

const Ticket = () => {
  const { ticketId } = useParams();
  const history = useHistory();
  const { setIsDrawerOpen } = useDrawer();

  // const { user } = useContext(AuthContext);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState({});
  const [ticket, setTicket] = useState({});
  const [tags, setTags] = useState(null);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchTicket = async () => {
        try {

          const ticketIdNew = ticketId ? ticketId : ticket.id;

          if(!ticketIdNew) return;

          const { data } = await api.get("/tickets/u/" + ticketIdNew);

    

          setContact(data.contact);
          setTicket(data);
          setLoading(false);
        } catch (err) {
          setLoading(false);
          toastError(err);
        }
      };
      fetchTicket();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [ticketId, history]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    socket.on("connect", () => socket.emit("joinChatBox", `${ticket.id}`));

    socket.on(`company-${companyId}-ticket`, (data) => {
      if (data.action === "update") {
        setTicket(data.ticket);
      }

      if (data.action === "delete") {
        toast.success("Ticket deleted sucessfully.");
        history.push("/tickets");
      }
    });

    socket.on(`company-${companyId}-contact`, (data) => {
      if (data.action === "update") {
        setContact((prevState) => {
          if (prevState.id === data.contact?.id) {
            return { ...prevState, ...data.contact };
          }
          return prevState;
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [ticketId, ticket, history]);

  const handleDrawerOpen = () => {
    setDrawerOpen(true);
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    setIsDrawerOpen(false);
  };

  const renderTicketInfo = () => {
    if (ticket.user !== undefined) {
      return (
        <TicketInfo
          contact={contact}
          ticket={ticket}
          onClick={handleDrawerOpen}
        />
      );
    }
  };

  const renderMessagesList = () => {
    return (
      <>
        <MessagesList
          ticket={ticket}
          ticketId={ticket.id}
          isGroup={ticket.isGroup}
        ></MessagesList>
        <MessageInput ticketId={ticket.id} ticketStatus={ticket.status} />
      </>
    );
  };
  const handleTicketUpdateTags = (tagsValue) => {
    setTags(tagsValue)
  }
  return (
    <div className="flex h-full relative overflow-hidden" id="drawer-container">
      <Card 
        className={cn(
          "flex-1 h-full flex flex-col overflow-hidden border-l-0 rounded-l-none transition-all duration-300 ease-in-out",
          drawerOpen ? "mr-0 rounded-r-none" : `-mr-[${drawerWidth}px]`
        )}
        style={{ 
          backgroundColor: '#F9F9F9', 
          borderColor: '#DDDDDD',
          marginRight: drawerOpen ? 0 : -drawerWidth 
        }}
      >
        <TicketHeader loading={loading}>
          {renderTicketInfo()}
          <TicketActionButtons ticket={ticket} onTicketUpdate={handleTicketUpdateTags}/>
        </TicketHeader>
        <Card className="border-x-0 rounded-none" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
          <TagsContainer ticket={ticket} dataTags={tags} />
        </Card>
        <ReplyMessageProvider>{renderMessagesList()}</ReplyMessageProvider>
      </Card>
      <ContactDrawer
        open={drawerOpen}
        handleDrawerClose={handleDrawerClose}
        contact={contact}
        loading={loading}
        ticket={ticket}
      />
    </div>
  );
};

export default Ticket;

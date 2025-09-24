import React, { useContext, useEffect, useRef, useState } from "react";
import { useHistory } from "react-router-dom";

import { Search, Headphones, Clock } from "lucide-react";
import { Input } from "../ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../ui/tabs";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

import FormControlLabel from "@material-ui/core/FormControlLabel";
import Switch from "@material-ui/core/Switch";

import NewTicketModal from "../NewTicketModal";
import TicketsList from "../TicketsListCustom";

import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Can } from "../Can";
import TicketsQueueSelect from "../TicketsQueueSelect";
import { TagsFilter } from "../TagsFilter";
import { UsersFilter } from "../UsersFilter";

const TicketsManagerTabs = () => {
  const history = useHistory();

  const [searchParam, setSearchParam] = useState("");
  const [tab, setTab] = useState("open");
  const [tabOpen, setTabOpen] = useState("open");
  const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);
  const [showAllTickets, setShowAllTickets] = useState(false);
  const searchInputRef = useRef();
  const { user } = useContext(AuthContext);
  const { profile } = user;

  const [openCount, setOpenCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  const userQueueIds = user.queues.map((q) => q.id);
  const [selectedQueueIds, setSelectedQueueIds] = useState(userQueueIds || []);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    if (user.profile.toUpperCase() === "ADMIN") {
      setShowAllTickets(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === "search") {
      searchInputRef.current.focus();
    }
  }, [tab]);

  let searchTimeout;

  const handleSearch = (e) => {
    const searchedTerm = e.target.value.toLowerCase();

    clearTimeout(searchTimeout);

    if (searchedTerm === "") {
      setSearchParam(searchedTerm);
      setTab("open");
      return;
    }

    searchTimeout = setTimeout(() => {
      setSearchParam(searchedTerm);
    }, 500);
  };

  const applyPanelStyle = (status) => {
    if (tabOpen !== status) {
      return { width: 0, height: 0 };
    }
  };

  const handleCloseOrOpenTicket = (ticket) => {
    setNewTicketModalOpen(false);
    if (ticket !== undefined && ticket.uuid !== undefined) {
      history.push(`/tickets/${ticket.uuid}`);
    }
  };

  const handleSelectedTags = (selecteds) => {
    const tags = selecteds.map((t) => t.id);
    setSelectedTags(tags);
  };

  const handleSelectedUsers = (selecteds) => {
    const users = selecteds.map((t) => t.id);
    setSelectedUsers(users);
  };

  return (
    <Card className="relative flex h-full flex-col overflow-hidden border-r-0 rounded-r-none" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
      <NewTicketModal
        modalOpen={newTicketModalOpen}
        onClose={(ticket) => {
          handleCloseOrOpenTicket(ticket);
        }}
      />
      
      <div className="flex-none" style={{ backgroundColor: '#F9F9F9' }}>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-3 bg-white" style={{ borderColor: '#DDDDDD' }}>
            <TabsTrigger 
              value="open" 
              className="flex items-center gap-2 min-w-[120px] data-[state=active]:bg-[#00142a] data-[state=active]:text-white hover:bg-gray-100"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="m19 12-7-6v5H5v2h7v5l7-6z"/>
              </svg>
              {i18n.t("tickets.tabs.open.title")}
            </TabsTrigger>
            <TabsTrigger 
              value="closed" 
              className="flex items-center gap-2 min-w-[120px] data-[state=active]:bg-[#00142a] data-[state=active]:text-white hover:bg-gray-100"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
              {i18n.t("tickets.tabs.closed.title")}
            </TabsTrigger>
            <TabsTrigger 
              value="search" 
              className="flex items-center gap-2 min-w-[120px] data-[state=active]:bg-[#00142a] data-[state=active]:text-white hover:bg-gray-100"
            >
              <Search size={16} />
              {i18n.t("tickets.tabs.search.title")}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex justify-between items-center p-3" style={{ backgroundColor: '#F9F9F9', borderBottom: '1px solid #DDDDDD' }}>
        {tab === "search" ? (
          <div className="flex-1 bg-white flex items-center rounded-full p-1 mr-3" style={{ borderColor: '#DDDDDD', border: '1px solid' }}>
            <Search className="ml-3 mr-2 text-gray-500" size={16} />
            <Input
              ref={searchInputRef}
              placeholder={i18n.t("tickets.search.placeholder")}
              type="search"
              onChange={handleSearch}
              className="flex-1 border-none bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={() => setNewTicketModalOpen(true)}
              className="rounded-[100px] border-[#00142a] text-[#00142a] hover:bg-[#00142a] hover:text-white transition-colors"
              style={{ backgroundColor: "#38a0d6", color: "#ffffff", borderColor: "#38a0d6", borderRadius: "100px" }}
            >
              {i18n.t("ticketsManager.buttons.newTicket")}
            </Button>
            <Can
              role={user.profile}
              perform="tickets-manager:showall"
              yes={() => (
                <FormControlLabel
                  label={i18n.t("tickets.buttons.showAll")}
                  labelPlacement="start"
                  control={
                    <Switch
                      size="small"
                      checked={showAllTickets}
                      onChange={() =>
                        setShowAllTickets((prevState) => !prevState)
                      }
                      name="showAllTickets"
                      color="primary"
                    />
                  }
                />
              )}
            />
          </>
        )}
        <TicketsQueueSelect
          style={{ marginLeft: 6 }}
          selectedQueueIds={selectedQueueIds}
          userQueues={user?.queues}
          onChange={(values) => setSelectedQueueIds(values)}
        />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsContent value="open" className="flex-1 overflow-hidden">
          <div className="h-full flex flex-col">
            <Tabs value={tabOpen} onValueChange={setTabOpen}>
              <TabsList className="grid w-full grid-cols-2 bg-white mb-2" style={{ borderColor: '#DDDDDD' }}>
                <TabsTrigger 
                  value="open" 
                  className="flex items-center gap-2 data-[state=active]:bg-[#00142a] data-[state=active]:text-white hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    <Headphones size={16} />
                    <span>{i18n.t("ticketsList.assignedHeader")}</span>
                    {openCount > 0 && (
                      <Badge 
                        variant="default" 
                        className="ml-1 bg-[#00142a] text-white"
                      >
                        {openCount}
                      </Badge>
                    )}
                  </div>
                </TabsTrigger>
                <TabsTrigger 
                  value="pending" 
                  className="flex items-center gap-2 data-[state=active]:bg-[#00142a] data-[state=active]:text-white hover:bg-gray-100"
                >
                  <div className="flex items-center gap-2">
                    <Clock size={16} />
                    <span>{i18n.t("ticketsList.pendingHeader")}</span>
                    {pendingCount > 0 && (
                      <Badge 
                        variant="secondary" 
                        className="ml-1"
                      >
                        {pendingCount}
                      </Badge>
                    )}
                  </div>
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="open" className="flex-1">
                <TicketsList
                  status="open"
                  showAll={showAllTickets}
                  selectedQueueIds={selectedQueueIds}
                  updateCount={(val) => setOpenCount(val)}
                  style={applyPanelStyle("open")}
                />
              </TabsContent>
              
              <TabsContent value="pending" className="flex-1">
                <TicketsList
                  status="pending"
                  selectedQueueIds={selectedQueueIds}
                  updateCount={(val) => setPendingCount(val)}
                  style={applyPanelStyle("pending")}
                />
              </TabsContent>
            </Tabs>
          </div>
        </TabsContent>
        
        <TabsContent value="closed" className="flex-1 overflow-hidden">
          <div className="h-full">
            <TicketsList
              status="closed"
              showAll={true}
              selectedQueueIds={selectedQueueIds}
            />
          </div>
        </TabsContent>
        
        <TabsContent value="search" className="flex-1 overflow-hidden">
          <div className="h-full flex flex-col gap-2">
            <TagsFilter onFiltered={handleSelectedTags} />
            {profile === "admin" && (
              <>
                <UsersFilter onFiltered={handleSelectedUsers} />
                <TicketsList
                  searchParam={searchParam}
                  showAll={true}
                  tags={selectedTags}
                  users={selectedUsers}
                  selectedQueueIds={selectedQueueIds}
                />
              </>
            )}

            {profile === "user" && (
              <TicketsList
                searchParam={searchParam}
                showAll={false}
                tags={selectedTags}
                users={selectedUsers}
                selectedQueueIds={selectedQueueIds}
              />
            )}
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
};

export default TicketsManagerTabs;
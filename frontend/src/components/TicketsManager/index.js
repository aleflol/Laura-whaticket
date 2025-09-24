import React, { useContext, useEffect, useRef, useState } from "react";

import { Search } from "lucide-react";
import { Input } from "../ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../ui/tabs";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

import FormControlLabel from "@material-ui/core/FormControlLabel";
import Switch from "@material-ui/core/Switch";

import NewTicketModal from "../NewTicketModal";
import TicketsList from "../TicketsList";

import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Can } from "../Can";
import TicketsQueueSelect from "../TicketsQueueSelect";

const TicketsManager = () => {
	const [searchParam, setSearchParam] = useState("");
	const [tab, setTab] = useState("open");
	const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);
	const [showAllTickets, setShowAllTickets] = useState(false);
	const searchInputRef = useRef();
	const { user } = useContext(AuthContext);

	const userQueueIds = user.queues.map(q => q.id);
	const [selectedQueueIds, setSelectedQueueIds] = useState(userQueueIds || []);

	useEffect(() => {
		if (tab === "search") {
			searchInputRef.current.focus();
		}
	}, [tab]);

	let searchTimeout;

	const handleSearch = e => {
		const searchedTerm = e.target.value.toLowerCase();

		clearTimeout(searchTimeout);

		if (searchedTerm === "") {
			setSearchParam(searchedTerm);
			return;
		}

		searchTimeout = setTimeout(() => {
			setSearchParam(searchedTerm);
		}, 500);
	};

	return (
		<Card className="relative flex h-full flex-col overflow-hidden border-r-0 rounded-r-none" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
			<NewTicketModal
				modalOpen={newTicketModalOpen}
				onClose={e => setNewTicketModalOpen(false)}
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
												setShowAllTickets(prevState => !prevState)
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
					onChange={values => setSelectedQueueIds(values)}
				/>
			</div>

			<Tabs value={tab} onValueChange={setTab}>
				<TabsContent value="open" className="flex-1 overflow-hidden">
					<div className="h-full flex flex-col">
						<TicketsList
							status="open"
							showAll={showAllTickets}
							selectedQueueIds={selectedQueueIds}
						/>
						<TicketsList status="pending" selectedQueueIds={selectedQueueIds} />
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
					<div className="h-full">
						<TicketsList
							searchParam={searchParam}
							showAll={true}
							selectedQueueIds={selectedQueueIds}
						/>
					</div>
				</TabsContent>
			</Tabs>
		</Card>
	);
};

export default TicketsManager;

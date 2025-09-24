import React from "react";
import { useParams } from "react-router-dom";
import { Card } from "../../components/ui/card";

import TicketsManager from "../../components/TicketsManager/";
import Ticket from "../../components/Ticket/";

import { i18n } from "../../translate/i18n";

const Chat = () => {
	const { ticketId } = useParams();

	return (
		<div className="flex-1 p-4 h-[calc(100%-48px)] overflow-y-hidden" style={{ backgroundColor: '#F9F9F9' }}>
			<div className="flex h-full">
				<div className="grid grid-cols-12 gap-0 w-full">
					<div className="col-span-4 flex flex-col h-full overflow-y-hidden">
						<TicketsManager />
					</div>
					<div className="col-span-8 flex flex-col h-full">
						{ticketId ? (
							<Ticket />
						) : (
							<Card 
								className="flex items-center justify-center h-full text-center"
								style={{ 
									backgroundColor: '#F9F9F9', 
									borderColor: '#DDDDDD'
								}}
							>
								<span 
									className="text-lg font-medium"
									style={{ color: '#5E5E5E' }}
								>
									{i18n.t("chat.noTicketMessage")}
								</span>
							</Card>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default Chat;

import React, { useState, useEffect } from "react";

// Shadcn/UI Components
import { Avatar } from "../ui/avatar";
import { CardHeader } from "../ui/card";

import { i18n } from "../../translate/i18n";

const TicketInfo = ({ contact, ticket, onClick }) => {
	const { user } = ticket
	const [userName, setUserName] = useState('')
	const [contactName, setContactName] = useState('')

	useEffect(() => {
		if (contact) {
			setContactName(contact.name);
			if(document.body.offsetWidth < 600) {
				if (contact.name.length > 10) {
					const truncadName = contact.name.substring(0, 10) + '...';
					setContactName(truncadName);
				}
			}
		}

		if (user && contact) {
			setUserName(`${i18n.t("messagesList.header.assignedTo")} ${user.name}`);

			if(document.body.offsetWidth < 600) {
				setUserName(`${user.name}`);
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return (
		<div 
			onClick={onClick}
			className="flex items-center space-x-4 p-6 cursor-pointer hover:bg-[#F9F9F9] transition-colors duration-200"
		>
			<Avatar 
				src={contact.profilePicUrl} 
				alt="contact_image"
				fallback={contact.name?.charAt(0)}
			/>
			<div className="flex-1 min-w-0">
				<h3 className="text-[#00142a] font-semibold text-sm truncate">
					{contactName} #{ticket.id}
				</h3>
				{ticket.user && (
					<p className="text-[#5E5E5E] text-xs truncate mt-1">
						{userName}
					</p>
				)}
			</div>
		</div>
	);
};

export default TicketInfo;

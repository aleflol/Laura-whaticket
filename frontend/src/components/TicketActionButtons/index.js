import React, { useContext, useState } from "react";
import { useHistory } from "react-router-dom";

// Shadcn/UI Components
import { Button } from "../ui/button";

// Lucide React Icons
import { MoreVertical, RotateCcw, Loader2 } from "lucide-react";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import TicketOptionsMenu from "../TicketOptionsMenu";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";

const TicketActionButtons = ({ ticket }) => {
	const history = useHistory();
	const [anchorEl, setAnchorEl] = useState(null);
	const [loading, setLoading] = useState(false);
	const ticketOptionsMenuOpen = Boolean(anchorEl);
	const { user } = useContext(AuthContext);

	const handleOpenTicketOptionsMenu = e => {
		setAnchorEl(e.currentTarget);
	};

	const handleCloseTicketOptionsMenu = e => {
		setAnchorEl(null);
	};

	const handleUpdateTicketStatus = async (e, status, userId) => {
		setLoading(true);
		try {
			await api.put(`/tickets/${ticket.id}`, {
				status: status,
				userId: userId || null,
			});

			setLoading(false);
			if (status === "open") {
				history.push(`/tickets/${ticket.id}`);
			} else {
				history.push("/tickets");
			}
		} catch (err) {
			setLoading(false);
			toastError(err);
		}
	};

	return (
		<div className="flex items-center space-x-2 ml-auto mr-2">
			{ticket.status === "closed" && (
				<Button
					variant="outline"
					size="sm"
					disabled={loading}
					onClick={e => handleUpdateTicketStatus(e, "open", user?.id)}
					className="border-[#DDDDDD] text-[#00142a] hover:bg-[#F9F9F9] rounded-[100px]"
				>
					{loading ? (
						<Loader2 className="h-4 w-4 mr-2 animate-spin" />
					) : (
						<RotateCcw className="h-4 w-4 mr-2" />
					)}
					{i18n.t("messagesList.header.buttons.reopen")}
				</Button>
			)}
			{ticket.status === "open" && (
				<>
					<Button
						variant="outline"
						size="sm"
						disabled={loading}
						onClick={e => handleUpdateTicketStatus(e, "pending", null)}
						className="border-[#DDDDDD] text-[#00142a] hover:bg-[#F9F9F9] rounded-[100px]"
					>
						{loading ? (
							<Loader2 className="h-4 w-4 mr-2 animate-spin" />
						) : (
							<RotateCcw className="h-4 w-4 mr-2" />
						)}
						{i18n.t("messagesList.header.buttons.return")}
					</Button>
					<Button
						size="sm"
						disabled={loading}
						onClick={e => handleUpdateTicketStatus(e, "closed", user?.id)}
						className="bg-[#00142a] hover:bg-[#001020] text-white rounded-[100px]"
					>
						{loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
						{i18n.t("messagesList.header.buttons.resolve")}
					</Button>
					<Button
						variant="ghost"
						size="sm"
						onClick={handleOpenTicketOptionsMenu}
						className="h-8 w-8 p-0 hover:bg-[#F9F9F9] rounded-full"
					>
						<MoreVertical className="h-4 w-4 text-[#5E5E5E]" />
					</Button>
					<TicketOptionsMenu
						ticket={ticket}
						anchorEl={anchorEl}
						menuOpen={ticketOptionsMenuOpen}
						handleClose={handleCloseTicketOptionsMenu}
					/>
				</>
			)}
			{ticket.status === "pending" && (
				<Button
					size="sm"
					disabled={loading}
					onClick={e => handleUpdateTicketStatus(e, "open", user?.id)}
					className="bg-[#00142a] hover:bg-[#001020] text-white rounded-[100px]"
				>
					{loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
					{i18n.t("messagesList.header.buttons.accept")}
				</Button>
			)}
		</div>
	);
};

export default TicketActionButtons;
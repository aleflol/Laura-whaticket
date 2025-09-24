import React, { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";

// Shadcn/UI Components
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../ui/dialog";

// Lucide React Icons
import { Search, Users, Loader2 } from "lucide-react";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";

const filter = (options, searchTerm) => {
	if (!searchTerm) return options;
	return options.filter(option => 
		option.name.toLowerCase().includes(searchTerm.toLowerCase())
	);
};

const TransferTicketModal = ({ modalOpen, onClose, ticketid }) => {
	const history = useHistory();
	const [options, setOptions] = useState([]);
	const [loading, setLoading] = useState(false);
	const [searchParam, setSearchParam] = useState("");
	const [selectedUser, setSelectedUser] = useState(null);

	useEffect(() => {
		if (!modalOpen || searchParam.length < 3) {
			setLoading(false);
			return;
		}
		setLoading(true);
		const delayDebounceFn = setTimeout(() => {
			const fetchUsers = async () => {
				try {
					const { data } = await api.get("/users/", {
						params: { searchParam },
					});
					setOptions(data.users);
					setLoading(false);
				} catch (err) {
					setLoading(false);
					toastError(err);
				}
			};

			fetchUsers();
		}, 500);
		return () => clearTimeout(delayDebounceFn);
	}, [searchParam, modalOpen]);

	const handleClose = () => {
		onClose();
		setSearchParam("");
		setSelectedUser(null);
	};

	const handleSaveTicket = async e => {
		e.preventDefault();
		if (!ticketid || !selectedUser) return;
		setLoading(true);
		try {
			await api.put(`/tickets/${ticketid}`, {
				userId: selectedUser.id,
				queueId: null,
				status: "open",
			});
			setLoading(false);
			history.push(`/tickets`);
		} catch (err) {
			setLoading(false);
			toastError(err);
		}
	};

	return (
		<Dialog open={modalOpen} onOpenChange={handleClose}>
			<DialogContent className="max-w-full w-full h-full max-h-full p-0 m-0 rounded-none">
				<DialogHeader className="p-6 pb-0">
					<DialogTitle className="text-xl font-semibold text-[#00142a] flex items-center space-x-2">
						<Users className="h-5 w-5" />
						<span>{i18n.t("transferTicketModal.title")}</span>
					</DialogTitle>
				</DialogHeader>
				
				<form onSubmit={handleSaveTicket} className="space-y-6 px-6 flex-1 overflow-y-auto">{/* resto do conteúdo será mantido */}
					<div className="space-y-4">
						<div className="space-y-2">
							<label className="text-sm font-medium text-[#00142a]">
								{i18n.t("transferTicketModal.fieldLabel")}
							</label>
							<div className="relative">
								<Search className="absolute left-3 top-3 h-4 w-4 text-[#5E5E5E]" />
								<Input
									placeholder="Digite o nome do usuário..."
									value={searchParam}
									onChange={(e) => setSearchParam(e.target.value)}
									className="pl-10 h-12 border-[#DDDDDD] focus:border-[#00142a]"
									style={{ borderRadius: "12px" }}
									autoFocus
									required
								/>
								{loading && (
									<Loader2 className="absolute right-3 top-3 h-4 w-4 text-[#5E5E5E] animate-spin" />
								)}
							</div>
						</div>
						
						{searchParam.length >= 3 && (
							<div className="border border-[#DDDDDD] rounded-lg max-h-48 overflow-y-auto">
								{filter(options, searchParam).map((user, index) => (
									<div
										key={index}
										className={`p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 ${
											selectedUser?.id === user.id ? 'bg-blue-50 border-blue-200' : ''
										}`}
										onClick={() => setSelectedUser(user)}
									>
										<div className="flex items-center space-x-3">
											<div className="h-8 w-8 rounded-full bg-[#00142a] flex items-center justify-center">
												<span className="text-white text-sm font-medium">
													{user.name.charAt(0).toUpperCase()}
												</span>
											</div>
											<div>
												<div className="font-medium text-[#00142a]">{user.name}</div>
												<div className="text-sm text-[#5E5E5E]">{user.email}</div>
											</div>
										</div>
									</div>
								))}
								{searchParam.length >= 3 && filter(options, searchParam).length === 0 && !loading && (
									<div className="p-3 text-center text-[#5E5E5E]">
										{i18n.t("transferTicketModal.noOptions")}
									</div>
								)}
							</div>
						)}
						
						{selectedUser && (
							<div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
								<div className="flex items-center space-x-3">
									<div className="h-8 w-8 rounded-full bg-[#00142a] flex items-center justify-center">
										<span className="text-white text-sm font-medium">
											{selectedUser.name.charAt(0).toUpperCase()}
										</span>
									</div>
									<div>
										<div className="font-medium text-[#00142a]">Usuário selecionado:</div>
										<div className="text-sm text-[#5E5E5E]">{selectedUser.name}</div>
									</div>
								</div>
							</div>
						)}
					</div>
					
					<DialogFooter className="flex space-x-3 p-6 pt-0 border-t border-[#DDDDDD]">
						<Button
							type="button"
							variant="outline"
							onClick={handleClose}
							disabled={loading}
							className="border-[#DDDDDD] text-[#00142a] hover:bg-[#00142a] hover:text-white"
							style={{ borderRadius: "100px" }}
						>
							{i18n.t("transferTicketModal.buttons.cancel")}
						</Button>
						<Button
							type="submit"
							disabled={!selectedUser || loading}
							className="bg-[#00142a] hover:bg-[#001222] text-white"
							style={{ borderRadius: "100px" }}
						>
							{loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
							{i18n.t("transferTicketModal.buttons.ok")}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default TransferTicketModal;

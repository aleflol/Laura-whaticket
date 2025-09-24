import React, { useState, useEffect, useContext } from "react";

// Shadcn/UI Components
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../components/ui/dialog";

// Lucide React Icons
import { Search, Plus, Loader2 } from "lucide-react";

import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import ContactModal from "../ContactModal";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { toast } from "react-toastify";

const filter = (options, searchTerm) => {
	if (!searchTerm) return options;
	return options.filter(option => 
		option.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
		option.number?.includes(searchTerm)
	);
};

const NewTicketModal = ({ modalOpen, onClose, initialContact }) => {

	const [options, setOptions] = useState([]);
	const [loading, setLoading] = useState(false);
	const [queues, setQueues] = useState([]);
	const [searchParam, setSearchParam] = useState("");
	const [selectedContact, setSelectedContact] = useState(null);
	const [selectedQueue, setSelectedQueue] = useState("");
	const [newContact, setNewContact] = useState({});
	const [contactModalOpen, setContactModalOpen] = useState(false);
	const { user } = useContext(AuthContext);

	// Carregar filas do usuário
	useEffect(() => {
		if (modalOpen) {
			const fetchQueues = async () => {
				try {
					// Se é admin, carregar todas as filas
					if (user?.profile === 'admin') {
						const { data } = await api.get("/queue");
						setQueues(data || []);
					} else if (user?.queues && user.queues.length > 0) {
						// Se não é admin, usar as filas do usuário
						setQueues(user.queues);
					} else {
						// Fallback: tentar carregar da API
						const { data } = await api.get("/queue");
						setQueues(data || []);
					}
				} catch (err) {
					console.error("Erro ao carregar filas:", err);
					setQueues([]);
				}
			};
			fetchQueues();
		}
	}, [user, modalOpen]);

	useEffect(() => {
		if (initialContact?.id !== undefined) {
			setOptions([initialContact]);
			setSelectedContact(initialContact);
		}
	}, [initialContact]);

	useEffect(() => {
		if (!modalOpen || searchParam.length < 3) {
			setLoading(false);
			return;
		}
		setLoading(true);
		const delayDebounceFn = setTimeout(() => {
			const fetchContacts = async () => {
				try {
					const { data } = await api.get("contacts", {
						params: { searchParam },
					});
					setOptions(data.contacts);
					setLoading(false);
				} catch (err) {
					setLoading(false);
					toastError(err);
				}
			};

			fetchContacts();
		}, 500);
		return () => clearTimeout(delayDebounceFn);
	}, [searchParam, modalOpen]);

	const handleClose = () => {
		onClose();
		setSearchParam("");
		setSelectedContact(null);
	};

	const handleSaveTicket = async contactId => {
		if (!contactId) return;
		if (selectedQueue === "" && user.profile !== 'admin') {
			toast.error("Selecione uma fila");
			return;
		}
		setLoading(true);
		try {
			const queueId = selectedQueue !== "" ? selectedQueue : null;
			const { data: ticket } = await api.post("/tickets", {
				contactId: contactId,
				queueId,
				userId: user.id,
				status: "open",
			});
			onClose(ticket);
		} catch (err) {
			toastError(err);
		}
		setLoading(false);
	};

	const handleSelectOption = (e, newValue) => {
		if (newValue?.number) {
			setSelectedContact(newValue);
		} else if (newValue?.name) {
			setNewContact({ name: newValue.name });
			setContactModalOpen(true);
		}
	};

	const handleCloseContactModal = () => {
		setContactModalOpen(false);
	};

	const handleAddNewContactTicket = contact => {
		handleSaveTicket(contact.id);
	};

	const renderContactAutocomplete = () => {
		if (initialContact === undefined || initialContact.id === undefined) {
			return (
				<div className="space-y-4">
					<div className="space-y-2">
						<label className="text-sm font-medium text-[#00142a]">
							{i18n.t("newTicketModal.fieldLabel")}
						</label>
						<div className="relative">
							<Search className="absolute left-3 top-3 h-4 w-4 text-[#5E5E5E]" />
							<Input
								placeholder="Digite o nome ou número do contato..."
								value={searchParam}
								onChange={(e) => setSearchParam(e.target.value)}
								onKeyPress={(e) => {
									if (loading || !selectedContact) return;
									else if (e.key === "Enter") {
										handleSaveTicket(selectedContact.id);
									}
								}}
								className="pl-10 h-12 border-[#DDDDDD] focus:border-[#00142a]"
								style={{ borderRadius: "12px" }}
								autoFocus
							/>
							{loading && (
								<Loader2 className="absolute right-3 top-3 h-4 w-4 text-[#5E5E5E] animate-spin" />
							)}
						</div>
					</div>
					
					{searchParam.length >= 3 && (
						<div className="border border-[#DDDDDD] rounded-lg max-h-48 overflow-y-auto">
							{filter(options, searchParam).map((option, index) => (
								<div
									key={index}
									className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
									onClick={() => handleSelectOption(null, option)}
								>
									{option.number ? (
										<div className="flex items-center space-x-2">
											<div className="h-8 w-8 rounded-full bg-[#00142a] flex items-center justify-center">
												<span className="text-white text-sm font-medium">
													{option.name.charAt(0).toUpperCase()}
												</span>
											</div>
											<div>
												<div className="font-medium text-[#00142a]">{option.name}</div>
												<div className="text-sm text-[#5E5E5E]">{option.number}</div>
											</div>
										</div>
									) : (
										<div className="flex items-center space-x-2 text-blue-600">
											<Plus className="h-4 w-4" />
											<span>{i18n.t("newTicketModal.add")} {option.name}</span>
										</div>
									)}
								</div>
							))}
							{searchParam.length >= 3 && filter(options, searchParam).length === 0 && !loading && (
								<div
									className="p-3 hover:bg-gray-50 cursor-pointer flex items-center space-x-2 text-blue-600"
									onClick={() => handleSelectOption(null, { name: searchParam })}
								>
									<Plus className="h-4 w-4" />
									<span>{i18n.t("newTicketModal.add")} {searchParam}</span>
								</div>
							)}
						</div>
					)}
				</div>
			);
		}
		return null;
	};

	return (
		<>
			<ContactModal
				open={contactModalOpen}
				initialValues={newContact}
				onClose={handleCloseContactModal}
				onSave={handleAddNewContactTicket}
			/>
			<Dialog open={modalOpen} onOpenChange={handleClose}>
				<DialogContent className="max-w-full w-full h-full max-h-full p-0 m-0 rounded-none">
					<DialogHeader className="p-6 pb-0">
						<DialogTitle className="text-xl font-semibold text-[#00142a]">
							{i18n.t("newTicketModal.title")}
						</DialogTitle>
					</DialogHeader>
					
					<div className="space-y-6 py-4 p-0 flex-1 overflow-y-auto">
						<div className="px-6">
							{renderContactAutocomplete()}
						</div>
						
						<div className="space-y-2 px-6">
							<label className="text-sm font-medium text-[#00142a]">
								Selecione uma fila
							</label>
							
							{queues && queues.length > 0 ? (
								<>
									<select 
										value={selectedQueue} 
										onChange={(e) => setSelectedQueue(e.target.value)}
										className="w-full h-12 px-3 border border-[#DDDDDD] rounded-lg focus:border-[#00142a] bg-white focus:outline-none focus:ring-2 focus:ring-[#00142a]/20"
										style={{ borderRadius: "12px" }}
									>
										<option value="">Selecione uma fila</option>
										{queues.map((queue) => (
											<option key={queue.id} value={queue.id}>
												{queue.name}
											</option>
										))}
									</select>
									
									<div className="mt-4">
										<p className="text-sm text-[#5E5E5E] mb-2">Filas disponíveis:</p>
										<div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto">
											{queues.map((queue) => (
												<div 
													key={queue.id}
													className={`p-3 border rounded-lg cursor-pointer transition-colors ${
														selectedQueue === queue.id 
															? 'border-[#00142a] bg-blue-50' 
															: 'border-[#DDDDDD] hover:border-gray-300 hover:bg-gray-50'
													}`}
													onClick={() => setSelectedQueue(queue.id)}
													style={{ borderRadius: "12px" }}
												>
													<div className="flex items-center space-x-3">
														<div 
															className="w-4 h-4 rounded-full flex-shrink-0" 
															style={{ backgroundColor: queue.color || '#00142a' }}
														/>
														<div className="flex-1">
															<div className="font-medium text-[#00142a]">{queue.name}</div>
															{queue.greetingMessage && (
																<div className="text-sm text-[#5E5E5E] mt-1 truncate">
																	{queue.greetingMessage}
																</div>
															)}
														</div>
													</div>
												</div>
											))}
										</div>
									</div>
								</>
							) : (
								<div className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg" style={{ borderRadius: "12px" }}>
									<div className="flex items-center space-x-2">
										<div className="w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center">
											<span className="text-white text-xs">!</span>
										</div>
										<p className="text-sm text-yellow-800">
											Nenhuma fila disponível. Entre em contato com o administrador.
										</p>
									</div>
								</div>
							)}
						</div>
					</div>
					
					<DialogFooter className="flex space-x-3 p-6 pt-0 border-t border-[#DDDDDD]">
						<Button
							variant="outline"
							onClick={handleClose}
							disabled={loading}
							className="border-[#DDDDDD] text-[#00142a] hover:bg-[#00142a] hover:text-white"
							style={{ borderRadius: "100px" }}
						>
							{i18n.t("newTicketModal.buttons.cancel")}
						</Button>
						<Button
							onClick={() => handleSaveTicket(selectedContact.id)}
							disabled={!selectedContact || loading}
							className="bg-[#00142a] hover:bg-[#001222] text-white"
							style={{ borderRadius: "100px" }}
						>
							{loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
							{i18n.t("newTicketModal.buttons.ok")}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
};

export default NewTicketModal;

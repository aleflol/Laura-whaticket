import React, { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";
import { Checkbox } from "../ui/checkbox";
import { toast } from "react-toastify";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";

const TicketsQueueSelect = ({
	userQueues,
	selectedQueueIds = [],
	onChange,
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const [queues, setQueues] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		// Se userQueues estiver definido, usar as filas do usuário
		if (userQueues && userQueues.length > 0) {
			setQueues(userQueues);
			setLoading(false);
		} else {
			// Caso contrário, buscar todas as filas do backend
			fetchQueues();
		}
	}, [userQueues]);

	const fetchQueues = async () => {
		try {
			setLoading(true);
			const { data } = await api.get("/queue");
			setQueues(data || []);
		} catch (error) {
			console.error("Erro ao buscar filas:", error);
			setQueues([]);
		} finally {
			setLoading(false);
		}
	};

	const handleChange = (queueId, checked) => {
		let newSelectedIds;
		if (checked) {
			newSelectedIds = [...selectedQueueIds, queueId];
		} else {
			newSelectedIds = selectedQueueIds.filter(id => id !== queueId);
		}
		onChange(newSelectedIds);
	};

	const handleSelectAll = (checked) => {
		if (checked) {
			const allQueueIds = queues.map(queue => queue.id);
			onChange(allQueueIds);
		} else {
			onChange([]);
		}
	};

	const isAllSelected = queues.length > 0 && selectedQueueIds.length === queues.length;
	const isSomeSelected = selectedQueueIds.length > 0;

	return (
		<div className="relative" style={{ width: 160, marginTop: -4 }}>
			<button
				type="button"
				onClick={() => setIsOpen(!isOpen)}
				className={cn(
					"flex items-center justify-between w-full px-3 py-2 text-sm rounded-lg border border-[#DDDDDD] bg-white hover:border-[#00142a] focus:border-[#00142a] focus:outline-none focus:ring-2 focus:ring-[#00142a]/20",
					isOpen && "border-[#00142a]"
				)}
				style={{ borderRadius: '100px' }}
			>
				<span className="truncate" style={{ color: isSomeSelected ? '#00142a' : '#5E5E5E' }}>
					{selectedQueueIds.length === 0 
						? i18n.t("ticketsQueueSelect.placeholder")
						: `${selectedQueueIds.length} filas`
					}
				</span>
				<ChevronDown 
					className={cn(
						"h-4 w-4 transition-transform",
						isOpen && "rotate-180"
					)}
					style={{ color: '#5E5E5E' }}
				/>
			</button>

			{isOpen && (
				<div 
					className="absolute z-50 w-full mt-1 bg-white border border-[#DDDDDD] rounded-lg shadow-lg max-h-60 overflow-y-auto"
					style={{ borderRadius: '12px' }}
				>
					{loading ? (
						<div className="p-3 text-center text-sm" style={{ color: '#5E5E5E' }}>
							Carregando filas...
						</div>
					) : (
						<>
							{/* Opção "Todas as filas" */}
							<div className="flex items-center px-3 py-2 hover:bg-[#F9F9F9] cursor-pointer">
								<Checkbox
									checked={isAllSelected}
									onCheckedChange={handleSelectAll}
									className="mr-3"
								/>
								<span className="text-sm font-medium" style={{ color: '#00142a' }}>
									Todas as filas
								</span>
							</div>
							
							{/* Separador */}
							{queues.length > 0 && (
								<div className="border-t border-[#DDDDDD] mx-2"></div>
							)}

							{/* Lista de filas */}
							{queues.length > 0 ? (
								queues.map(queue => (
									<div 
										key={queue.id} 
										className="flex items-center px-3 py-2 hover:bg-[#F9F9F9] cursor-pointer"
										onClick={() => handleChange(queue.id, !selectedQueueIds.includes(queue.id))}
									>
										<Checkbox
											checked={selectedQueueIds.includes(queue.id)}
											onCheckedChange={(checked) => handleChange(queue.id, checked)}
											className="mr-3"
											style={{
												borderColor: queue.color || '#DDDDDD',
												backgroundColor: selectedQueueIds.includes(queue.id) ? (queue.color || '#00142a') : 'transparent'
											}}
										/>
										<span className="text-sm truncate" style={{ color: '#1E1E1E' }}>
											{queue.name}
										</span>
									</div>
								))
							) : (
								<div className="p-3 text-center text-sm" style={{ color: '#5E5E5E' }}>
									Nenhuma fila disponível
								</div>
							)}
						</>
					)}
				</div>
			)}

			{/* Overlay para fechar o dropdown quando clicar fora */}
			{isOpen && (
				<div 
					className="fixed inset-0 z-40" 
					onClick={() => setIsOpen(false)}
				/>
			)}
		</div>
	);
};

export default TicketsQueueSelect;

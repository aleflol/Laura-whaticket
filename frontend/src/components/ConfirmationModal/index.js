import React from "react";
import { AlertTriangle } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";

import { i18n } from "../../translate/i18n";

const ConfirmationModal = ({ title, children, open, onClose, onConfirm }) => {
	if (!open) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center">
			{/* Overlay */}
			<div 
				className="fixed inset-0 bg-black/50 backdrop-blur-sm"
				onClick={() => onClose(false)}
				style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
			/>
			
			{/* Modal */}
			<Card 
				className="relative w-full max-w-md mx-4 bg-white shadow-2xl"
				style={{ 
					border: '1px solid #DDDDDD', 
					borderRadius: '12px',
					boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
				}}
			>
				<CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
					<div className="flex items-center gap-3">
						<div 
							className="flex items-center justify-center w-12 h-12 rounded-full" 
							style={{ backgroundColor: '#FEF2F2' }}
						>
							<AlertTriangle className="h-6 w-6" style={{ color: '#DC2626' }} />
						</div>
						<div>
							<CardTitle className="text-lg font-bold" style={{ color: '#1E1E1E' }}>
								{title}
							</CardTitle>
							<CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
								Esta ação não pode ser desfeita
							</CardDescription>
						</div>
					</div>
				</CardHeader>
				<CardContent className="p-6">
					<p className="text-base mb-6" style={{ color: '#5E5E5E', lineHeight: '1.5' }}>
						{children}
					</p>
					
					<div className="flex gap-3 justify-end">
						<Button
							variant="outline"
							onClick={() => onClose(false)}
							className="px-6 py-2 h-10"
							style={{
								borderColor: '#DDDDDD',
								color: '#5E5E5E',
								borderRadius: '100px',
								fontSize: '14px',
								fontWeight: '500'
							}}
						>
							{i18n.t("confirmationModal.buttons.cancel")}
						</Button>
						<Button
							onClick={() => {
								onClose(false);
								onConfirm();
							}}
							className="px-6 py-2 h-10"
							style={{
								backgroundColor: '#DC2626',
								color: '#FFFFFF',
								borderRadius: '100px',
								fontSize: '14px',
								fontWeight: '500'
							}}
						>
							{i18n.t("confirmationModal.buttons.confirm")}
						</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
};

export default ConfirmationModal;

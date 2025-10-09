import React, { useState } from "react";

import { makeStyles } from "@material-ui/core/styles";
import Typography from "@material-ui/core/Typography";
import IconButton from "@material-ui/core/IconButton";
import CloseIcon from "@material-ui/icons/Close";
import Drawer from "@material-ui/core/Drawer";
import { User, Package, ShoppingCart } from "lucide-react";

import { i18n } from "../../translate/i18n";

import ContactDrawerSkeleton from "../ContactDrawerSkeleton";
import ContactInfoAccordion from "../ContactInfoAccordion";
import ProductAccordion from "../ProductAccordion";
import OrderAccordion from "../OrderAccordion";
import OrderDrawer from "../OrderDrawer";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent, AccordionItemProvider } from "../ui/accordion";

const drawerWidth = 400;

const useStyles = makeStyles(theme => ({
	drawer: {
		width: drawerWidth,
		flexShrink: 0,
	},
	drawerPaper: {
		width: drawerWidth,
		display: "flex",
		borderTop: "1px solid rgba(0, 0, 0, 0.12)",
		borderRight: "1px solid rgba(0, 0, 0, 0.12)",
		borderBottom: "1px solid rgba(0, 0, 0, 0.12)",
		borderTopRightRadius: 4,
		borderBottomRightRadius: 4,
	},
	header: {
		display: "flex",
		borderBottom: "1px solid rgba(0, 0, 0, 0.12)",
		backgroundColor: "#eee",
		alignItems: "center",
		padding: theme.spacing(0, 1),
		minHeight: "58px",
		justifyContent: "flex-start",
	},
	content: {
		display: "flex",
		backgroundColor: "#eee",
		flexDirection: "column",
		padding: "4px 0px 4px 4px",
		height: "100%",
		overflowY: "scroll",
		...theme.scrollbarStyles,
	},

	contactAvatar: {
		margin: 15,
		width: 100,
		height: 100,
	},

	contactHeader: {
		display: "flex",
		padding: 8,
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		"& > *": {
			margin: 4,
		},
	},

	contactDetails: {
		marginTop: 8,
		padding: 8,
		display: "flex",
		flexDirection: "column",
	},
	contactExtraInfo: {
		marginTop: 4,
		padding: 6,
	},
}));

const ContactDrawer = ({ open, handleDrawerClose, contact, ticket, loading }) => {
	const classes = useStyles();
	
	// Estado para controlar o OrderDrawer
	const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);
	const [selectedOrder, setSelectedOrder] = useState(null);
	const [orderContact, setOrderContact] = useState(null);
	const [refreshOrders, setRefreshOrders] = useState(0);

	// Função para atualizar a lista de pedidos
	const handleRefreshOrders = () => {
		console.log('🔄 handleRefreshOrders chamado, incrementando refreshTrigger...');
		setRefreshOrders(prev => prev + 1);
	};

	// Função para abrir o OrderDrawer
	const handleOrderDrawerOpen = (order, contact) => {
		setSelectedOrder(order);
		setOrderContact(contact);
		setOrderDrawerOpen(true);
	};

	// Função para fechar o OrderDrawer
	const handleOrderDrawerClose = () => {
		setOrderDrawerOpen(false);
		setSelectedOrder(null);
		setOrderContact(null);
	};

	// Callback quando um pedido for salvo
	const handleOrderSaved = () => {
		console.log('🔄 handleOrderSaved chamado, atualizando lista de pedidos...');
		setOrderDrawerOpen(false);
		setSelectedOrder(null);
		setOrderContact(null);
		handleRefreshOrders(); // Atualiza a lista de pedidos
	};

	// Função para adicionar texto ao campo de mensagem
	const handleAddToMessage = (text) => {
		console.log('🚀 handleAddToMessage CHAMADO com texto:', text);
		
		// Tentar encontrar o campo de mensagem com mais especificidade
		let messageInput = null;
		
		// Primeiro tentar encontrar o campo dentro do componente de mensagem
		const messageComponent = document.querySelector('[class*="messageInput"], [class*="MessageInput"]');
		console.log('📍 Componente de mensagem:', messageComponent);
		
		if (messageComponent) {
			messageInput = messageComponent.querySelector('input, textarea');
			console.log('📝 Input no componente:', messageInput);
		}
		
		if (messageInput) {
			console.log('✅ Campo encontrado! Tentando React synthetic events...');
			
			const currentValue = messageInput.value;
			const newValue = currentValue ? `${currentValue}\n\n${text}` : text;
			
			console.log('📄 Valor atual:', currentValue);
			console.log('📄 Novo valor:', newValue);
			
			// Tentar abordagem com React synthetic events
			try {
				// Focar no campo
				messageInput.focus();
				console.log('🔷 Campo focado');
				
				// Obter o descriptor da propriedade value
				const valueSetter = Object.getOwnPropertyDescriptor(messageInput.constructor.prototype, 'value').set;
				const prototype = Object.getPrototypeOf(messageInput);
				const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
				
				// Definir o valor usando o setter nativo
				if (valueSetter && valueSetter.call) {
					valueSetter.call(messageInput, newValue);
				} else if (prototypeValueSetter && prototypeValueSetter.call) {
					prototypeValueSetter.call(messageInput, newValue);
				} else {
					messageInput.value = newValue;
				}
				
				console.log('📝 Valor definido via setter nativo');
				
				// Criar evento sintético do React
				const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
				nativeInputValueSetter.call(messageInput, newValue);
				
				// Disparar evento de input sintético
				const event = new Event('input', { bubbles: true });
				Object.defineProperty(event, 'target', { writable: false, value: messageInput });
				Object.defineProperty(event, 'currentTarget', { writable: false, value: messageInput });
				
				messageInput.dispatchEvent(event);
				console.log('📤 Evento sintético React enviado');
				
				// Disparar outros eventos necessários
				const changeEvent = new Event('change', { bubbles: true });
				messageInput.dispatchEvent(changeEvent);
				
				// Simular tecla pressionada para garantir
				const keyboardEvent = new KeyboardEvent('keydown', { 
					bubbles: true, 
					cancelable: true,
					key: 'Enter',
					code: 'Enter',
					keyCode: 13,
					which: 13
				});
				messageInput.dispatchEvent(keyboardEvent);
				
				console.log('� Todos os eventos enviados');
				
				// Focar novamente e posicionar cursor
				messageInput.focus();
				const length = messageInput.value.length;
				messageInput.setSelectionRange(length, length);
				
				console.log('🎉 PROCESSO REACT SYNTHETIC COMPLETO!');
				
			} catch (error) {
				console.error('❌ Erro no React synthetic:', error);
				
				// Fallback para método tradicional
				messageInput.value = newValue;
				const inputEvent = new Event('input', { bubbles: true });
				messageInput.dispatchEvent(inputEvent);
				console.log('🔄 Fallback executado');
			}
		} else {
			console.error('❌ Campo de mensagem NÃO ENCONTRADO!');
		}
	};

	return (
		<>
			<Drawer
				className={classes.drawer}
				variant="persistent"
				anchor="right"
				open={open}
				PaperProps={{ style: { position: "absolute" } }}
				BackdropProps={{ style: { position: "absolute" } }}
				ModalProps={{
					container: document.getElementById("drawer-container"),
					style: { position: "absolute" },
				}}
				classes={{
					paper: classes.drawerPaper,
				}}
			>
				<div className={classes.header}>
					<IconButton onClick={handleDrawerClose}>
						<CloseIcon />
					</IconButton>
					<Typography style={{ justifySelf: "center" }}>
						{i18n.t("contactDrawer.header")}
					</Typography>
				</div>
				{loading ? (
					<ContactDrawerSkeleton classes={classes} />
				) : (
					<div className={classes.content}>
						<Accordion type="multiple" collapsible className="w-full">
							{/* Accordion 1: Dados do Contato */}
							<AccordionItem value="contact-info" className="bg-white data-[state=open]:bg-white">
								<AccordionItemProvider value="contact-info">
									<AccordionTrigger className="flex items-center gap-2 py-2 px-3 data-[state=open]:bg-white hover:bg-gray-50">
										<User className="h-4 w-4" style={{ color: '#00142a' }} />
										<span style={{ color: '#00142a', fontSize: '14px' }}>Dados do Contato</span>
									</AccordionTrigger>
									<AccordionContent className="px-3 pb-2 bg-white">
										<ContactInfoAccordion contact={contact} ticket={ticket} />
									</AccordionContent>
								</AccordionItemProvider>
							</AccordionItem>

							{/* Accordion 2: Lista de Produtos */}
							<AccordionItem value="products" className="bg-white data-[state=open]:bg-white">
								<AccordionItemProvider value="products">
									<AccordionTrigger className="flex items-center gap-2 py-2 px-3 data-[state=open]:bg-white hover:bg-gray-50">
										<ShoppingCart className="h-4 w-4" style={{ color: '#00142a' }} />
										<span style={{ color: '#00142a', fontSize: '14px' }}>Produtos</span>
									</AccordionTrigger>
									<AccordionContent className="px-3 pb-2 bg-white">
										<ProductAccordion 
											onAddToMessage={handleAddToMessage} 
											ticketId={ticket?.id}
										/>
									</AccordionContent>
								</AccordionItemProvider>
							</AccordionItem>

							{/* Accordion 3: Pedidos */}
							<AccordionItem value="orders" className="bg-white data-[state=open]:bg-white">
								<AccordionItemProvider value="orders">
									<AccordionTrigger className="flex items-center gap-2 py-2 px-3 data-[state=open]:bg-white hover:bg-gray-50">
										<Package className="h-4 w-4" style={{ color: '#00142a' }} />
										<span style={{ color: '#00142a', fontSize: '14px' }}>Pedidos</span>
									</AccordionTrigger>
									<AccordionContent className="px-3 pb-2 bg-white">
										<OrderAccordion 
											contact={contact} 
											onOrderDrawerOpen={handleOrderDrawerOpen}
											refreshTrigger={refreshOrders}
										/>
									</AccordionContent>
								</AccordionItemProvider>
							</AccordionItem>
						</Accordion>
					</div>
				)}
			</Drawer>
			
			{/* OrderDrawer - Abre encostado na direita */}
			{orderDrawerOpen && (
				<Drawer
					variant="persistent"
					anchor="right"
					open={orderDrawerOpen}
					PaperProps={{ 
						style: { 
							position: "absolute",
							right: 0, // Encostado na direita
							width: drawerWidth,
							zIndex: 1300 // Maior que o ContactDrawer
						} 
					}}
					BackdropProps={{ style: { position: "absolute" } }}
					ModalProps={{
						container: document.getElementById("drawer-container"),
						style: { position: "absolute" },
					}}
				>
					<OrderDrawer
						open={orderDrawerOpen}
						onClose={handleOrderDrawerClose}
						orderId={selectedOrder?.id}
						onSave={handleOrderSaved}
						initialCustomerPhone={orderContact?.number}
						contact={orderContact}
					/>
				</Drawer>
			)}
		</>
	);
};

export default ContactDrawer;

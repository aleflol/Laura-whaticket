import React, { useState, useEffect, useContext } from "react";
import { User, UserPlus, X } from "lucide-react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import QueueSelect from "../QueueSelect";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Can } from "../Can";

const UserSchema = Yup.object().shape({
	name: Yup.string()
		.min(2, "Too Short!")
		.max(50, "Too Long!")
		.required("Required"),
	password: Yup.string().min(5, "Too Short!").max(50, "Too Long!"),
	email: Yup.string().email("Invalid email").required("Required"),
});

const UserModal = ({ open, onClose, userId }) => {
	const initialState = {
		name: "",
		email: "",
		password: "",
		profile: "user",
	};

	const { user: loggedInUser } = useContext(AuthContext);

	const [user, setUser] = useState(initialState);
	const [selectedQueueIds, setSelectedQueueIds] = useState([]);

	useEffect(() => {
		const fetchUser = async () => {
			if (!userId) return;
			try {
				const { data } = await api.get(`/users/${userId}`);
				setUser(prevState => {
					return { ...prevState, ...data };
				});
				const userQueueIds = data.queues?.map(queue => queue.id);
				setSelectedQueueIds(userQueueIds);
			} catch (err) {
				toastError(err);
			}
		};

		fetchUser();
	}, [userId, open]);

	const handleClose = () => {
		onClose();
		setUser(initialState);
	};

	const handleSaveUser = async values => {
		const userData = { ...values, queueIds: selectedQueueIds };
		try {
			if (userId) {
				await api.put(`/users/${userId}`, userData);
			} else {
				await api.post("/users", userData);
			}
			toast.success(i18n.t("userModal.success"));
		} catch (err) {
			toastError(err);
		}
		handleClose();
	};

	if (!open) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center">
			{/* Overlay */}
			<div 
				className="fixed inset-0 bg-black/50 backdrop-blur-sm"
				onClick={handleClose}
				style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
			/>
			
			{/* Modal */}
			<Card 
				className="relative w-full max-w-lg mx-4 bg-white shadow-2xl max-h-[90vh] overflow-y-auto"
				style={{ 
					border: '1px solid #DDDDDD', 
					borderRadius: '12px',
					boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
				}}
			>
				<CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div 
								className="flex items-center justify-center w-12 h-12 rounded-full" 
								style={{ backgroundColor: '#E6F2FF' }}
							>
								{userId ? (
									<User className="h-6 w-6" style={{ color: '#00142a' }} />
								) : (
									<UserPlus className="h-6 w-6" style={{ color: '#00142a' }} />
								)}
							</div>
							<div>
								<CardTitle className="text-lg font-bold" style={{ color: '#00142a' }}>
									{userId
										? `${i18n.t("userModal.title.edit")}`
										: `${i18n.t("userModal.title.add")}`}
								</CardTitle>
								<CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
									{userId ? 'Edite as informações do usuário' : 'Adicione um novo usuário ao sistema'}
								</CardDescription>
							</div>
						</div>
						<Button
							variant="ghost"
							size="sm"
							onClick={handleClose}
							className="h-8 w-8 p-0 hover:bg-gray-100"
						>
							<X className="h-5 w-5" />
						</Button>
					</div>
				</CardHeader>
				
				<Formik
					initialValues={user}
					enableReinitialize={true}
					validationSchema={UserSchema}
					onSubmit={(values, actions) => {
						setTimeout(() => {
							handleSaveUser(values);
							actions.setSubmitting(false);
						}, 400);
					}}
				>
					{({ touched, errors, isSubmitting, values, setFieldValue }) => (
						<Form>
							<CardContent className="p-6 space-y-6">
								{/* Nome e Senha */}
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div className="flex flex-col space-y-2">
										<Label htmlFor="name" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
											{i18n.t("userModal.form.name")}
										</Label>
										<Field name="name">
											{({ field }) => (
												<Input 
													{...field} 
													placeholder="Digite o nome completo"
													className="h-10"
													style={{ 
														borderColor: touched.name && errors.name ? '#DC2626' : '#DDDDDD',
														fontSize: '16px'
													}}
													autoFocus
												/>
											)}
										</Field>
										{touched.name && errors.name && (
											<p className="text-xs text-red-600">{errors.name}</p>
										)}
									</div>

									<div className="flex flex-col space-y-2">
										<Label htmlFor="password" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
											{i18n.t("userModal.form.password")}
										</Label>
										<Field name="password">
											{({ field }) => (
												<Input 
													{...field} 
													type="password"
													placeholder="Digite a senha"
													className="h-10"
													style={{ 
														borderColor: touched.password && errors.password ? '#DC2626' : '#DDDDDD',
														fontSize: '16px'
													}}
												/>
											)}
										</Field>
										{touched.password && errors.password && (
											<p className="text-xs text-red-600">{errors.password}</p>
										)}
									</div>
								</div>

								{/* Email e Perfil */}
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div className="flex flex-col space-y-2">
										<Label htmlFor="email" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
											{i18n.t("userModal.form.email")}
										</Label>
										<Field name="email">
											{({ field }) => (
												<Input 
													{...field} 
													type="email"
													placeholder="usuario@exemplo.com"
													className="h-10"
													style={{ 
														borderColor: touched.email && errors.email ? '#DC2626' : '#DDDDDD',
														fontSize: '16px'
													}}
												/>
											)}
										</Field>
										{touched.email && errors.email && (
											<p className="text-xs text-red-600">{errors.email}</p>
										)}
									</div>

									<Can
										role={loggedInUser.profile}
										perform="user-modal:editProfile"
										yes={() => (
											<div className="flex flex-col space-y-2">
												<Label htmlFor="profile" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
													{i18n.t("userModal.form.profile")}
												</Label>
												<Select 
													value={values.profile} 
													onValueChange={(value) => setFieldValue('profile', value)}
												>
													<SelectTrigger 
														className="h-10"
														style={{ borderColor: '#DDDDDD', fontSize: '16px' }}
													>
														<SelectValue placeholder="Selecione o perfil" />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="admin">Admin</SelectItem>
														<SelectItem value="user">User</SelectItem>
													</SelectContent>
												</Select>
											</div>
										)}
									/>
								</div>

								{/* Filas */}
								<Can
									role={loggedInUser.profile}
									perform="user-modal:editQueues"
									yes={() => (
										<div className="flex flex-col space-y-2">
											<Label className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
												Filas de Atendimento
											</Label>
											<QueueSelect
												selectedQueueIds={selectedQueueIds}
												onChange={values => setSelectedQueueIds(values)}
											/>
										</div>
									)}
								/>
							</CardContent>

							{/* Actions */}
							<div className="flex gap-3 justify-end p-6 pt-0">
								<Button
									type="button"
									variant="outline"
									onClick={handleClose}
									disabled={isSubmitting}
									className="px-6 py-2 h-10"
									style={{
										borderColor: '#DDDDDD',
										color: '#5E5E5E',
										borderRadius: '100px',
										fontSize: '14px',
										fontWeight: '500'
									}}
								>
									{i18n.t("userModal.buttons.cancel")}
								</Button>
								<Button
									type="submit"
									disabled={isSubmitting}
									className="px-6 py-2 h-10"
									style={{
										backgroundColor: isSubmitting ? '#9A9A9A' : '#00142a',
										color: '#FFFFFF',
										borderRadius: '100px',
										fontSize: '14px',
										fontWeight: '500'
									}}
								>
									{isSubmitting ? (
										<div className="flex items-center gap-2">
											<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
											Salvando...
										</div>
									) : (
										userId
											? `${i18n.t("userModal.buttons.okEdit")}`
											: `${i18n.t("userModal.buttons.okAdd")}`
									)}
								</Button>
							</div>
						</Form>
					)}
				</Formik>
			</Card>
		</div>
	);
};

export default UserModal;

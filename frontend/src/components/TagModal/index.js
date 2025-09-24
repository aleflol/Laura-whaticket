import React, { useState, useEffect, useContext } from "react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";

// Shadcn/UI Components
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { 
  Dialog, 
  DialogHeader, 
  DialogTitle, 
  DialogClose, 
  DialogContent, 
  DialogFooter 
} from "../ui/dialog";

// Lucide React Icons
import { Palette, Loader2 } from "lucide-react";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";

// Helper function para validar cores hexadecimais
const isValidHexColor = (color) => {
	return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
};

const TagSchema = Yup.object().shape({
	name: Yup.string()
		.min(3, "Mensagem muito curta")
		.required("Obrigatório"),
	color: Yup.string()
		.matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Cor deve estar no formato hexadecimal")
		.required("Cor é obrigatória")
});

const TagModal = ({ open, onClose, tagId, reload }) => {
	const { user } = useContext(AuthContext);
	const [colorPickerModalOpen, setColorPickerModalOpen] = useState(false);

	const initialState = {
		name: "",
		color: "#1976d2"
	};

	const [tag, setTag] = useState(initialState);

	useEffect(() => {
		const fetchTag = async () => {
			try {
				if (!tagId) {
					setTag(initialState);
					return;
				}

				const { data } = await api.get(`/tags/${tagId}`);
				setTag(prevState => {
					return { 
						...prevState, 
						...data,
						color: data.color || '#1976d2'
					};
				});
			} catch (err) {
				toastError(err);
				setTag(initialState);
			}
		};

		fetchTag();
	}, [tagId, open]);

	const handleClose = () => {
		setTag(initialState);
		setColorPickerModalOpen(false);
		onClose();
	};

	const handleSaveTag = async values => {
		const tagData = { ...values, userId: user.id };
		try {
			if (tagId) {
				await api.put(`/tags/${tagId}`, tagData);
			} else {
				await api.post("/tags", tagData);
			}
			toast.success(i18n.t("tagModal.success"));
			if (typeof reload == 'function') {
				reload();
			}
		} catch (err) {
			toastError(err);
		}
		handleClose();
	};

	return (
		<Dialog open={open} onClose={handleClose}>
			<DialogHeader>
				<DialogTitle>
					{tagId ? i18n.t("tagModal.title.edit") : i18n.t("tagModal.title.add")}
				</DialogTitle>
				<DialogClose onClose={handleClose} />
			</DialogHeader>

			<Formik
				initialValues={tag}
				enableReinitialize={true}
				validationSchema={TagSchema}
				onSubmit={(values, actions) => {
					setTimeout(() => {
						handleSaveTag(values);
						actions.setSubmitting(false);
					}, 400);
				}}
			>
				{({ touched, errors, isSubmitting, values, setFieldValue }) => (
					<Form>
						<DialogContent>
							<div className="space-y-6">
								{/* Campo Nome */}
								<div className="space-y-2">
									<label 
										htmlFor="name" 
										className="text-sm font-medium"
										style={{ color: '#1E1E1E' }}
									>
										{i18n.t("tagModal.form.name")}
									</label>
									<Field name="name">
										{({ field }) => (
											<Input
												{...field}
												id="name"
												placeholder="Digite o nome da tag"
												onChange={(e) => {
													const value = e.target?.value || '';
													field.onChange(e);
													setTag(prev => ({ ...prev, name: value }));
												}}
												style={{
													borderColor: touched.name && errors.name ? '#DC2626' : '#DDDDDD',
													borderRadius: '8px',
													height: '44px',
													fontSize: '16px',
													backgroundColor: '#FFFFFF'
												}}
											/>
										)}
									</Field>
									{touched.name && errors.name && (
										<p className="text-sm" style={{ color: '#DC2626' }}>
											{errors.name}
										</p>
									)}
								</div>

								{/* Campo Cor */}
								<div className="space-y-2">
									<label 
										htmlFor="color" 
										className="text-sm font-medium"
										style={{ color: '#1E1E1E' }}
									>
										{i18n.t("tagModal.form.color")}
									</label>
									<div className="relative">
										<Field name="color">
											{({ field }) => (
												<div className="flex items-center gap-3">
													<div
														className="w-12 h-12 rounded-lg border-2 cursor-pointer flex items-center justify-center"
														style={{ 
															backgroundColor: values.color || '#1976d2',
															borderColor: '#DDDDDD'
														}}
														onClick={() => setColorPickerModalOpen(!colorPickerModalOpen)}
													>
														<Palette className="h-5 w-5 text-white" />
													</div>
													<Input
														{...field}
														id="color"
														type="text"
														value={values.color || '#1976d2'}
														onChange={(e) => {
															const value = e.target?.value || '#1976d2';
															field.onChange(e);
															setFieldValue('color', value);
															setTag(prev => ({ ...prev, color: value }));
														}}
														placeholder="#1976d2"
														className="flex-1"
														style={{
															borderColor: touched.color && errors.color ? '#DC2626' : '#DDDDDD',
															borderRadius: '8px',
															height: '44px',
															fontSize: '16px',
															backgroundColor: '#FFFFFF'
														}}
													/>
												</div>
											)}
										</Field>
									</div>
									{touched.color && errors.color && (
										<p className="text-sm" style={{ color: '#DC2626' }}>
											{errors.color}
										</p>
									)}

									{/* Color Picker */}
									{colorPickerModalOpen && (
										<div 
											className="mt-4 p-4 border rounded-lg"
											style={{ 
												borderColor: '#DDDDDD',
												backgroundColor: '#F9F9F9'
											}}
										>
											<h4 className="text-sm font-medium mb-3" style={{ color: '#1E1E1E' }}>
												Selecione uma cor
											</h4>
											<div className="grid grid-cols-8 gap-2">
												{[
													'#1976d2', '#2196f3', '#4caf50', '#ff9800',
													'#f44336', '#9c27b0', '#607d8b', '#795548',
													'#e91e63', '#3f51b5', '#009688', '#8bc34a',
													'#ffeb3b', '#ff5722', '#673ab7', '#ffc107'
												].map((color) => (
													<div
														key={color}
														className="w-8 h-8 rounded-md cursor-pointer border-2 hover:scale-110 transition-transform"
														style={{ 
															backgroundColor: color,
															borderColor: values.color === color ? '#1E1E1E' : 'transparent'
														}}
														onClick={() => {
															setFieldValue('color', color);
															setTag(prev => ({ ...prev, color }));
															setColorPickerModalOpen(false);
														}}
													/>
												))}
											</div>
											<div className="mt-4">
												<input
													type="color"
													value={values.color || '#1976d2'}
													onChange={(e) => {
														const value = e.target?.value || '#1976d2';
														setFieldValue('color', value);
														setTag(prev => ({ ...prev, color: value }));
													}}
													className="w-full h-10 rounded-lg border cursor-pointer"
													style={{ borderColor: '#DDDDDD' }}
												/>
											</div>
										</div>
									)}
								</div>
							</div>
						</DialogContent>

						<DialogFooter>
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
								{i18n.t("tagModal.buttons.cancel")}
							</Button>
							<Button
								type="submit"
								disabled={isSubmitting}
								className="px-6 py-2 h-10 relative"
								style={{
									backgroundColor: '#00142a',
									color: '#FFFFFF',
									borderRadius: '100px',
									fontSize: '14px',
									fontWeight: '500'
								}}
							>
								{isSubmitting && (
									<Loader2 className="h-4 w-4 mr-2 animate-spin" />
								)}
								{tagId
									? i18n.t("tagModal.buttons.okEdit")
									: i18n.t("tagModal.buttons.okAdd")}
							</Button>
						</DialogFooter>
					</Form>
				)}
			</Formik>
		</Dialog>
	);
};

export default TagModal;

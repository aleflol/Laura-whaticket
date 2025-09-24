import React, { useState, useEffect, useRef } from "react";

import * as Yup from "yup";
import { Formik, FieldArray, Form, Field } from "formik";
import { toast } from "react-toastify";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Trash2, Plus, Loader2 } from "lucide-react";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import toastError from "../../errors/toastError";

const ContactSchema = Yup.object().shape({
	name: Yup.string()
		.min(2, "Too Short!")
		.max(50, "Too Long!")
		.required("Required"),
	number: Yup.string().min(8, "Too Short!").max(50, "Too Long!"),
	email: Yup.string().email("Invalid email"),
});

const ContactModal = ({ open, onClose, contactId, initialValues, onSave }) => {
	const isMounted = useRef(true);

	const initialState = {
		name: "",
		number: "",
		email: "",
	};

	const [contact, setContact] = useState(initialState);

	useEffect(() => {
		return () => {
			isMounted.current = false;
		};
	}, []);

	useEffect(() => {
		const fetchContact = async () => {
			if (initialValues) {
				setContact(prevState => {
					return { ...prevState, ...initialValues };
				});
			}

			if (!contactId) return;

			try {
				const { data } = await api.get(`/contacts/${contactId}`);
				if (isMounted.current) {
					setContact(data);
				}
			} catch (err) {
				toastError(err);
			}
		};

		fetchContact();
	}, [contactId, open, initialValues]);

	const handleClose = () => {
		onClose();
		setContact(initialState);
	};

	const handleSaveContact = async values => {
		try {
			if (contactId) {
				await api.put(`/contacts/${contactId}`, values);
				handleClose();
			} else {
				const { data } = await api.post("/contacts", values);
				if (onSave) {
					onSave(data);
				}
				handleClose();
			}
			toast.success(i18n.t("contactModal.success"));
		} catch (err) {
			toastError(err);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onClose}>
			<DialogContent className="max-w-full w-full h-full max-h-full p-0 m-0 rounded-none">
				<DialogHeader className="p-6 pb-0">
					<DialogTitle className="text-[#00142a] text-xl font-semibold">
						{contactId
							? `${i18n.t("contactModal.title.edit")}`
							: `${i18n.t("contactModal.title.add")}`}
					</DialogTitle>
				</DialogHeader>
				<Formik
					initialValues={contact}
					enableReinitialize={true}
					validationSchema={ContactSchema}
					onSubmit={(values, actions) => {
						setTimeout(() => {
							handleSaveContact(values);
							actions.setSubmitting(false);
						}, 400);
					}}
				>
					{({ values, errors, touched, isSubmitting }) => (
						<Form className="flex flex-col h-full">
							<div className="space-y-4 px-6 py-4 flex-1 overflow-y-auto">
								<div>
									<h3 className="text-[#5E5E5E] text-sm font-medium mb-4">
										{i18n.t("contactModal.form.mainInfo")}
									</h3>
								</div>
								
								<div className="space-y-4">
									<div>
										<Label htmlFor="name" className="text-[#00142a] text-sm font-medium">
											{i18n.t("contactModal.form.name")}
										</Label>
										<Field name="name">
											{({ field }) => (
												<Input
													{...field}
													id="name"
													placeholder="Nome do contato"
													className={`mt-2 ${touched.name && errors.name ? 'border-red-500' : ''}`}
													autoFocus
												/>
											)}
										</Field>
										{touched.name && errors.name && (
											<p className="text-red-500 text-sm mt-1">{errors.name}</p>
										)}
									</div>

									<div>
										<Label htmlFor="number" className="text-[#00142a] text-sm font-medium">
											{i18n.t("contactModal.form.number")}
										</Label>
										<Field name="number">
											{({ field }) => (
												<Input
													{...field}
													id="number"
													placeholder="5513912344321"
													className={`mt-2 ${touched.number && errors.number ? 'border-red-500' : ''}`}
												/>
											)}
										</Field>
										{touched.number && errors.number && (
											<p className="text-red-500 text-sm mt-1">{errors.number}</p>
										)}
									</div>

									<div>
										<Label htmlFor="email" className="text-[#00142a] text-sm font-medium">
											{i18n.t("contactModal.form.email")}
										</Label>
										<Field name="email">
											{({ field }) => (
												<Input
													{...field}
													id="email"
													type="email"
													placeholder="email@exemplo.com"
													className={`mt-2 ${touched.email && errors.email ? 'border-red-500' : ''}`}
												/>
											)}
										</Field>
										{touched.email && errors.email && (
											<p className="text-red-500 text-sm mt-1">{errors.email}</p>
										)}
									</div>
								</div>

								<div>
									<h3 className="text-[#5E5E5E] text-sm font-medium mb-4">
										{i18n.t("contactModal.form.extraInfo")}
									</h3>

									<FieldArray name="extraInfo">
										{({ push, remove }) => (
											<div className="space-y-3">
												{values.extraInfo &&
													values.extraInfo.length > 0 &&
													values.extraInfo.map((info, index) => (
														<div
															key={`${index}-info`}
															className="flex items-center gap-3 p-3 bg-[#F9F9F9] rounded-lg"
														>
															<div className="flex-1">
																<Field name={`extraInfo[${index}].name`}>
																	{({ field }) => (
																		<Input
																			{...field}
																			placeholder="Nome"
																			className="mb-2"
																		/>
																	)}
																</Field>
															</div>
															<div className="flex-1">
																<Field name={`extraInfo[${index}].value`}>
																	{({ field }) => (
																		<Input
																			{...field}
																			placeholder="Valor"
																			className="mb-2"
																		/>
																	)}
																</Field>
															</div>
															<Button
																type="button"
																variant="outline"
																size="sm"
																onClick={() => remove(index)}
																className="shrink-0 w-10 h-10 p-0 border-red-300 text-red-500 hover:bg-red-50"
															>
																<Trash2 className="h-4 w-4" />
															</Button>
														</div>
													))}
												
												<Button
													type="button"
													variant="outline"
													onClick={() => push({ name: "", value: "" })}
													className="w-full border-[#b48032] text-[#b48032] hover:bg-[#FFF8E6] rounded-full"
												>
													<Plus className="h-4 w-4 mr-2" />
													{i18n.t("contactModal.buttons.addExtraInfo")}
												</Button>
											</div>
										)}
									</FieldArray>
								</div>
							</div>

							<DialogFooter className="flex gap-3 p-6 pt-0 border-t border-[#DDDDDD]">
								<Button
									type="button"
									variant="outline"
									onClick={handleClose}
									disabled={isSubmitting}
									className="border-[#DDDDDD] text-[#5E5E5E] hover:bg-[#F9F9F9] rounded-full"
								>
									{i18n.t("contactModal.buttons.cancel")}
								</Button>
								<Button
									type="submit"
									disabled={isSubmitting}
									className="bg-[#00142a] hover:bg-[#001020] text-white rounded-full min-w-[120px]"
								>
									{isSubmitting ? (
										<>
											<Loader2 className="h-4 w-4 mr-2 animate-spin" />
											Salvando...
										</>
									) : (
										contactId
											? `${i18n.t("contactModal.buttons.okEdit")}`
											: `${i18n.t("contactModal.buttons.okAdd")}`
									)}
								</Button>
							</DialogFooter>
						</Form>
					)}
				</Formik>
			</DialogContent>
		</Dialog>
	);
};

export default ContactModal;

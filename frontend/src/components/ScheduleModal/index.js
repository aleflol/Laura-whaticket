import React, { useState, useEffect, useContext } from "react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";
import { useHistory } from "react-router-dom";

// Shadcn/UI Components
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Dialog, DialogContent } from "../ui/dialog";

// Lucide React Icons
import { X, Save, User, MessageSquare, Calendar, Clock } from "lucide-react";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import Autocomplete from "@material-ui/lab/Autocomplete";
import moment from "moment"
import { AuthContext } from "../../context/Auth/AuthContext";
import { isArray, capitalize } from "lodash";

const ScheduleSchema = Yup.object().shape({
	body: Yup.string()
		.min(5, "Mensagem muito curta")
		.required("Obrigatório"),
	contactId: Yup.number().required("Obrigatório"),
	sendAt: Yup.string().required("Obrigatório")
});

const ScheduleModal = ({ open, onClose, scheduleId, contactId, cleanContact, reload }) => {
	const history = useHistory();
	const { user } = useContext(AuthContext);

	const initialState = {
		body: "",
		contactId: "",
		sendAt: moment().add(1, 'hour').format('YYYY-MM-DDTHH:mm'),
		sentAt: ""
	};

	const initialContact = {
		id: "",
		name: ""
	}

	const [schedule, setSchedule] = useState(initialState);
	const [currentContact, setCurrentContact] = useState(initialContact);
	const [contacts, setContacts] = useState([initialContact]);

	useEffect(() => {
		if (contactId && contacts.length) {
			const contact = contacts.find(c => c.id === contactId);
			if (contact) {
				setCurrentContact(contact);
			}
		}
	}, [contactId, contacts]);

	useEffect(() => {
		const { companyId } = user;
		if (open) {
			try {
				(async () => {
					const { data: contactList } = await api.get('/contacts/list', { params: { companyId: companyId } });
					let customList = contactList.map((c) => ({id: c.id, name: c.name}));
					if (isArray(customList)) {
						setContacts([{id: "", name: ""}, ...customList]);
					}
					if (contactId) {
						setSchedule(prevState => {
							return { ...prevState, contactId }
						});
					}

					if (!scheduleId) return;

					const { data } = await api.get(`/schedules/${scheduleId}`);
					setSchedule(prevState => {
						return { ...prevState, ...data, sendAt: moment(data.sendAt).format('YYYY-MM-DDTHH:mm') };
					});
					setCurrentContact(data.contact);
				})()
			} catch (err) {
				toastError(err);
			}
		}
	}, [scheduleId, contactId, open, user]);

	const handleClose = () => {
		onClose();
		setSchedule(initialState);
	};

	const handleSaveSchedule = async values => {
		const scheduleData = { ...values, userId: user.id };
		try {
			if (scheduleId) {
				await api.put(`/schedules/${scheduleId}`, scheduleData);
			} else {
				await api.post("/schedules", scheduleData);
			}
			toast.success(i18n.t("scheduleModal.success"));
			if (typeof reload == 'function') {
				reload();
			}
			if (contactId) {
				if (typeof cleanContact === 'function') {
					cleanContact();
					history.push('/schedules');
				}
			}
		} catch (err) {
			toastError(err);
		}
		setCurrentContact(initialContact);
		setSchedule(initialState);
		handleClose();
	};

	return (
		<Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
			<DialogContent className="max-w-full w-full h-full max-h-full p-0 m-0 rounded-none">
				<div className="flex justify-between items-center mb-4 p-6 pb-0">
					<h2 className="text-lg font-semibold text-[#00142a]">
						{schedule.status === 'ERRO' ? 'Erro de Envio' : `Mensagem ${capitalize(schedule.status)}`}
					</h2>
					<Button
						variant="ghost"
						size="sm"
						className="h-10 w-10 p-0 hover:bg-gray-100"
						onClick={handleClose}
					>
						<X className="h-5 w-5" />
					</Button>
				</div>

				<Formik
					initialValues={schedule}
					enableReinitialize={true}
					validationSchema={ScheduleSchema}
					onSubmit={(values, actions) => {
						setTimeout(() => {
							handleSaveSchedule(values);
							actions.setSubmitting(false);
						}, 400);
					}}
				>
					{({ touched, errors, isSubmitting, values, setFieldValue }) => (
						<Form className="space-y-3 px-6 flex-1 overflow-y-auto">
							<div>
								<label className="block text-sm font-medium text-[#00142a] mb-1">
									<User className="inline h-4 w-4 mr-2" />
									Contato
								</label>
								<Autocomplete
									fullWidth
									value={currentContact}
									options={contacts}
									onChange={(e, contact) => {
										const contactId = contact ? contact.id : '';
										setSchedule({ ...schedule, contactId });
										setCurrentContact(contact ? contact : initialContact);
										setFieldValue('contactId', contactId);
									}}
									getOptionLabel={(option) => option.name}
									getOptionSelected={(option, value) => {
										return value.id === option.id
									}}
									renderInput={(params) => (
										<Input 
											{...params} 
											placeholder="Selecione um contato"
											className="h-10 border-[#DDDDDD] focus:border-[#00142a]"
											style={{ borderRadius: "12px" }}
										/>
									)}
								/>
								{touched.contactId && errors.contactId && (
									<p className="text-red-500 text-sm mt-1">{errors.contactId}</p>
								)}
							</div>

							<div>
								<label className="block text-sm font-medium text-[#00142a] mb-1">
									<MessageSquare className="inline h-4 w-4 mr-2" />
									{i18n.t("scheduleModal.form.body")}
								</label>
								<Field name="body">
									{({ field }) => (
										<textarea
											{...field}
											rows={4}
											placeholder="Digite sua mensagem..."
											className="w-full p-2 border border-[#DDDDDD] rounded-lg focus:border-[#00142a] focus:outline-none resize-none"
											style={{ borderRadius: "12px" }}
										/>
									)}
								</Field>
								{touched.body && errors.body && (
									<p className="text-red-500 text-sm mt-1">{errors.body}</p>
								)}
							</div>

							<div>
								<label className="block text-sm font-medium text-[#00142a] mb-1">
									<Calendar className="inline h-4 w-4 mr-2" />
									{i18n.t("scheduleModal.form.sendAt")}
								</label>
								<Field name="sendAt">
									{({ field }) => (
										<Input
											{...field}
											type="datetime-local"
											className="h-10 border-[#DDDDDD] focus:border-[#00142a]"
											style={{ borderRadius: "12px" }}
										/>
									)}
								</Field>
								{touched.sendAt && errors.sendAt && (
									<p className="text-red-500 text-sm mt-1">{errors.sendAt}</p>
								)}
							</div>

							<div className="flex justify-end space-x-3 pt-3 px-6 pb-6 border-t border-[#DDDDDD]">
								<Button
									type="button"
									variant="outline"
									onClick={handleClose}
									disabled={isSubmitting}
									className="h-10 border-[#DDDDDD] text-[#5E5E5E] hover:bg-gray-50"
									style={{ borderRadius: "100px" }}
								>
									{i18n.t("scheduleModal.buttons.cancel")}
								</Button>
								
								{(schedule.sentAt === null || schedule.sentAt === "") && (
									<Button
										type="submit"
										disabled={isSubmitting}
										className="bg-[#00142a] hover:bg-[#001222] text-white h-10 px-6"
										style={{ borderRadius: "100px" }}
									>
										{isSubmitting ? (
											<>
												<Clock className="h-4 w-4 mr-2 animate-spin" />
												Enviando...
											</>
										) : (
											<>
												<Save className="h-4 w-4 mr-2" />
												{scheduleId
													? `${i18n.t("scheduleModal.buttons.okEdit")}`
													: `${i18n.t("scheduleModal.buttons.okAdd")}`}
											</>
										)}
									</Button>
								)}
							</div>
						</Form>
					)}
				</Formik>
			</DialogContent>
		</Dialog>
	);
};

export default ScheduleModal;
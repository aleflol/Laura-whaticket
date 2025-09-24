import React, { useState, useEffect, useContext } from 'react';
import PropType from 'prop-types'

// Shadcn/UI Components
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
import { Textarea } from "../ui/textarea";

// Lucide React Icons
import { MessageSquare, Loader2 } from "lucide-react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { i18n } from '../../translate/i18n';
import { AuthContext } from "../../context/Auth/AuthContext";

import { isNil, isObject, has, get } from 'lodash';

const MessageSchema = Yup.object().shape({
	shortcode: Yup.string()
		.min(3, "Too Short!")
		.max(50, "Too Long!")
		.required("Required"),
    message: Yup.string()
        .min(3, "Too Short!")
        .required("Required")
});

function QuickMessageDialog(props) {

    const initialMessage = {
        id: null,
        shortcode: '',
        message: ''
    };

    const { modalOpen, saveMessage, editMessage, onClose, messageSelected } = props;
    const [dialogOpen, setDialogOpen] = useState(false);
    const [message, setMessage] = useState(initialMessage);
    const [loading, setLoading] = useState(false);

    const { user } = useContext(AuthContext);

    useEffect(() => {
        verifyAndSetMessage()
        setDialogOpen(modalOpen)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modalOpen])

    useEffect(() => {
        verifyAndSetMessage()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [messageSelected])

    const messageSelectedIsValid = () => {
        return isObject(messageSelected) && has(messageSelected, 'id') && !isNil(get(messageSelected, 'id'))
    }

    const verifyAndSetMessage = () =>{
        if (messageSelectedIsValid()) {
            const { id, message, shortcode } = messageSelected
            setMessage({ id, message, shortcode })
        } else {
            setMessage(initialMessage)
        }
    }

    const handleClose = () => {
        onClose()
        setLoading(false)
    }

    const handleSave = async (values) => {
        if (messageSelectedIsValid()) {
            editMessage({
                ...messageSelected,
                ...values,
                userId: user.id
            });
        } else {
            saveMessage({
                ...values,
                userId: user.id
            });
        }
        handleClose()
    }

    return (
        <Dialog open={dialogOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-full w-full h-full max-h-full p-0 m-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="text-[#00142a] text-xl font-semibold flex items-center space-x-2">
                        <MessageSquare className="h-5 w-5" />
                        <span>Mensagem Rápida</span>
                    </DialogTitle>
                </DialogHeader>
                
                <Formik
                    initialValues={message}
                    enableReinitialize={true}
                    validationSchema={MessageSchema}
                    onSubmit={(values, actions) => {
                        setLoading(true)
                        setTimeout(() => {
                            handleSave(values);
                            actions.setSubmitting(false);
                        }, 400);
                    }}
                >
                    {({ touched, errors, isSubmitting }) => (
                        <Form className="flex flex-col h-full">
                            <div className="space-y-6 px-6 py-4 flex-1 overflow-y-auto">
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="shortcode" className="text-[#00142a] text-sm font-medium">
                                            {i18n.t("quickMessages.dialog.shortcode")}
                                        </Label>
                                        <Field name="shortcode">
                                            {({ field }) => (
                                                <Input
                                                    {...field}
                                                    id="shortcode"
                                                    placeholder="Digite o atalho (ex: saudacao)"
                                                    className={`mt-2 ${touched.shortcode && errors.shortcode ? 'border-red-500' : ''}`}
                                                    autoFocus
                                                />
                                            )}
                                        </Field>
                                        {touched.shortcode && errors.shortcode && (
                                            <p className="text-red-500 text-sm mt-1">{errors.shortcode}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Label htmlFor="message" className="text-[#00142a] text-sm font-medium">
                                            {i18n.t("quickMessages.dialog.message")}
                                        </Label>
                                        <Field name="message">
                                            {({ field }) => (
                                                <Textarea
                                                    {...field}
                                                    id="message"
                                                    rows={6}
                                                    placeholder="Digite a mensagem que será enviada..."
                                                    className={`mt-2 resize-none ${touched.message && errors.message ? 'border-red-500' : ''}`}
                                                />
                                            )}
                                        </Field>
                                        {touched.message && errors.message && (
                                            <p className="text-red-500 text-sm mt-1">{errors.message}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <DialogFooter className="flex gap-3 p-6 pt-3 border-t border-[#DDDDDD]">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleClose}
                                    disabled={loading || isSubmitting}
                                    className="border-[#DDDDDD] text-[#5E5E5E] hover:bg-[#F9F9F9] rounded-[100px]"
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading || isSubmitting}
                                    className="bg-[#00142a] hover:bg-[#001020] text-white rounded-[100px] min-w-[120px]"
                                >
                                    {loading || isSubmitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Salvando...
                                        </>
                                    ) : (
                                        'Salvar'
                                    )}
                                </Button>
                            </DialogFooter>
                        </Form>
                    )}
                </Formik>
            </DialogContent>
        </Dialog>
    )
}

QuickMessageDialog.propType = {
    modalOpen: PropType.bool,
    onClose: PropType.func
}

export default QuickMessageDialog;
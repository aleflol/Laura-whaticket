import React, { useState, useEffect, useRef } from "react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";
import { X, Paperclip, Trash2, Loader2 } from "lucide-react";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

import { i18n } from "../../translate/i18n";
import { head } from "lodash";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import ConfirmationModal from "../ConfirmationModal";

const AnnouncementSchema = Yup.object().shape({
  title: Yup.string().required("Obrigatório"),
  text: Yup.string().required("Obrigatório"),
});

const AnnouncementModal = ({ open, onClose, announcementId, reload }) => {

  const initialState = {
    title: "",
    text: "",
    priority: 3,
    status: true,
  };

  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [announcement, setAnnouncement] = useState(initialState);
  const [attachment, setAttachment] = useState(null);
  const attachmentFile = useRef(null);

  useEffect(() => {
    try {
      (async () => {
        if (!announcementId) return;

        const { data } = await api.get(`/announcements/${announcementId}`);
        setAnnouncement((prevState) => {
          return { ...prevState, ...data };
        });
      })();
    } catch (err) {
      toastError(err);
    }
  }, [announcementId, open]);

  const handleClose = () => {
    setAnnouncement(initialState);
    setAttachment(null);
    onClose();
  };

  const handleAttachmentFile = (e) => {
    const file = head(e.target.files);
    if (file) {
      setAttachment(file);
    }
  };

  const handleSaveAnnouncement = async (values) => {
    const announcementData = { ...values };
    try {
      if (announcementId) {
        await api.put(`/announcements/${announcementId}`, announcementData);
        if (attachment != null) {
          const formData = new FormData();
          formData.append("file", attachment);
          await api.post(
            `/announcements/${announcementId}/media-upload`,
            formData
          );
        }
      } else {
        const { data } = await api.post("/announcements", announcementData);
        if (attachment != null) {
          const formData = new FormData();
          formData.append("file", attachment);
          await api.post(`/announcements/${data.id}/media-upload`, formData);
        }
      }
      toast.success(i18n.t("announcements.toasts.success"));
      if (typeof reload == "function") {
        reload();
      }
    } catch (err) {
      toastError(err);
    }
    handleClose();
  };

  const deleteMedia = async () => {
    if (attachment) {
      setAttachment(null);
      attachmentFile.current.value = null;
    }

    if (announcement.mediaPath) {
      await api.delete(`/announcements/${announcement.id}/media-upload`);
      setAnnouncement((prev) => ({
        ...prev,
        mediaPath: null,
      }));
      toast.success(i18n.t("announcements.toasts.deleted"));
      if (typeof reload == "function") {
        reload();
      }
    }
  };

  return (
    <>
      <ConfirmationModal
        title={i18n.t("announcements.confirmationModal.deleteTitle")}
        open={confirmationOpen}
        onClose={() => setConfirmationOpen(false)}
        onConfirm={deleteMedia}
      >
        {i18n.t("announcements.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      
      {/* Custom Modal Overlay */}
      {open && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={handleClose}
        >
          <div 
            className="relative w-full max-w-lg mx-4"
            onClick={(e) => e.stopPropagation()}
            style={{ maxHeight: '80vh' }}
          >
            <div 
              className="relative rounded-lg shadow-xl overflow-hidden flex flex-col"
              style={{ backgroundColor: '#FFFFFF', border: '1px solid #DDDDDD', maxHeight: '80vh' }}
            >
              {/* Modal Header */}
              <div 
                className="flex items-center justify-between p-4 border-b flex-shrink-0"
                style={{ borderColor: '#DDDDDD' }}
              >
                <h2 
                  className="text-lg font-semibold"
                  style={{ color: '#00142a' }}
                >
                  {announcementId
                    ? `${i18n.t("announcements.dialog.edit")}`
                    : `${i18n.t("announcements.dialog.add")}`}
                </h2>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                  type="button"
                >
                  <X className="h-4 w-4" style={{ color: '#5E5E5E' }} />
                </button>
              </div>
              
              {/* Hidden File Input */}
              <input
                type="file"
                accept=".png,.jpg,.jpeg"
                ref={attachmentFile}
                onChange={(e) => handleAttachmentFile(e)}
                className="hidden"
              />
              
              {/* Modal Content */}
              <Formik
                initialValues={announcement}
                enableReinitialize={true}
                validationSchema={AnnouncementSchema}
                onSubmit={(values, actions) => {
                  setTimeout(() => {
                    handleSaveAnnouncement(values);
                    actions.setSubmitting(false);
                  }, 400);
                }}
              >
                {({ touched, errors, isSubmitting, values, setFieldValue }) => (
                  <Form>
                    <div className="p-4 space-y-4 overflow-y-auto flex-1">
                      {/* Title Field */}
                      <div className="space-y-1.5">
                        <label 
                          className="text-sm font-medium"
                          style={{ color: '#1E1E1E' }}
                        >
                          {i18n.t("announcements.dialog.form.title")}
                        </label>
                        <Field name="title">
                          {({ field }) => (
                            <Input
                              {...field}
                              placeholder="Digite o título do anúncio"
                              className={`${touched.title && errors.title ? 'border-red-500' : ''}`}
                              style={{
                                borderColor: touched.title && errors.title ? '#EF4444' : '#DDDDDD',
                                borderRadius: '6px',
                                padding: '10px 12px',
                                fontSize: '14px',
                                height: '40px'
                              }}
                            />
                          )}
                        </Field>
                        {touched.title && errors.title && (
                          <p className="text-xs text-red-500">{errors.title}</p>
                        )}
                      </div>

                      {/* Text Field */}
                      <div className="space-y-1.5">
                        <label 
                          className="text-sm font-medium"
                          style={{ color: '#1E1E1E' }}
                        >
                          {i18n.t("announcements.dialog.form.text")}
                        </label>
                        <Field name="text">
                          {({ field }) => (
                            <Textarea
                              {...field}
                              placeholder="Digite o conteúdo do anúncio"
                              rows={5}
                              className={`${touched.text && errors.text ? 'border-red-500' : ''}`}
                              style={{
                                borderColor: touched.text && errors.text ? '#EF4444' : '#DDDDDD',
                                borderRadius: '6px',
                                padding: '10px 12px',
                                fontSize: '14px',
                                resize: 'vertical',
                                minHeight: '120px'
                              }}
                            />
                          )}
                        </Field>
                        {touched.text && errors.text && (
                          <p className="text-xs text-red-500">{errors.text}</p>
                        )}
                      </div>

                      {/* Status Field */}
                      <div className="space-y-1.5">
                        <label 
                          className="text-sm font-medium"
                          style={{ color: '#1E1E1E' }}
                        >
                          {i18n.t("announcements.dialog.form.status")}
                        </label>
                        <Field name="status">
                          {({ field }) => (
                            <Select 
                              onValueChange={(value) => setFieldValue('status', value === 'true')}
                              value={field.value.toString()}
                            >
                              <SelectTrigger
                                style={{
                                  borderColor: '#DDDDDD',
                                  borderRadius: '6px',
                                  padding: '10px 12px',
                                  fontSize: '14px',
                                  height: '40px'
                                }}
                              >
                                <SelectValue placeholder="Selecione o status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="true">Ativo</SelectItem>
                                <SelectItem value="false">Inativo</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </Field>
                      </div>

                      {/* Priority Field */}
                      <div className="space-y-1.5">
                        <label 
                          className="text-sm font-medium"
                          style={{ color: '#1E1E1E' }}
                        >
                          {i18n.t("announcements.dialog.form.priority")}
                        </label>
                        <Field name="priority">
                          {({ field }) => (
                            <Select 
                              onValueChange={(value) => setFieldValue('priority', parseInt(value))}
                              value={field.value.toString()}
                            >
                              <SelectTrigger
                                style={{
                                  borderColor: '#DDDDDD',
                                  borderRadius: '6px',
                                  padding: '10px 12px',
                                  fontSize: '14px',
                                  height: '40px'
                                }}
                              >
                                <SelectValue placeholder="Selecione a prioridade" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">Alta</SelectItem>
                                <SelectItem value="2">Média</SelectItem>
                                <SelectItem value="3">Baixa</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </Field>
                      </div>

                      {/* Attachment Display */}
                      {(announcement.mediaPath || attachment) && (
                        <div 
                          className="flex items-center gap-3 p-3 rounded-lg"
                          style={{ backgroundColor: '#F9F9F9', border: '1px solid #DDDDDD' }}
                        >
                          <Paperclip className="h-4 w-4" style={{ color: '#5E5E5E' }} />
                          <span 
                            className="flex-1 text-sm font-medium"
                            style={{ color: '#1E1E1E' }}
                          >
                            {attachment ? attachment.name : announcement.mediaName}
                          </span>
                          <button
                            onClick={() => setConfirmationOpen(true)}
                            className="p-1.5 rounded-full hover:bg-red-50 transition-colors"
                            type="button"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Modal Actions */}
                    <div 
                      className="flex items-center justify-end gap-3 p-4 border-t flex-shrink-0"
                      style={{ borderColor: '#DDDDDD' }}
                    >
                      {!attachment && !announcement.mediaPath && (
                        <Button
                          onClick={() => attachmentFile.current.click()}
                          disabled={isSubmitting}
                          type="button"
                          variant="outline"
                          className="px-4 py-2 h-10"
                          style={{
                            borderColor: '#DDDDDD',
                            color: '#5E5E5E',
                            borderRadius: '100px',
                            fontSize: '14px',
                            fontWeight: '500'
                          }}
                        >
                          <Paperclip className="h-4 w-4 mr-2" />
                          {i18n.t("announcements.dialog.buttons.attach")}
                        </Button>
                      )}
                      
                      <Button
                        onClick={handleClose}
                        disabled={isSubmitting}
                        type="button"
                        variant="outline"
                        className="px-4 py-2 h-10"
                        style={{
                          borderColor: '#DDDDDD',
                          color: '#5E5E5E',
                          borderRadius: '100px',
                          fontSize: '14px',
                          fontWeight: '500'
                        }}
                      >
                        {i18n.t("announcements.dialog.buttons.cancel")}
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
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Salvando...
                          </>
                        ) : (
                          announcementId
                            ? i18n.t("announcements.dialog.buttons.edit")
                            : i18n.t("announcements.dialog.buttons.add")
                        )}
                      </Button>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AnnouncementModal;

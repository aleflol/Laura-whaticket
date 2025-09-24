import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Plus, Palette, X } from "lucide-react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import ColorPicker from "../ColorPicker";
import { QueueOptions } from "../QueueOptions";
import SchedulesForm from "../SchedulesForm";

const QueueSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, "Too Short!")
    .max(50, "Too Long!")
    .required("Required"),
  color: Yup.string().min(3, "Too Short!").max(9, "Too Long!").required(),
  greetingMessage: Yup.string(),
});

const QueueModal = ({ open, onClose, queueId }) => {
  const initialState = {
    name: "",
    color: "",
    greetingMessage: "",
    outOfHoursMessage: "",
  };

  const [colorPickerModalOpen, setColorPickerModalOpen] = useState(false);
  const [queue, setQueue] = useState(initialState);
  const [tab, setTab] = useState(0);
  const [schedulesEnabled, setSchedulesEnabled] = useState(false);
  const greetingRef = useRef();

  const [schedules, setSchedules] = useState([
    { weekday: "Segunda-feira",weekdayEn: "monday",startTime: "08:00",endTime: "18:00",},
    { weekday: "Terça-feira",weekdayEn: "tuesday",startTime: "08:00",endTime: "18:00",},
    { weekday: "Quarta-feira",weekdayEn: "wednesday",startTime: "08:00",endTime: "18:00",},
    { weekday: "Quinta-feira",weekdayEn: "thursday",startTime: "08:00",endTime: "18:00",},
    { weekday: "Sexta-feira", weekdayEn: "friday",startTime: "08:00",endTime: "18:00",},
    { weekday: "Sábado", weekdayEn: "saturday",startTime: "08:00",endTime: "12:00",},
    { weekday: "Domingo", weekdayEn: "sunday",startTime: "00:00",endTime: "00:00",},
  ]);

  useEffect(() => {
    api.get(`/settings`).then(({ data }) => {
      if (Array.isArray(data)) {
        const scheduleType = data.find((d) => d.key === "scheduleType");
        if (scheduleType) {
          setSchedulesEnabled(scheduleType.value === "queue");
        }
      }
    });
  }, []);

  useEffect(() => {
    (async () => {
      if (!queueId) return;
      try {
        const { data } = await api.get(`/queue/${queueId}`);
        setQueue((prevState) => {
          return { ...prevState, ...data };
        });
        setSchedules(data.schedules);
      } catch (err) {
        toastError(err);
      }
    })();

    return () => {
      setQueue({
        name: "",
        color: "",
        greetingMessage: "",
      });
    };
  }, [queueId, open]);

  const handleClose = () => {
    onClose();
    setQueue(initialState);
  };

  const handleSaveQueue = async (values) => {
    try {
      if (queueId) {
        await api.put(`/queue/${queueId}`, { ...values, schedules });
      } else {
        await api.post("/queue", { ...values, schedules });
      }
      toast.success("Queue saved successfully");
      handleClose();
    } catch (err) {
      toastError(err);
    }
  };

  const handleSaveSchedules = async (values) => {
    toast.success("Clique em salvar para registar as alterações");
    setSchedules(values);
    setTab(0);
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
        className="relative w-full max-w-2xl mx-4 bg-white shadow-2xl max-h-[90vh] overflow-y-auto"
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
                {queueId ? (
                  <MessageSquare className="h-6 w-6" style={{ color: '#00142a' }} />
                ) : (
                  <Plus className="h-6 w-6" style={{ color: '#00142a' }} />
                )}
              </div>
              <div>
                <CardTitle className="text-lg font-bold" style={{ color: '#00142a' }}>
                  {queueId
                    ? `${i18n.t("queueModal.title.edit")}`
                    : `${i18n.t("queueModal.title.add")}`}
                </CardTitle>
                <CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
                  {queueId ? 'Edite as informações da fila' : 'Crie uma nova fila de atendimento'}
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

        {/* Tabs */}
        <div className="flex border-b" style={{ borderColor: '#DDDDDD' }}>
          <button
            onClick={() => setTab(0)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === 0 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            style={{ 
              borderBottomColor: tab === 0 ? '#00142a' : 'transparent',
              color: tab === 0 ? '#00142a' : '#5E5E5E'
            }}
          >
            Dados da Fila
          </button>
          {schedulesEnabled && (
            <button
              onClick={() => setTab(1)}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === 1 
                  ? 'border-blue-600 text-blue-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              style={{ 
                borderBottomColor: tab === 1 ? '#00142a' : 'transparent',
                color: tab === 1 ? '#00142a' : '#5E5E5E'
              }}
            >
              Horários de Atendimento
            </button>
          )}
        </div>

        {tab === 0 && (
          <Formik
            initialValues={queue}
            enableReinitialize={true}
            validationSchema={QueueSchema}
            onSubmit={(values, actions) => {
              setTimeout(() => {
                handleSaveQueue(values);
                actions.setSubmitting(false);
              }, 400);
            }}
          >
            {({ touched, errors, isSubmitting, values, setFieldValue }) => (
              <Form>
                <CardContent className="p-6 space-y-4">
                  {/* Nome da Fila */}
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="name" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("queueModal.form.name")}
                    </Label>
                    <Field name="name">
                      {({ field }) => (
                        <Input 
                          {...field} 
                          placeholder="Digite o nome da fila"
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

                  {/* Cor da Fila */}
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="color" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("queueModal.form.color")}
                    </Label>
                    <div className="flex gap-3 items-center">
                      <Field name="color">
                        {({ field }) => (
                          <Input 
                            {...field} 
                            placeholder="#000000"
                            className="h-10 flex-1"
                            onFocus={() => {
                              setColorPickerModalOpen(true);
                              if (greetingRef.current) greetingRef.current.focus();
                            }}
                            style={{ 
                              borderColor: touched.color && errors.color ? '#DC2626' : '#DDDDDD',
                              fontSize: '16px'
                            }}
                          />
                        )}
                      </Field>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-10 h-10 rounded-lg border-2 border-gray-200 cursor-pointer hover:scale-105 transition-transform"
                          style={{ backgroundColor: values.color || '#000000' }}
                          onClick={() => setColorPickerModalOpen(true)}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setColorPickerModalOpen(true)}
                          className="h-10 w-10 p-0"
                          style={{ borderColor: '#DDDDDD' }}
                        >
                          <Palette className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {touched.color && errors.color && (
                      <p className="text-xs text-red-600">{errors.color}</p>
                    )}
                  </div>

                  <ColorPicker
                    open={colorPickerModalOpen}
                    handleClose={() => setColorPickerModalOpen(false)}
                    onChange={(color) => {
                      setFieldValue('color', color);
                      setQueue(prev => ({ ...prev, color }));
                    }}
                  />

                  {/* Mensagem de Saudação */}
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="greetingMessage" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("queueModal.form.greetingMessage")}
                    </Label>
                    <Field name="greetingMessage">
                      {({ field }) => (
                        <Textarea 
                          {...field} 
                          ref={greetingRef}
                          placeholder="Digite a mensagem de saudação que será enviada quando o usuário for direcionado para esta fila..."
                          className="min-h-[120px]"
                          style={{ 
                            borderColor: touched.greetingMessage && errors.greetingMessage ? '#DC2626' : '#DDDDDD',
                            fontSize: '16px'
                          }}
                        />
                      )}
                    </Field>
                    {touched.greetingMessage && errors.greetingMessage && (
                      <p className="text-xs text-red-600">{errors.greetingMessage}</p>
                    )}
                  </div>

                  {/* Mensagem Fora do Horário */}
                  {schedulesEnabled && (
                    <div className="flex flex-col space-y-1.5">
                      <Label htmlFor="outOfHoursMessage" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                        {i18n.t("queueModal.form.outOfHoursMessage")}
                      </Label>
                      <Field name="outOfHoursMessage">
                        {({ field }) => (
                          <Textarea 
                            {...field} 
                            placeholder="Digite a mensagem que será enviada fora do horário de atendimento..."
                            className="min-h-[120px]"
                            style={{ 
                              borderColor: touched.outOfHoursMessage && errors.outOfHoursMessage ? '#DC2626' : '#DDDDDD',
                              fontSize: '16px'
                            }}
                          />
                        )}
                      </Field>
                      {touched.outOfHoursMessage && errors.outOfHoursMessage && (
                        <p className="text-xs text-red-600">{errors.outOfHoursMessage}</p>
                      )}
                    </div>
                  )}

                  {/* Opções da Fila */}
                  <div className="pt-2 border-t" style={{ borderColor: '#DDDDDD' }}>
                    <QueueOptions queueId={queueId} />
                  </div>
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
                    {i18n.t("queueModal.buttons.cancel")}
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
                      queueId
                        ? `${i18n.t("queueModal.buttons.okEdit")}`
                        : `${i18n.t("queueModal.buttons.okAdd")}`
                    )}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        )}

        {tab === 1 && (
          <div className="p-6">
            <SchedulesForm
              loading={false}
              onSubmit={handleSaveSchedules}
              initialValues={schedules}
              labelSaveButton="Adicionar"
            />
          </div>
        )}
      </Card>
    </div>
  );
};

export default QueueModal;

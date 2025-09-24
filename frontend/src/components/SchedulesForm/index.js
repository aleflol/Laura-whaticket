import React, { useState, useEffect } from "react";
import { Formik, Form, FastField, FieldArray } from "formik";
import { isArray } from "lodash";
import NumberFormat from "react-number-format";

// Shadcn/UI Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";

function SchedulesForm(props) {
  const { initialValues, onSubmit, loading, labelSaveButton } = props;

  const [schedules, setSchedules] = useState([
    { weekday: "Segunda-feira", weekdayEn: "monday", startTime: "", endTime: "", },
    { weekday: "Terça-feira", weekdayEn: "tuesday", startTime: "", endTime: "", },
    { weekday: "Quarta-feira", weekdayEn: "wednesday", startTime: "", endTime: "", },
    { weekday: "Quinta-feira", weekdayEn: "thursday", startTime: "", endTime: "", },
    { weekday: "Sexta-feira", weekdayEn: "friday", startTime: "", endTime: "" },
    { weekday: "Sábado", weekdayEn: "saturday", startTime: "", endTime: "" },
    { weekday: "Domingo", weekdayEn: "sunday", startTime: "", endTime: "" },
  ]);

  useEffect(() => {
    if (isArray(initialValues) && initialValues.length > 0) {
      setSchedules(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValues]);

  const handleSubmit = (data) => {
    onSubmit(data);
  };

  return (
    <Card 
      className="bg-white shadow-sm" 
      style={{ border: '1px solid #DDDDDD', borderRadius: '12px' }}
    >
      <CardHeader 
        className="pb-4"
        style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}
      >
        <CardTitle 
          className="text-lg font-semibold" 
          style={{ color: '#1E1E1E' }}
        >
          Horários de Atendimento
        </CardTitle>
        <CardDescription 
          className="text-sm" 
          style={{ color: '#5E5E5E' }}
        >
          Configure os horários de funcionamento por dia da semana
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <Formik
          enableReinitialize
          initialValues={{ schedules }}
          onSubmit={({ schedules }) =>
            setTimeout(() => {
              handleSubmit(schedules);
            }, 500)
          }
        >
          {({ values }) => (
            <Form className="w-full">
              <FieldArray
                name="schedules"
                render={(arrayHelpers) => (
                  <div className="space-y-4">
                    {values.schedules.map((item, index) => {
                      return (
                        <div 
                          key={index}
                          className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg"
                          style={{ backgroundColor: '#F9F9F9', border: '1px solid #ECECEC' }}
                        >
                          {/* Dia da Semana */}
                          <div className="space-y-2">
                            <Label htmlFor={`schedules[${index}].weekday`}>
                              Dia da Semana
                            </Label>
                            <FastField
                              name={`schedules[${index}].weekday`}
                            >
                              {({ field }) => (
                                <Input
                                  {...field}
                                  disabled
                                  className="bg-gray-100"
                                  style={{ backgroundColor: '#ECECEC', color: '#5E5E5E' }}
                                />
                              )}
                            </FastField>
                          </div>

                          {/* Hora Inicial */}
                          <div className="space-y-2">
                            <Label htmlFor={`schedules[${index}].startTime`}>
                              Hora Inicial
                            </Label>
                            <FastField
                              name={`schedules[${index}].startTime`}
                            >
                              {({ field }) => (
                                <NumberFormat
                                  {...field}
                                  customInput={Input}
                                  format="##:##"
                                  placeholder="00:00"
                                  mask="_"
                                />
                              )}
                            </FastField>
                          </div>

                          {/* Hora Final */}
                          <div className="space-y-2">
                            <Label htmlFor={`schedules[${index}].endTime`}>
                              Hora Final
                            </Label>
                            <FastField
                              name={`schedules[${index}].endTime`}
                            >
                              {({ field }) => (
                                <NumberFormat
                                  {...field}
                                  customInput={Input}
                                  format="##:##"
                                  placeholder="00:00"
                                  mask="_"
                                />
                              )}
                            </FastField>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              ></FieldArray>
              
              <div className="flex justify-center mt-6">
                <Button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-2"
                  style={{
                    backgroundColor: loading ? '#9A9A9A' : '#00142a',
                    color: '#FFFFFF',
                    borderRadius: '100px'
                  }}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Salvando...
                    </div>
                  ) : (
                    labelSaveButton ?? "Salvar"
                  )}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}

export default SchedulesForm;

import React, { useState, useEffect, useContext } from "react";

import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";

import { i18n } from "../../translate/i18n";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import QueueSelectCustom from "../QueueSelectCustom";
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

const ModalUsers = ({ open, onClose, userId, companyId }) => {
  const initialState = {
    name: "",
    email: "",
    password: "",
    profile: "user",
  };

  const { user: loggedInUser } = useContext(AuthContext);

  const [user, setUser] = useState(initialState);
  const [selectedQueueIds, setSelectedQueueIds] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;
      if (open) {
        try {
          const { data } = await api.get(`/users/${userId}`);
          setUser((prevState) => {
            return { ...prevState, ...data };
          });
          const userQueueIds = data.queues?.map((queue) => queue.id);
          setSelectedQueueIds(userQueueIds);
        } catch (err) {
          toastError(err);
        }
      }
    };

    fetchUser();
  }, [userId, open]);

  const handleClose = () => {
    onClose();
    setUser(initialState);
    setSelectedQueueIds([]);
  };

  const handleSaveUser = async (values) => {
    const userData = { ...values, companyId, queueIds: selectedQueueIds };
    setIsSubmitting(true);
    try {
      if (userId) {
        await api.put(`/users/${userId}`, userData);
      } else {
        await api.post("/users", userData);
      }
      toast.success(i18n.t("userModal.success"));
      handleClose();
    } catch (err) {
      toastError(err);
    }
    setIsSubmitting(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card 
        className="w-full max-w-2xl mx-auto bg-white" 
        style={{ 
          borderRadius: '12px', 
          maxHeight: '90vh', 
          overflow: 'auto',
          backgroundColor: '#FFFFFF',
          border: '1px solid #DDDDDD'
        }}
      >
        <CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
          <CardTitle className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
            {userId ? i18n.t("userModal.title.edit") : i18n.t("userModal.title.add")}
          </CardTitle>
          <CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
            {userId ? 'Edite os dados do usuário' : 'Cadastre um novo usuário no sistema'}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-6 bg-white" style={{ backgroundColor: '#FFFFFF' }}>
          <Formik
            initialValues={user}
            enableReinitialize={true}
            validationSchema={UserSchema}
            onSubmit={(values) => {
              handleSaveUser(values);
            }}
          >
            {({ values, errors, touched, setFieldValue }) => (
              <Form className="w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="name" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("userModal.form.name")}
                    </Label>
                    <Field name="name">
                      {({ field }) => (
                        <Input 
                          {...field} 
                          placeholder="Digite o nome do usuário" 
                          className="h-10"
                          style={{
                            borderColor: touched.name && errors.name ? '#F96060' : '#DDDDDD'
                          }}
                        />
                      )}
                    </Field>
                    {touched.name && errors.name && (
                      <span className="text-xs" style={{ color: '#F96060' }}>{errors.name}</span>
                    )}
                  </div>

                  <div className="flex flex-col space-y-3">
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
                            borderColor: touched.password && errors.password ? '#F96060' : '#DDDDDD'
                          }}
                        />
                      )}
                    </Field>
                    {touched.password && errors.password && (
                      <span className="text-xs" style={{ color: '#F96060' }}>{errors.password}</span>
                    )}
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="email" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("userModal.form.email")}
                    </Label>
                    <Field name="email">
                      {({ field }) => (
                        <Input 
                          {...field} 
                          type="email"
                          placeholder="email@exemplo.com" 
                          className="h-10"
                          style={{
                            borderColor: touched.email && errors.email ? '#F96060' : '#DDDDDD'
                          }}
                        />
                      )}
                    </Field>
                    {touched.email && errors.email && (
                      <span className="text-xs" style={{ color: '#F96060' }}>{errors.email}</span>
                    )}
                  </div>

                  <Can
                    role={loggedInUser.profile}
                    perform="user-modal:editProfile"
                    yes={() => (
                      <div className="flex flex-col space-y-3">
                        <Label htmlFor="profile" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                          {i18n.t("userModal.form.profile")}
                        </Label>
                        <Select 
                          value={values.profile} 
                          onValueChange={(value) => setFieldValue('profile', value)}
                        >
                          <SelectTrigger className="h-10">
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

                <Can
                  role={loggedInUser.profile}
                  perform="user-modal:editQueues"
                  yes={() => (
                    <div className="mb-6">
                      <QueueSelectCustom
                        companyId={companyId}
                        selectedQueueIds={selectedQueueIds}
                        onChange={(values) => setSelectedQueueIds(values)}
                      />
                    </div>
                  )}
                />

                <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: '#DDDDDD' }}>
                  <Button
                    type="button"
                    onClick={handleClose}
                    variant="outline"
                    className="px-6 py-2"
                    disabled={isSubmitting}
                    style={{
                      borderColor: '#DDDDDD',
                      color: '#5E5E5E',
                      borderRadius: '100px'
                    }}
                  >
                    {i18n.t("userModal.buttons.cancel")}
                  </Button>
                  
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2"
                    style={{
                      backgroundColor: isSubmitting ? '#9A9A9A' : '#00142a',
                      color: '#FFFFFF',
                      borderRadius: '100px'
                    }}
                  >
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Salvando...
                      </div>
                    ) : (
                      userId ? i18n.t("userModal.buttons.okEdit") : i18n.t("userModal.buttons.okAdd")
                    )}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    </div>
  );
};

export default ModalUsers;

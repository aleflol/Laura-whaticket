import React, { useState } from "react";
import axios from "axios";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Button } from "../../components/ui/button";
import { Textarea } from "../../components/ui/textarea";

import { i18n } from "../../translate/i18n";
import { Field, Form, Formik } from "formik";
import toastError from "../../errors/toastError";
import { toast } from "react-toastify";

const MessagesAPI = () => {
  const [formMessageTextData,] = useState({ token: '',number: '', body: '' })
  const [formMessageMediaData,] = useState({ token: '', number: '', medias: '' })
  const [file, setFile] = useState({})

  const getEndpoint = () => {
    return process.env.REACT_APP_BACKEND_URL + '/api/messages/send'
  }

  const handleSendTextMessage = async (values) => {
    const { number, body } = values;
    const data = { number, body };
    var options = {
      method: 'POST',
      url: `${process.env.REACT_APP_BACKEND_URL}/api/messages/send`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${values.token}`
      },
      data
    };
    
    axios.request(options).then(function (response) {
      toast.success('Mensagem enviada com sucesso');
    }).catch(function (error) {
      toastError(error);
    });    
  }

  const handleSendMediaMessage = async (values) => { 
    try {
      const firstFile =  file[0];
      const data = new FormData();
      data.append('number', values.number);
      data.append('body', firstFile.name);
      data.append('medias', firstFile);
      var options = {
        method: 'POST',
        url: `${process.env.REACT_APP_BACKEND_URL}/api/messages/send`,
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${values.token}`
        },
        data
      };
      
      axios.request(options).then(function (response) {
        toast.success('Mensagem enviada com sucesso');
      }).catch(function (error) {
        toastError(error);
      });      
    } catch (err) {
      toastError(err);
    }
  }

  const renderFormMessageText = () => {
    return (
      <Card className="mt-6">
        <CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9' }}>
          <CardTitle className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
            Teste de Envio - Mensagem de Texto
          </CardTitle>
          <CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
            Teste o envio de mensagens de texto através da API
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <Formik
            initialValues={formMessageTextData}
            enableReinitialize={true}
            onSubmit={(values, actions) => {
              setTimeout(async () => {
                await handleSendTextMessage(values);
                actions.setSubmitting(false);
                actions.resetForm()
              }, 400);
            }}
          >
            {({ isSubmitting }) => (
              <Form className="w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="token" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("messagesAPI.textMessage.token")}
                    </Label>
                    <Field name="token">
                      {({ field }) => (
                        <Input 
                          {...field} 
                          placeholder="Digite o token de autenticação" 
                          className="h-10"
                          required
                        />
                      )}
                    </Field>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="number" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("messagesAPI.textMessage.number")}
                    </Label>
                    <Field name="number">
                      {({ field }) => (
                        <Input 
                          {...field} 
                          placeholder="558599999999" 
                          className="h-10"
                          required
                        />
                      )}
                    </Field>
                  </div>
                </div>

                <div className="flex flex-col space-y-3 mb-6">
                  <Label htmlFor="body" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                    {i18n.t("messagesAPI.textMessage.body")}
                  </Label>
                  <Field name="body">
                    {({ field }) => (
                      <Textarea 
                        {...field} 
                        placeholder="Digite sua mensagem aqui..."
                        className="min-h-[100px]"
                        required
                      />
                    )}
                  </Field>
                </div>

                <div className="flex justify-end">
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
                        Enviando...
                      </div>
                    ) : (
                      'Enviar'
                    )}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    )
  }

  const renderFormMessageMedia = () => {
    return (
      <Card className="mt-6">
        <CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9' }}>
          <CardTitle className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
            Teste de Envio - Mensagem de Mídia
          </CardTitle>
          <CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
            Teste o envio de mensagens com arquivos através da API
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <Formik
            initialValues={formMessageMediaData}
            enableReinitialize={true}
            onSubmit={(values, actions) => {
              setTimeout(async () => {
                await handleSendMediaMessage(values);
                actions.setSubmitting(false);
                actions.resetForm()
                document.getElementById('medias').files = null
                document.getElementById('medias').value = null
              }, 400);
            }}
          >
            {({ isSubmitting }) => (
              <Form className="w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="token" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("messagesAPI.mediaMessage.token")}
                    </Label>
                    <Field name="token">
                      {({ field }) => (
                        <Input 
                          {...field} 
                          placeholder="Digite o token de autenticação" 
                          className="h-10"
                          required
                        />
                      )}
                    </Field>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="number" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                      {i18n.t("messagesAPI.mediaMessage.number")}
                    </Label>
                    <Field name="number">
                      {({ field }) => (
                        <Input 
                          {...field} 
                          placeholder="558599999999" 
                          className="h-10"
                          required
                        />
                      )}
                    </Field>
                  </div>
                </div>

                <div className="flex flex-col space-y-3 mb-6">
                  <Label htmlFor="medias" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
                    Arquivo
                  </Label>
                  <input 
                    type="file" 
                    name="medias" 
                    id="medias" 
                    required 
                    onChange={(e) => setFile(e.target.files)}
                    className="h-10 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    style={{ borderColor: '#DDDDDD' }}
                  />
                </div>

                <div className="flex justify-end">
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
                        Enviando...
                      </div>
                    ) : (
                      'Enviar'
                    )}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white shadow-sm" style={{ border: '1px solid #DDDDDD', borderRadius: '12px' }}>
        <CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
          <CardTitle className="text-2xl font-bold" style={{ color: '#00142a' }}>
            Documentação para envio de mensagens
          </CardTitle>
          <CardDescription className="text-lg" style={{ color: '#5E5E5E' }}>
            API para envio de mensagens de texto e mídia via WhatsApp
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-8">
            {/* Métodos de Envio */}
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#b48032' }}>
                Métodos de Envio
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#b48032' }}></div>
                  <span style={{ color: '#1E1E1E' }}>Mensagens de Texto</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#b48032' }}></div>
                  <span style={{ color: '#1E1E1E' }}>Mensagens de Mídia</span>
                </div>
              </div>
            </div>

            {/* Instruções */}
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#b48032' }}>
                Instruções
              </h3>
              <div className="p-4 rounded-lg" style={{ backgroundColor: '#FFF8E6', border: '1px solid #E6C466' }}>
                <h4 className="font-semibold mb-3" style={{ color: '#1E1E1E' }}>
                  Observações importantes
                </h4>
                <ul className="space-y-2 text-sm" style={{ color: '#5E5E5E' }}>
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>
                      Antes de enviar mensagens, é necessário o cadastro do token vinculado à conexão que enviará as mensagens. 
                      Para realizar o cadastro acesse o menu "Conexões", clique no botão editar da conexão e insira o token no devido campo.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span>•</span>
                    <div>
                      <span>O número para envio não deve ter máscara ou caracteres especiais e deve ser composto por:</span>
                      <ul className="ml-4 mt-1 space-y-1">
                        <li>- Código do país</li>
                        <li>- DDD</li>
                        <li>- Número</li>
                      </ul>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            {/* Mensagens de Texto */}
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#b48032' }}>
                1. Mensagens de Texto
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <p style={{ color: '#5E5E5E' }}>
                    Seguem abaixo a lista de informações necessárias para envio das mensagens de texto:
                  </p>
                  <div className="space-y-3 text-sm">
                    <div>
                      <strong style={{ color: '#1E1E1E' }}>Endpoint:</strong>{' '}
                      <code className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#F9F9F9', color: '#5E5E5E' }}>
                        {getEndpoint()}
                      </code>
                    </div>
                    <div>
                      <strong style={{ color: '#1E1E1E' }}>Método:</strong>{' '}
                      <span style={{ color: '#5E5E5E' }}>POST</span>
                    </div>
                    <div>
                      <strong style={{ color: '#1E1E1E' }}>Headers:</strong>{' '}
                      <span style={{ color: '#5E5E5E' }}>Authorization Bearer (token cadastrado) e Content-Type (application/json)</span>
                    </div>
                    <div>
                      <strong style={{ color: '#1E1E1E' }}>Body:</strong>{' '}
                      <code className="px-2 py-1 rounded text-xs block mt-1" style={{ backgroundColor: '#F9F9F9', color: '#5E5E5E' }}>
                        {`{ "number": "558599999999", "body": "Sua mensagem" }`}
                      </code>
                    </div>
                  </div>
                </div>
                <div>
                  {renderFormMessageText()}
                </div>
              </div>
            </div>

            {/* Mensagens de Mídia */}
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#b48032' }}>
                2. Mensagens de Mídia
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <p style={{ color: '#5E5E5E' }}>
                    Seguem abaixo a lista de informações necessárias para envio das mensagens com mídia:
                  </p>
                  <div className="space-y-3 text-sm">
                    <div>
                      <strong style={{ color: '#1E1E1E' }}>Endpoint:</strong>{' '}
                      <code className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#F9F9F9', color: '#5E5E5E' }}>
                        {getEndpoint()}
                      </code>
                    </div>
                    <div>
                      <strong style={{ color: '#1E1E1E' }}>Método:</strong>{' '}
                      <span style={{ color: '#5E5E5E' }}>POST</span>
                    </div>
                    <div>
                      <strong style={{ color: '#1E1E1E' }}>Headers:</strong>{' '}
                      <span style={{ color: '#5E5E5E' }}>Authorization Bearer (token cadastrado) e Content-Type (multipart/form-data)</span>
                    </div>
                    <div>
                      <strong style={{ color: '#1E1E1E' }}>FormData:</strong>
                      <ul className="ml-4 mt-2 space-y-1" style={{ color: '#5E5E5E' }}>
                        <li><strong>number:</strong> 558599999999</li>
                        <li><strong>medias:</strong> arquivo</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div>
                  {renderFormMessageMedia()}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MessagesAPI;

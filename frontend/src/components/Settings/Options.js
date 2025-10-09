import React, { useEffect, useState } from "react";
import { toast } from 'react-toastify';

// Shadcn/UI Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

import useSettings from "../../hooks/useSettings";

export default function Options(props) {
  const { settings, scheduleTypeChanged } = props;
  const [userRating, setUserRating] = useState("disabled");
  const [scheduleType, setScheduleType] = useState("disabled");
  const [callType, setCallType] = useState("enabled");
  const [chatbotType, setChatbotType] = useState("");
  const [CheckMsgIsGroup, setCheckMsgIsGroupType] = useState("enabled");
  const [productsEnabled, setProductsEnabled] = useState("false");
  const [ordersEnabled, setOrdersEnabled] = useState("false");

  const [loadingUserRating, setLoadingUserRating] = useState(false);
  const [loadingScheduleType, setLoadingScheduleType] = useState(false);
  const [loadingCallType, setLoadingCallType] = useState(false);
  const [loadingChatbotType, setLoadingChatbotType] = useState(false);
  const [loadingCheckMsgIsGroup, setCheckMsgIsGroup] = useState(false);
  const [loadingProductsEnabled, setLoadingProductsEnabled] = useState(false);
  const [loadingOrdersEnabled, setLoadingOrdersEnabled] = useState(false);

  const [ipixcType, setIpIxcType] = useState("");
  const [loadingIpIxcType, setLoadingIpIxcType] = useState(false);
  const [tokenixcType, setTokenIxcType] = useState("");
  const [loadingTokenIxcType, setLoadingTokenIxcType] = useState(false);

  const [ipmkauthType, setIpMkauthType] = useState("");
  const [loadingIpMkauthType, setLoadingIpMkauthType] = useState(false);
  const [clientidmkauthType, setClientIdMkauthType] = useState("");
  const [loadingClientIdMkauthType, setLoadingClientIdMkauthType] = useState(false);
  const [clientsecretmkauthType, setClientSecrectMkauthType] = useState("");
  const [loadingClientSecrectMkauthType, setLoadingClientSecrectMkauthType] = useState(false);

  const [asaasType, setAsaasType] = useState("");
  const [loadingAsaasType, setLoadingAsaasType] = useState(false);

  const { update } = useSettings();

  useEffect(() => {
    if (Array.isArray(settings) && settings.length) {
      const userRating = settings.find((s) => s.key === "userRating");
      if (userRating) {
        setUserRating(userRating.value);
      }
      const scheduleType = settings.find((s) => s.key === "scheduleType");
      if (scheduleType) {
        setScheduleType(scheduleType.value);
      }
      const callType = settings.find((s) => s.key === "call");
      if (callType) {
        setCallType(callType.value);
      }
      const CheckMsgIsGroup = settings.find((s) => s.key === "CheckMsgIsGroup");
      if (CheckMsgIsGroup) {
        setCheckMsgIsGroupType(CheckMsgIsGroup.value);
      }
      const chatbotType = settings.find((s) => s.key === "chatBotType");
      if (chatbotType) {
        setChatbotType(chatbotType.value);
      }

      const ipixcType = settings.find((s) => s.key === "ipixc");
      if (ipixcType) {
        setIpIxcType(ipixcType.value);
      }

      const tokenixcType = settings.find((s) => s.key === "tokenixc");
      if (tokenixcType) {
        setTokenIxcType(tokenixcType.value);
      }

      const ipmkauthType = settings.find((s) => s.key === "ipmkauth");
      if (ipmkauthType) {
        setIpMkauthType(ipmkauthType.value);
      }

      const clientidmkauthType = settings.find((s) => s.key === "clientidmkauth");
      if (clientidmkauthType) {
        setClientIdMkauthType(clientidmkauthType.value);
      }

      const clientsecretmkauthType = settings.find((s) => s.key === "clientsecretmkauth");
      if (clientsecretmkauthType) {
        setClientSecrectMkauthType(clientsecretmkauthType.value);
      }

      const asaasType = settings.find((s) => s.key === "asaas");
      if (asaasType) {
        setAsaasType(asaasType.value);
      }

      const productsEnabled = settings.find((s) => s.key === "productsEnabled");
      if (productsEnabled) {
        setProductsEnabled(productsEnabled.value);
      }

      const ordersEnabled = settings.find((s) => s.key === "ordersEnabled");
      if (ordersEnabled) {
        setOrdersEnabled(ordersEnabled.value);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  async function handleChangeUserRating(value) {
    setUserRating(value);
    setLoadingUserRating(true);
    await update({
      key: "userRating",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingUserRating(false);
  }

  async function handleScheduleType(value) {
    setScheduleType(value);
    setLoadingScheduleType(true);
    await update({
      key: "scheduleType",
      value,
    });
    toast.success('Operação atualizada com sucesso.', {
      position: "top-right",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: true,
      theme: "light",
      });
    setLoadingScheduleType(false);
    if (typeof scheduleTypeChanged === "function") {
      scheduleTypeChanged(value);
    }
  }

  async function handleCallType(value) {
    setCallType(value);
    setLoadingCallType(true);
    await update({
      key: "call",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingCallType(false);
  }

  async function handleChatbotType(value) {
    setChatbotType(value);
    setLoadingChatbotType(true);
    await update({
      key: "chatBotType",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingChatbotType(false);
  }

  async function handleGroupType(value) {
    setCheckMsgIsGroupType(value);
    setCheckMsgIsGroup(true);
    await update({
      key: "CheckMsgIsGroup",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setCheckMsgIsGroup(false);
  }

  async function handleChangeIPIxc(value) {
    setIpIxcType(value);
    setLoadingIpIxcType(true);
    await update({
      key: "ipixc",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingIpIxcType(false);
  }

  async function handleChangeTokenIxc(value) {
    setTokenIxcType(value);
    setLoadingTokenIxcType(true);
    await update({
      key: "tokenixc",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingTokenIxcType(false);
  }

  async function handleChangeIpMkauth(value) {
    setIpMkauthType(value);
    setLoadingIpMkauthType(true);
    await update({
      key: "ipmkauth",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingIpMkauthType(false);
  }

  async function handleChangeClientIdMkauth(value) {
    setClientIdMkauthType(value);
    setLoadingClientIdMkauthType(true);
    await update({
      key: "clientidmkauth",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingClientIdMkauthType(false);
  }

  async function handleChangeClientSecrectMkauth(value) {
    setClientSecrectMkauthType(value);
    setLoadingClientSecrectMkauthType(true);
    await update({
      key: "clientsecretmkauth",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingClientSecrectMkauthType(false);
  }

  async function handleChangeAsaas(value) {
    setAsaasType(value);
    setLoadingAsaasType(true);
    await update({
      key: "asaas",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingAsaasType(false);
  }

  async function handleProductsEnabled(value) {
    setProductsEnabled(value);
    setLoadingProductsEnabled(true);
    await update({
      key: "productsEnabled",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingProductsEnabled(false);
  }

  async function handleOrdersEnabled(value) {
    setOrdersEnabled(value);
    setLoadingOrdersEnabled(true);
    await update({
      key: "ordersEnabled",
      value,
    });
    toast.success("Operação atualizada com sucesso.");
    setLoadingOrdersEnabled(false);
  }

  return (
    <div className="space-y-6">
      {/* Configurações Gerais */}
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
            Configurações Gerais
          </CardTitle>
          <CardDescription 
            className="text-sm" 
            style={{ color: '#5E5E5E' }}
          >
            Configure as opções básicas do sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Avaliações */}
            <div className="space-y-2">
              <Label htmlFor="userRating">Avaliações</Label>
              <Select value={userRating} onValueChange={handleChangeUserRating}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma opção" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="disabled">Desabilitadas</SelectItem>
                  <SelectItem value="enabled">Habilitadas</SelectItem>
                </SelectContent>
              </Select>
              {loadingUserRating && (
                <p className="text-xs" style={{ color: '#5E5E5E' }}>
                  Atualizando...
                </p>
              )}
            </div>

            {/* Gerenciamento de Expediente */}
            <div className="space-y-2">
              <Label htmlFor="scheduleType">Gerenciamento de Expediente</Label>
              <Select value={scheduleType} onValueChange={handleScheduleType}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma opção" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="disabled">Desabilitado</SelectItem>
                  <SelectItem value="queue">Gerenciamento Por Fila</SelectItem>
                  <SelectItem value="company">Gerenciamento Por Empresa</SelectItem>
                </SelectContent>
              </Select>
              {loadingScheduleType && (
                <p className="text-xs" style={{ color: '#5E5E5E' }}>
                  Atualizando...
                </p>
              )}
            </div>

            {/* Ignorar Mensagens de Grupos */}
            <div className="space-y-2">
              <Label htmlFor="CheckMsgIsGroup">Ignorar Mensagens de Grupos</Label>
              <Select value={CheckMsgIsGroup} onValueChange={handleGroupType}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma opção" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="disabled">Desativado</SelectItem>
                  <SelectItem value="enabled">Ativado</SelectItem>
                </SelectContent>
              </Select>
              {loadingCheckMsgIsGroup && (
                <p className="text-xs" style={{ color: '#5E5E5E' }}>
                  Atualizando...
                </p>
              )}
            </div>

            {/* Aceitar Chamada */}
            <div className="space-y-2">
              <Label htmlFor="callType">Aceitar Chamada</Label>
              <Select value={callType} onValueChange={handleCallType}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma opção" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="disabled">Não Aceitar</SelectItem>
                  <SelectItem value="enabled">Aceitar</SelectItem>
                </SelectContent>
              </Select>
              {loadingCallType && (
                <p className="text-xs" style={{ color: '#5E5E5E' }}>
                  Atualizando...
                </p>
              )}
            </div>

            {/* Tipo Chatbot */}
            <div className="space-y-2">
              <Label htmlFor="chatbotType">Tipo Chatbot</Label>
              <Select value={chatbotType} onValueChange={handleChatbotType}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma opção" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Texto</SelectItem>
                  <SelectItem value="button">Botão</SelectItem>
                  <SelectItem value="list">Lista</SelectItem>
                </SelectContent>
              </Select>
              {loadingChatbotType && (
                <p className="text-xs" style={{ color: '#5E5E5E' }}>
                  Atualizando...
                </p>
              )}
            </div>

            {/* Produtos */}
            <div className="space-y-2">
              <Label htmlFor="productsEnabled">Área de Produtos</Label>
              <Select value={productsEnabled} onValueChange={handleProductsEnabled}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma opção" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="false">Desabilitada</SelectItem>
                  <SelectItem value="true">Habilitada</SelectItem>
                </SelectContent>
              </Select>
              {loadingProductsEnabled && (
                <p className="text-xs" style={{ color: '#5E5E5E' }}>
                  Atualizando...
                </p>
              )}
            </div>

            {/* Pedidos */}
            <div className="space-y-2">
              <Label htmlFor="ordersEnabled">Área de Pedidos</Label>
              <Select value={ordersEnabled} onValueChange={handleOrdersEnabled}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma opção" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="false">Desabilitada</SelectItem>
                  <SelectItem value="true">Habilitada</SelectItem>
                </SelectContent>
              </Select>
              {loadingOrdersEnabled && (
                <p className="text-xs" style={{ color: '#5E5E5E' }}>
                  Atualizando...
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integrações */}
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
            Integrações
          </CardTitle>
          <CardDescription 
            className="text-sm" 
            style={{ color: '#5E5E5E' }}
          >
            Configure as integrações com sistemas externos
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-8">
          {/* IXC */}
          <div className="space-y-4">
            <h3 
              className="text-base font-medium border-b pb-2" 
              style={{ color: '#00142a', borderColor: '#DDDDDD' }}
            >
              IXC
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="ipixc">IP do IXC</Label>
                <Input
                  id="ipixc"
                  value={ipixcType}
                  onChange={(e) => handleChangeIPIxc(e.target.value)}
                  placeholder="Digite o IP do IXC"
                />
                {loadingIpIxcType && (
                  <p className="text-xs" style={{ color: '#5E5E5E' }}>
                    Atualizando...
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="tokenixc">Token do IXC</Label>
                <Input
                  id="tokenixc"
                  value={tokenixcType}
                  onChange={(e) => handleChangeTokenIxc(e.target.value)}
                  placeholder="Digite o token do IXC"
                />
                {loadingTokenIxcType && (
                  <p className="text-xs" style={{ color: '#5E5E5E' }}>
                    Atualizando...
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* MK-AUTH */}
          <div className="space-y-4">
            <h3 
              className="text-base font-medium border-b pb-2" 
              style={{ color: '#00142a', borderColor: '#DDDDDD' }}
            >
              MK-AUTH
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="ipmkauth">IP Mk-Auth</Label>
                <Input
                  id="ipmkauth"
                  value={ipmkauthType}
                  onChange={(e) => handleChangeIpMkauth(e.target.value)}
                  placeholder="Digite o IP Mk-Auth"
                />
                {loadingIpMkauthType && (
                  <p className="text-xs" style={{ color: '#5E5E5E' }}>
                    Atualizando...
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientidmkauth">Client Id</Label>
                <Input
                  id="clientidmkauth"
                  value={clientidmkauthType}
                  onChange={(e) => handleChangeClientIdMkauth(e.target.value)}
                  placeholder="Digite o Client Id"
                />
                {loadingClientIdMkauthType && (
                  <p className="text-xs" style={{ color: '#5E5E5E' }}>
                    Atualizando...
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientsecretmkauth">Client Secret</Label>
                <Input
                  id="clientsecretmkauth"
                  value={clientsecretmkauthType}
                  onChange={(e) => handleChangeClientSecrectMkauth(e.target.value)}
                  placeholder="Digite o Client Secret"
                />
                {loadingClientSecrectMkauthType && (
                  <p className="text-xs" style={{ color: '#5E5E5E' }}>
                    Atualizando...
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ASAAS */}
          <div className="space-y-4">
            <h3 
              className="text-base font-medium border-b pb-2" 
              style={{ color: '#00142a', borderColor: '#DDDDDD' }}
            >
              ASAAS
            </h3>
            <div className="space-y-2">
              <Label htmlFor="asaas">Token Asaas</Label>
              <Input
                id="asaas"
                value={asaasType}
                onChange={(e) => handleChangeAsaas(e.target.value)}
                placeholder="Digite o token Asaas"
                className="max-w-md"
              />
              {loadingAsaasType && (
                <p className="text-xs" style={{ color: '#5E5E5E' }}>
                  Atualizando...
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

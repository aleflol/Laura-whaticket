import React, { useState, useEffect } from "react";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";
import { head, isArray } from "lodash";
import moment from "moment";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";

import ConfirmationModal from "../ConfirmationModal";
import ModalUsers from "../ModalUsers";
import useCompanies from "../../hooks/useCompanies";
import usePlans from "../../hooks/usePlans";
import api from "../../services/api";
import { useDate } from "../../hooks/useDate";
import Icon from "../Icon";

export function CompanyForm(props) {
  const { onSubmit, onDelete, onCancel, initialValue, loading } = props;
  const [plans, setPlans] = useState([]);
  const [modalUser, setModalUser] = useState(false);
  const [firstUser, setFirstUser] = useState({});

  const [record, setRecord] = useState({
    name: "",
    email: "",
    phone: "",
    planId: "",
    status: true,
    campaignsEnabled: false,
    dueDate: "",
    recurrence: "",
    ...initialValue,
  });

  const { list: listPlans } = usePlans();

  useEffect(() => {
    async function fetchData() {
      try {
        const list = await listPlans();
        setPlans(list);
      } catch (error) {
        console.error("Error loading plans:", error);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    setRecord((prev) => {
      const newRecord = { ...prev, ...initialValue };
      if (initialValue.dueDate && moment(initialValue.dueDate).isValid()) {
        newRecord.dueDate = moment(initialValue.dueDate).format("YYYY-MM-DD");
      }
      return newRecord;
    });
  }, [initialValue]);

  const handleSubmit = async (data) => {
    if (data.dueDate === "" || !moment(data.dueDate).isValid()) {
      data.dueDate = null;
    }
    onSubmit(data);
  };

  const handleOpenModalUsers = async () => {
    try {
      const { data } = await api.get("/users/list", {
        params: { companyId: initialValue.id },
      });
      if (isArray(data) && data.length) {
        setFirstUser(head(data));
      }
      setModalUser(true);
    } catch (e) {
      toast.error("Erro ao carregar usuários");
    }
  };

  const handleCloseModalUsers = () => {
    setFirstUser({});
    setModalUser(false);
  };

  return (
    <>
      <ModalUsers
        userId={firstUser.id}
        companyId={initialValue.id}
        open={modalUser}
        onClose={handleCloseModalUsers}
      />
      
      <Card className="bg-white shadow-sm" style={{ border: '1px solid #DDDDDD', borderRadius: '12px' }}>
        <CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
          <CardTitle className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
            {initialValue.id ? 'Editar Empresa' : 'Nova Empresa'}
          </CardTitle>
          <CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
            {initialValue.id ? 'Edite os dados da empresa' : 'Cadastre uma nova empresa no sistema'}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <Formik
            enableReinitialize
            initialValues={record}
            onSubmit={(values) => handleSubmit(values)}
          >
            {({ values, setFieldValue }) => (
              <Form className="w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="name" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>Nome da Empresa</Label>
                    <Field name="name">
                      {({ field }) => <Input {...field} placeholder="Digite o nome da empresa" className="h-10" />}
                    </Field>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="email" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>E-mail</Label>
                    <Field name="email">
                      {({ field }) => <Input {...field} type="email" placeholder="email@empresa.com" className="h-10" />}
                    </Field>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="phone" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>Telefone</Label>
                    <Field name="phone">
                      {({ field }) => <Input {...field} placeholder="(00) 00000-0000" className="h-10" />}
                    </Field>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="planId" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>Plano</Label>
                    <Select 
                      value={values.planId?.toString()} 
                      onValueChange={(value) => setFieldValue('planId', value)}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Selecione um plano" />
                      </SelectTrigger>
                      <SelectContent>
                        {plans.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id.toString()}>
                            {plan.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="status" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>Status</Label>
                    <Select 
                      value={values.status?.toString()} 
                      onValueChange={(value) => setFieldValue('status', value === 'true')}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Ativo</SelectItem>
                        <SelectItem value="false">Inativo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="campaignsEnabled" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>Campanhas</Label>
                    <Select 
                      value={values.campaignsEnabled?.toString()} 
                      onValueChange={(value) => setFieldValue('campaignsEnabled', value === 'true')}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Status das campanhas" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Habilitadas</SelectItem>
                        <SelectItem value="false">Desabilitadas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="dueDate" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>Data de Vencimento</Label>
                    <Field name="dueDate">
                      {({ field }) => <Input {...field} type="date" className="h-10" />}
                    </Field>
                  </div>

                  <div className="flex flex-col space-y-3">
                    <Label htmlFor="recurrence" className="text-sm font-medium" style={{ color: '#1E1E1E' }}>Recorrência</Label>
                    <Select 
                      value={values.recurrence} 
                      onValueChange={(value) => setFieldValue('recurrence', value)}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Selecione a recorrência" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MENSAL">Mensal</SelectItem>
                        <SelectItem value="BIMESTRAL">Bimestral</SelectItem>
                        <SelectItem value="TRIMESTRAL">Trimestral</SelectItem>
                        <SelectItem value="SEMESTRAL">Semestral</SelectItem>
                        <SelectItem value="ANUAL">Anual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-8">
                  <div className="flex gap-3">
                    {initialValue.id && (
                      <Button
                        type="button"
                        onClick={handleOpenModalUsers}
                        variant="outline"
                        className="px-4 py-2"
                        style={{
                          borderColor: '#b48032',
                          color: '#b48032',
                          borderRadius: '100px'
                        }}
                      >
                        <Icon 
                          name="user-01" 
                          className="w-4 h-4 mr-2" 
                          style={{ 
                            filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)'
                          }} 
                        />
                        Usuários
                      </Button>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      onClick={onCancel}
                      variant="outline"
                      className="px-6 py-2"
                      style={{
                        borderColor: '#DDDDDD',
                        color: '#5E5E5E',
                        borderRadius: '100px'
                      }}
                    >
                      Cancelar
                    </Button>
                    
                    <Button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2"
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
                        initialValue.id ? 'Atualizar' : 'Salvar'
                      )}
                    </Button>
                    
                    {initialValue.id && (
                      <Button
                        type="button"
                        onClick={onDelete}
                        variant="outline"
                        className="px-4 py-2"
                        style={{
                          borderColor: '#F96060',
                          color: '#F96060',
                          borderRadius: '100px'
                        }}
                      >
                        <Icon 
                          name="trash-01" 
                          className="w-4 h-4 mr-2" 
                          style={{ 
                            filter: 'invert(36%) sepia(77%) saturate(2368%) hue-rotate(336deg) brightness(101%) contrast(95%)'
                          }} 
                        />
                        Excluir
                      </Button>
                    )}
                  </div>
                </div>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    </>
  );
}

export function CompaniesManagerGrid({ records, onSelect, onIncrementDueDate }) {
  const { dateToClient } = useDate();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Filtrar registros baseado na busca
  const filteredRecords = records.filter(record => 
    record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.phone.includes(searchTerm)
  );

  // Calcular paginação
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRecords = filteredRecords.slice(startIndex, endIndex);

  // Reset página quando busca muda
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <Card className="bg-white shadow-sm mt-6" style={{ border: '1px solid #DDDDDD', borderRadius: '12px' }}>
      <CardHeader className="pb-4" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
              Empresas Cadastradas
            </CardTitle>
            <CardDescription className="text-sm" style={{ color: '#5E5E5E' }}>
              {filteredRecords.length} empresa(s) encontrada(s)
            </CardDescription>
          </div>
          <div className="w-64">
            <Input
              placeholder="Buscar por nome, email ou telefone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10"
              style={{ borderColor: '#DDDDDD' }}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ backgroundColor: '#F9F9F9', borderBottom: '1px solid #DDDDDD' }}>
              <tr>
                <th className="text-left p-4" style={{ color: '#1E1E1E' }}>Nome</th>
                <th className="text-left p-4" style={{ color: '#1E1E1E' }}>E-mail</th>
                <th className="text-left p-4" style={{ color: '#1E1E1E' }}>Telefone</th>
                <th className="text-left p-4" style={{ color: '#1E1E1E' }}>Status</th>
                <th className="text-left p-4" style={{ color: '#1E1E1E' }}>Vencimento</th>
                <th className="text-center p-4" style={{ color: '#1E1E1E' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {currentRecords.length > 0 ? (
                currentRecords.map((record) => (
                  <tr 
                    key={record.id} 
                    className="border-b hover:bg-gray-50"
                    style={{ borderColor: '#ECECEC' }}
                  >
                    <td className="p-4" style={{ color: '#1C1917' }}>{record.name}</td>
                    <td className="p-4" style={{ color: '#5E5E5E' }}>{record.email}</td>
                    <td className="p-4" style={{ color: '#5E5E5E' }}>{record.phone}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        record.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {record.status ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="p-4" style={{ color: '#5E5E5E' }}>
                      {record.dueDate ? dateToClient(record.dueDate) : '-'}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <Button
                          onClick={() => onSelect(record)}
                          variant="outline"
                          size="sm"
                          className="px-3 py-1"
                          style={{
                            borderColor: '#b48032',
                            color: '#b48032',
                            borderRadius: '100px'
                          }}
                        >
                          <Icon 
                            name="edit-01" 
                            className="w-3 h-3 mr-1" 
                            style={{ 
                              filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)'
                            }} 
                          />
                          Editar
                        </Button>
                        
                        {record.dueDate && record.recurrence && (
                          <Button
                            onClick={() => onIncrementDueDate(record)}
                            variant="outline"
                            size="sm"
                            className="px-3 py-1"
                            style={{
                              borderColor: '#00142a',
                              color: '#00142a',
                              borderRadius: '100px'
                            }}
                          >
                            <Icon 
                              name="calendar-plus-01" 
                              className="w-3 h-3 mr-1" 
                              style={{ 
                                filter: 'invert(7%) sepia(66%) saturate(1761%) hue-rotate(201deg) brightness(96%) contrast(96%)'
                              }} 
                            />
                            +Venc
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center p-8" style={{ color: '#5E5E5E' }}>
                    {searchTerm ? 'Nenhuma empresa encontrada para a busca.' : 'Nenhuma empresa cadastrada.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Paginação */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t" style={{ borderColor: '#DDDDDD' }}>
            <div className="text-sm" style={{ color: '#5E5E5E' }}>
              Mostrando {startIndex + 1} a {Math.min(endIndex, filteredRecords.length)} de {filteredRecords.length} empresas
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                variant="outline"
                size="sm"
                style={{
                  borderColor: '#DDDDDD',
                  color: currentPage === 1 ? '#9A9A9A' : '#5E5E5E',
                  borderRadius: '100px'
                }}
              >
                <Icon 
                  name="arrow-left" 
                  className="w-4 h-4 mr-1" 
                  style={{ 
                    filter: currentPage === 1 ? 'invert(60%)' : 'invert(40%)'
                  }} 
                />
                Anterior
              </Button>
              
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    variant={page === currentPage ? "default" : "outline"}
                    size="sm"
                    className="w-8 h-8"
                    style={{
                      backgroundColor: page === currentPage ? '#00142a' : 'transparent',
                      borderColor: page === currentPage ? '#00142a' : '#DDDDDD',
                      color: page === currentPage ? '#FFFFFF' : '#5E5E5E',
                      borderRadius: '100px'
                    }}
                  >
                    {page}
                  </Button>
                ))}
              </div>
              
              <Button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                variant="outline"
                size="sm"
                style={{
                  borderColor: '#DDDDDD',
                  color: currentPage === totalPages ? '#9A9A9A' : '#5E5E5E',
                  borderRadius: '100px'
                }}
              >
                Próxima
                <Icon 
                  name="arrow-right" 
                  className="w-4 h-4 ml-1" 
                  style={{ 
                    filter: currentPage === totalPages ? 'invert(60%)' : 'invert(40%)'
                  }} 
                />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function CompaniesManager() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [record, setRecord] = useState({
    name: "",
    email: "",
    phone: "",
    planId: "",
    status: true,
    campaignsEnabled: false,
    dueDate: "",
    recurrence: "",
  });

  const { list, save, update, remove } = useCompanies();

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await list();
        setRecords(data);
      } catch (error) {
        toast.error("Erro ao carregar empresas");
      }
    }
    fetchData();
  }, []);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      if (data.id) {
        await update(data);
      } else {
        await save(data);
      }
      const newData = await list();
      setRecords(newData);
      handleCancel();
      toast.success("Operação realizada com sucesso!");
    } catch (e) {
      toast.error("Não foi possível realizar a operação");
    }
    setLoading(false);
  };

  const handleIncrementDueDate = async (company) => {
    try {
      const currentDate = moment(company.dueDate);
      let newDate;

      switch (company.recurrence) {
        case "MENSAL":
          newDate = currentDate.add(1, "month").format("YYYY-MM-DD");
          break;
        case "BIMESTRAL":
          newDate = currentDate.add(2, "months").format("YYYY-MM-DD");
          break;
        case "TRIMESTRAL":
          newDate = currentDate.add(3, "months").format("YYYY-MM-DD");
          break;
        case "SEMESTRAL":
          newDate = currentDate.add(6, "months").format("YYYY-MM-DD");
          break;
        case "ANUAL":
          newDate = currentDate.add(1, "year").format("YYYY-MM-DD");
          break;
        default:
          newDate = currentDate.add(1, "month").format("YYYY-MM-DD");
      }

      await update({ ...company, dueDate: newDate });
      const data = await list();
      setRecords(data);
      toast.success("Data de vencimento atualizada com sucesso!");
    } catch (e) {
      toast.error("Erro ao atualizar data de vencimento");
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await remove(record.id);
      const data = await list();
      setRecords(data);
      setShowConfirmDialog(false);
      handleCancel();
      toast.success("Operação realizada com sucesso!");
    } catch (e) {
      toast.error("Não foi possível realizar a operação");
    }
    setLoading(false);
  };

  const handleOpenDeleteDialog = () => {
    setShowConfirmDialog(true);
  };

  const handleCancel = () => {
    setRecord({
      name: "",
      email: "",
      phone: "",
      planId: "",
      status: true,
      campaignsEnabled: false,
      dueDate: "",
      recurrence: "",
    });
  };

  const handleSelect = (data) => {
    let campaignsEnabled = false;

    if (data.settings && Array.isArray(data.settings)) {
      const setting = data.settings.find(
        (s) => s.key.indexOf("campaignsEnabled") > -1
      );
      if (setting) {
        campaignsEnabled = setting.value === "true" || setting.value === "enabled";
      }
    }

    setRecord({
      id: data.id,
      name: data.name || "",
      phone: data.phone || "",
      email: data.email || "",
      planId: data.planId || "",
      status: data.status !== false,
      campaignsEnabled,
      dueDate: data.dueDate || "",
      recurrence: data.recurrence || "",
    });
  };

  return (
    <>
      <CompanyForm
        onSubmit={handleSubmit}
        onDelete={handleOpenDeleteDialog}
        onCancel={handleCancel}
        initialValue={record}
        loading={loading}
      />

      <CompaniesManagerGrid
        records={records}
        onSelect={handleSelect}
        onIncrementDueDate={handleIncrementDueDate}
      />

      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4" style={{ borderRadius: '12px' }}>
            <CardHeader>
              <CardTitle className="text-lg" style={{ color: '#1E1E1E' }}>
                Confirmar Exclusão
              </CardTitle>
              <CardDescription style={{ color: '#5E5E5E' }}>
                Deseja realmente excluir a empresa "{record.name}"? Esta ação não pode ser desfeita.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3 justify-end">
              <Button
                onClick={() => setShowConfirmDialog(false)}
                variant="outline"
                style={{
                  borderColor: '#DDDDDD',
                  color: '#5E5E5E',
                  borderRadius: '100px'
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleDelete}
                className="px-4 py-2"
                style={{
                  backgroundColor: '#F96060',
                  color: '#FFFFFF',
                  borderRadius: '100px'
                }}
              >
                Excluir
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}

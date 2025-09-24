import React, { useState, useEffect } from "react";
import { Formik, Form, Field } from 'formik';
import { toast } from "react-toastify";

// Shadcn/UI Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";

import ConfirmationModal from "../ConfirmationModal";
import usePlans from "../../hooks/usePlans";
import Icon from "../Icon";


export function PlanManagerForm(props) {
    const { onSubmit, onDelete, onCancel, initialValue, loading } = props;

    const [record, setRecord] = useState({
        name: '',
        users: 0,
        connections: 0,
        queues: 0,
        value: 0
    });

    useEffect(() => {
        setRecord(initialValue)
    }, [initialValue])

    const handleSubmit = async (data) => {
        onSubmit(data)
    }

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
                    {initialValue.id ? 'Editar Plano' : 'Novo Plano'}
                </CardTitle>
                <CardDescription 
                    className="text-sm" 
                    style={{ color: '#5E5E5E' }}
                >
                    {initialValue.id ? 'Edite os dados do plano' : 'Cadastre um novo plano no sistema'}
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
                <Formik
                    enableReinitialize
                    initialValues={record}
                    onSubmit={(values, { resetForm }) =>
                        setTimeout(() => {
                            handleSubmit(values)
                            resetForm()
                        }, 500)
                    }
                >
                    {({ values }) => (
                        <Form className="w-full">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {/* Nome */}
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nome do Plano</Label>
                                    <Field name="name">
                                        {({ field }) => (
                                            <Input
                                                {...field}
                                                placeholder="Digite o nome do plano"
                                            />
                                        )}
                                    </Field>
                                </div>

                                {/* Valor */}
                                <div className="space-y-2">
                                    <Label htmlFor="value">Valor (R$)</Label>
                                    <Field name="value">
                                        {({ field }) => (
                                            <Input
                                                {...field}
                                                placeholder="0,00"
                                            />
                                        )}
                                    </Field>
                                </div>

                                {/* Usuários */}
                                <div className="space-y-2">
                                    <Label htmlFor="users">Usuários</Label>
                                    <Field name="users">
                                        {({ field }) => (
                                            <Input
                                                {...field}
                                                type="number"
                                                placeholder="0"
                                            />
                                        )}
                                    </Field>
                                </div>

                                {/* Conexões */}
                                <div className="space-y-2">
                                    <Label htmlFor="connections">Conexões</Label>
                                    <Field name="connections">
                                        {({ field }) => (
                                            <Input
                                                {...field}
                                                type="number"
                                                placeholder="0"
                                            />
                                        )}
                                    </Field>
                                </div>

                                {/* Filas */}
                                <div className="space-y-2">
                                    <Label htmlFor="queues">Filas</Label>
                                    <Field name="queues">
                                        {({ field }) => (
                                            <Input
                                                {...field}
                                                type="number"
                                                placeholder="0"
                                            />
                                        )}
                                    </Field>
                                </div>
                            </div>

                            {/* Botões de Ação */}
                            <div className="flex justify-end gap-3 mt-8">
                                <Button
                                    type="button"
                                    onClick={() => onCancel()}
                                    variant="outline"
                                    className="px-6 py-2"
                                    style={{
                                        borderColor: '#DDDDDD',
                                        color: '#5E5E5E',
                                        borderRadius: '100px'
                                    }}
                                >
                                    Limpar
                                </Button>
                                
                                {record.id !== undefined && (
                                    <Button
                                        type="button"
                                        onClick={() => onDelete(record)}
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
                                        'Salvar'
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

export function PlansManagerGrid(props) {
    const { records, onSelect } = props;

    return (
        <Card 
            className="bg-white shadow-sm mt-6" 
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
                    Planos Cadastrados
                </CardTitle>
                <CardDescription 
                    className="text-sm" 
                    style={{ color: '#5E5E5E' }}
                >
                    Lista de todos os planos disponíveis no sistema
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead style={{ backgroundColor: '#F9F9F9', borderBottom: '1px solid #DDDDDD' }}>
                            <tr>
                                <th className="text-left p-4" style={{ color: '#1E1E1E' }}>Nome</th>
                                <th className="text-center p-4" style={{ color: '#1E1E1E' }}>Usuários</th>
                                <th className="text-center p-4" style={{ color: '#1E1E1E' }}>Conexões</th>
                                <th className="text-center p-4" style={{ color: '#1E1E1E' }}>Filas</th>
                                <th className="text-center p-4" style={{ color: '#1E1E1E' }}>Valor</th>
                                <th className="text-center p-4" style={{ color: '#1E1E1E' }}>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.map((row) => (
                                <tr 
                                    key={row.id} 
                                    className="border-b hover:bg-gray-50"
                                    style={{ borderColor: '#ECECEC' }}
                                >
                                    <td className="p-4" style={{ color: '#1C1917' }}>{row.name || '-'}</td>
                                    <td className="p-4 text-center" style={{ color: '#5E5E5E' }}>{row.users || '-'}</td>
                                    <td className="p-4 text-center" style={{ color: '#5E5E5E' }}>{row.connections || '-'}</td>
                                    <td className="p-4 text-center" style={{ color: '#5E5E5E' }}>{row.queues || '-'}</td>
                                    <td className="p-4 text-center" style={{ color: '#5E5E5E' }}>
                                        {row.value.toLocaleString('pt-br', { style: 'currency', currency: 'BRL' }) || '-'}
                                    </td>
                                    <td className="p-4 text-center">
                                        <Button
                                            onClick={() => onSelect(row)}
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
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    )
}

export default function PlansManager() {
    const { list, save, update, remove } = usePlans();

    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [loading, setLoading] = useState(false);
    const [records, setRecords] = useState([]);
    const [record, setRecord] = useState({
        name: '',
        users: 0,
        connections: 0,
        queues: 0,
        value: 0
    });

    useEffect(() => {
        async function fetchData() {
            await loadPlans()
        }
        fetchData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const loadPlans = async () => {
        setLoading(true)
        try {
            const planList = await list()
            setRecords(planList)
        } catch (e) {
            toast.error('Não foi possível carregar a lista de registros')
        }
        setLoading(false)
    }

    const handleSubmit = async (data) => {
        const datanew = {
            id: data.id,
            connections: data.connections,
            name: data.name,
            queues: data.queues,
            users: data.users,
            value: data.value.replace(",", ".")
        }
        setLoading(true)
        try {
            if (data.id !== undefined) {
                await update(datanew)
            } else {
                await save(datanew)
            }
            await loadPlans()
            handleCancel()
            toast.success('Operação realizada com sucesso!')
        } catch (e) {
            toast.error('Não foi possível realizar a operação. Verifique se já existe uma plano com o mesmo nome ou se os campos foram preenchidos corretamente')
        }
        setLoading(false)
    }

    const handleDelete = async () => {
        setLoading(true)
        try {
            await remove(record.id)
            await loadPlans()
            handleCancel()
            toast.success('Operação realizada com sucesso!')
        } catch (e) {
            toast.error('Não foi possível realizar a operação')
        }
        setLoading(false)
    }

    const handleOpenDeleteDialog = () => {
        setShowConfirmDialog(true)
    }

    const handleCancel = () => {
        setRecord({
            name: '',
            users: 0,
            connections: 0,
            queues: 0,
            value: 0
        })
    }

    const handleSelect = (data) => {
        setRecord({
            id: data.id,
            name: data.name || '',
            users: data.users || 0,
            connections: data.connections || 0,
            queues: data.queues || 0,
            value: data.value.toLocaleString('pt-br', { minimumFractionDigits: 2 }) || 0
        })
    }

    return (
        <div className="space-y-6">
            <PlanManagerForm
                initialValue={record}
                onDelete={handleOpenDeleteDialog}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                loading={loading}
            />
            
            <PlansManagerGrid
                records={records}
                onSelect={handleSelect}
            />
            
            <ConfirmationModal
                title="Exclusão de Registro"
                open={showConfirmDialog}
                onClose={() => setShowConfirmDialog(false)}
                onConfirm={() => handleDelete()}
            >
                Deseja realmente excluir esse registro?
            </ConfirmationModal>
        </div>
    )
}
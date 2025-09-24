import React, { useState, useEffect } from "react";
import { Plus, Edit, Save, Trash2, ChevronDown, ChevronRight, MessageSquare } from "lucide-react";

import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";

import api from "../../services/api";
import toastError from "../../errors/toastError";

export function QueueOptionStepper({ queueId, options, updateOptions }) {
  const [activeOption, setActiveOption] = useState(-1);
  const [expandedOptions, setExpandedOptions] = useState([]);

  const toggleExpanded = (index) => {
    if (expandedOptions.includes(index)) {
      setExpandedOptions(expandedOptions.filter(i => i !== index));
    } else {
      setExpandedOptions([...expandedOptions, index]);
    }
  };

  const handleOption = (index) => async () => {
    setActiveOption(index);
    const option = options[index];

    if (option !== undefined && option.id !== undefined) {
      try {
        const { data } = await api.request({
          url: "/queue-options",
          method: "GET",
          params: { queueId, parentId: option.id },
        });
        const optionList = data.map((option) => {
          return {
            ...option,
            children: [],
            edition: false,
          };
        });
        option.children = optionList;
        updateOptions();
      } catch (e) {
        toastError(e);
      }
    }
  };

  const handleSave = async (option) => {
    try {
      if (option.id) {
        await api.request({
          url: `/queue-options/${option.id}`,
          method: "PUT",
          data: option,
        });
      } else {
        const { data } = await api.request({
          url: `/queue-options`,
          method: "POST",
          data: option,
        });
        option.id = data.id;
      }
      option.edition = false;
      updateOptions();
    } catch (e) {
      toastError(e);
    }
  };

  const handleSaveClick = (option) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSave(option);
  };

  const handleEdition = (index) => {
    options[index].edition = !options[index].edition;
    updateOptions();
  };

  const handleEditionClick = (index) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleEdition(index);
  };

  const handleDeleteOption = async (index) => {
    const option = options[index];
    if (option !== undefined && option.id !== undefined) {
      try {
        await api.request({
          url: `/queue-options/${option.id}`,
          method: "DELETE",
        });
      } catch (e) {
        toastError(e);
      }
    }
    options.splice(index, 1);
    options.forEach(async (option, order) => {
      option.option = order + 1;
      await handleSave(option);
    });
    updateOptions();
  };

  const handleDeleteClick = (index) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleDeleteOption(index);
  };

  const handleOptionChangeTitle = (event, index) => {
    options[index].title = event.target.value;
    updateOptions();
  };

  const handleOptionChangeMessage = (event, index) => {
    options[index].message = event.target.value;
    updateOptions();
  };

  const renderTitle = (index) => {
    const option = options[index];
    if (option.edition) {
      return (
        <div className="flex flex-col space-y-2">
          <Input
            value={option.title}
            onChange={(event) => handleOptionChangeTitle(event, index)}
            placeholder="Título da opção"
            className="h-9"
            style={{ 
              borderColor: '#DDDDDD',
              fontSize: '14px'
            }}
          />
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveClick(option)}
              type="button"
              className="h-8 px-3"
              style={{
                borderColor: '#00142a',
                color: '#00142a',
                borderRadius: '6px',
                fontSize: '12px'
              }}
            >
              <Save className="h-3 w-3 mr-1" />
              Salvar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteClick(index)}
              type="button"
              className="h-8 px-3"
              style={{
                borderColor: '#DC2626',
                color: '#DC2626',
                borderRadius: '6px',
                fontSize: '12px'
              }}
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Excluir
            </Button>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-between w-full">
        <span className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
          {option.title !== "" ? option.title : "Título não definido"}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleEditionClick(index)}
          type="button"
          className="h-8 w-8 p-0"
        >
          <Edit className="h-3 w-3" />
        </Button>
      </div>
    );
  };

  const renderMessage = (index) => {
    const option = options[index];
    if (option.edition) {
      return (
        <div className="mt-2">
          <Textarea
            value={option.message}
            onChange={(event) => handleOptionChangeMessage(event, index)}
            placeholder="Digite o texto da opção"
            className="min-h-[80px]"
            style={{ 
              borderColor: '#DDDDDD',
              fontSize: '14px'
            }}
          />
        </div>
      );
    }
    return (
      <div 
        className="mt-2 p-2 bg-gray-50 rounded-md cursor-pointer hover:bg-gray-100 transition-colors"
        onClick={() => handleEdition(index)}
      >
        <p className="text-sm text-gray-600">
          {option.message || "Clique para editar a mensagem"}
        </p>
      </div>
    );
  };

  const handleAddOption = (index) => {
    const optionNumber = options[index].children.length + 1;
    options[index].children.push({
      title: "",
      message: "",
      edition: false,
      option: optionNumber,
      queueId,
      parentId: options[index].id,
      children: [],
    });
    updateOptions();
  };

  const handleAddSubOptionClick = (index) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleAddOption(index);
  };

  const renderStep = (option, index) => {
    const isExpanded = expandedOptions.includes(index);
    
    return (
      <Card key={index} className="mb-3" style={{ border: '1px solid #DDDDDD', borderRadius: '8px' }}>
        <div className="p-4">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => {
              toggleExpanded(index);
              handleOption(index)();
            }}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" style={{ color: '#5E5E5E' }} />
            ) : (
              <ChevronRight className="h-4 w-4" style={{ color: '#5E5E5E' }} />
            )}
            <MessageSquare className="h-4 w-4" style={{ color: '#00142a' }} />
            <span className="text-sm font-medium" style={{ color: '#00142a' }}>
              Opção {index + 1}
            </span>
          </div>
          
          {isExpanded && (
            <div className="mt-4 space-y-3">
              {renderTitle(index)}
              {renderMessage(index)}

              {option.id !== undefined && (
                <div className="pt-3 border-t" style={{ borderColor: '#DDDDDD' }}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddSubOptionClick(index)}
                    type="button"
                    className="h-9 px-4"
                    style={{
                      borderColor: '#00142a',
                      color: '#00142a',
                      borderRadius: '100px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}
                  >
                    <Plus className="h-3 w-3 mr-2" />
                    Adicionar Sub-opção
                  </Button>
                </div>
              )}
              
              {option.children && option.children.length > 0 && (
                <div className="ml-6 mt-4">
                  <QueueOptionStepper
                    queueId={queueId}
                    options={option.children}
                    updateOptions={updateOptions}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    );
  };

  const renderStepper = () => {
    return (
      <div className="space-y-3">
        {options.map((option, index) => renderStep(option, index))}
      </div>
    );
  };

  return renderStepper();
}

export function QueueOptions({ queueId }) {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    if (queueId) {
      const fetchOptions = async () => {
        try {
          const { data } = await api.request({
            url: "/queue-options",
            method: "GET",
            params: { queueId, parentId: -1 },
          });
          const optionList = data.map((option) => {
            return {
              ...option,
              children: [],
              edition: false,
            };
          });
          setOptions(optionList);
        } catch (e) {
          toastError(e);
        }
      };
      fetchOptions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderStepper = () => {
    if (options.length > 0) {
      return (
        <QueueOptionStepper
          queueId={queueId}
          updateOptions={updateOptions}
          options={options}
        />
      );
    }
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <MessageSquare className="h-12 w-12 mb-3" style={{ color: '#DDDDDD' }} />
        <p className="text-sm text-gray-500 mb-4">
          Nenhuma opção cadastrada ainda
        </p>
        <p className="text-xs text-gray-400">
          Clique em "Adicionar Opção" para criar a primeira opção
        </p>
      </div>
    );
  };

  const updateOptions = () => {
    setOptions([...options]);
  };

  const addOption = () => {
    const newOption = {
      title: "",
      message: "",
      edition: true,
      option: options.length + 1,
      queueId,
      parentId: null,
      children: [],
    };
    setOptions([...options, newOption]);
  };

  const handleAddOptionClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addOption();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium" style={{ color: '#1E1E1E' }}>
            Opções de Menu
          </Label>
          <p className="text-xs text-gray-500 mt-1">
            Configure as opções que serão exibidas no menu interativo
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddOptionClick}
          type="button"
          className="h-9 px-4"
          style={{
            borderColor: '#00142a',
            color: '#00142a',
            borderRadius: '100px',
            fontSize: '12px',
            fontWeight: '500'
          }}
        >
          <Plus className="h-3 w-3 mr-2" />
          Adicionar Opção
        </Button>
      </div>
      
      <div className="border rounded-lg p-4" style={{ borderColor: '#DDDDDD', backgroundColor: '#FAFAFA' }}>
        {renderStepper()}
      </div>
    </div>
  );
}

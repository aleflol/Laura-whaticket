import React from 'react';

const TailwindTest = () => {
  return (
    <div className="p-8 max-w-md mx-auto bg-white rounded-xl shadow-lg space-y-4">
      <div className="text-center">
        <h1 className="text-display-md text-primary-900">
          Tailwind CSS Funcionando!
        </h1>
        <p className="text-text-md text-gray-600">
          Laura Design System + Tailwind CSS
        </p>
      </div>
      
      <div className="space-y-3">
        <button className="btn-primary w-full">
          Botão Primário
        </button>
        
        <button className="btn-secondary w-full">
          Botão Secundário
        </button>
      </div>
      
      <div className="grid grid-cols-3 gap-2">
        <div className="badge-success">
          Sucesso
        </div>
        <div className="badge-warning">
          Aviso
        </div>
        <div className="badge-error">
          Erro
        </div>
      </div>
      
      <div className="card">
        <h3 className="text-text-lg font-semibold text-gray-900 mb-2">
          Card de Exemplo
        </h3>
        <p className="text-text-sm text-gray-600">
          Este é um exemplo de card usando as classes do Tailwind CSS com o Laura Design System.
        </p>
      </div>
      
      <input 
        type="text" 
        placeholder="Campo de texto"
        className="input-field"
      />
      
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-4 rounded-lg">
        <p className="text-white font-medium">
          Gradiente com cores do Laura Design System
        </p>
      </div>
    </div>
  );
};

export default TailwindTest;
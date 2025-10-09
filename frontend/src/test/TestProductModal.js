// Teste de importação do ProductModal
import React from 'react';
import ProductModal from '../components/ProductModal';

// Teste básico para verificar se o componente é importado corretamente
const TestProductModal = () => {
  return (
    <div>
      <h1>Teste ProductModal</h1>
      <ProductModal open={false} onClose={() => {}} onSuccess={() => {}} />
    </div>
  );
};

export default TestProductModal;
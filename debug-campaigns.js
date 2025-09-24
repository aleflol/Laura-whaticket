// Debug script para verificar as campanhas
console.log("Verificando configuração de campanhas:");
console.log("localStorage.cshow:", localStorage.getItem("cshow"));
console.log("Todas as chaves do localStorage:");
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  console.log(`${key}: ${localStorage.getItem(key)}`);
}

// Para habilitar as campanhas:
// localStorage.setItem("cshow", "true");
// Depois recarregue a página
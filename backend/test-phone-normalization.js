// Teste para verificar se a normalização de telefone está funcionando corretamente

// Simular a função de normalização atualizada
function normalizePhoneNumber(phoneNumber) {
  if (!phoneNumber) return "";
  
  // Remove todos os caracteres não numéricos
  let cleanNumber = phoneNumber.replace(/\D/g, "");
  
  // Se o número tem 10 ou 11 dígitos (padrão brasileiro sem código do país), adiciona 55
  if ((cleanNumber.length === 10 || cleanNumber.length === 11) && !cleanNumber.startsWith("55")) {
    cleanNumber = "55" + cleanNumber;
  }
  
  return cleanNumber;
}

// Testes com diferentes formatos de telefone
const testCases = [
  // Números com formatação, sem código do país
  { input: "(11) 99999-9999", expected: "5511999999999", description: "Celular SP com formatação" },
  { input: "11 99999-9999", expected: "5511999999999", description: "Celular SP com espaços" },
  { input: "11999999999", expected: "5511999999999", description: "Celular SP limpo" },
  
  // Números com código do país
  { input: "+55 (11) 99999-9999", expected: "5511999999999", description: "Celular SP com +55" },
  { input: "5511999999999", expected: "5511999999999", description: "Celular SP com 55 já presente" },
  
  // Números de outros estados
  { input: "(21) 99999-9999", expected: "5521999999999", description: "Celular RJ" },
  { input: "(85) 99999-9999", expected: "5585999999999", description: "Celular CE" },
  
  // Telefones fixos
  { input: "(11) 3333-3333", expected: "55113333333", description: "Fixo SP 8 dígitos" },
  { input: "(11) 33333-3333", expected: "551133333333", description: "Fixo SP 9 dígitos" },
  
  // Casos especiais
  { input: "559999999999", expected: "559999999999", description: "Número com 55 (12 dígitos)" },
  { input: "123456789", expected: "123456789", description: "Número muito curto (sem alteração)" },
  { input: "", expected: "", description: "String vazia" }
];

console.log("=== TESTE DE NORMALIZAÇÃO DE TELEFONE ===\n");

let allPassed = true;

testCases.forEach((testCase, index) => {
  const result = normalizePhoneNumber(testCase.input);
  const passed = result === testCase.expected;
  
  if (!passed) allPassed = false;
  
  console.log(`Teste ${index + 1}: ${testCase.description}`);
  console.log(`  Entrada: "${testCase.input}"`);
  console.log(`  Esperado: "${testCase.expected}"`);
  console.log(`  Resultado: "${result}"`);
  console.log(`  Status: ${passed ? "✅ PASSOU" : "❌ FALHOU"}\n`);
});

console.log("=== RESULTADO FINAL ===");
console.log(`${allPassed ? "✅ TODOS OS TESTES PASSARAM" : "❌ ALGUNS TESTES FALHARAM"}`);

if (allPassed) {
  console.log("\n🎉 A normalização está funcionando corretamente!");
  console.log("🔧 Agora os pedidos vão usar o mesmo padrão de número que o sistema de tickets.");
} else {
  console.log("\n⚠️ Há problemas na normalização que precisam ser corrigidos.");
}

console.log("\n=== TESTE CONCLUÍDO ===");
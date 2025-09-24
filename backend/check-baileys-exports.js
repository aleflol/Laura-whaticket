// Verificar exportações do Baileys
const baileys = require('baileys');

console.log('🔍 Verificando exportações do Baileys...');
console.log('📋 Tipos disponíveis:');

// Verificar se os tipos estão disponíveis
const availableExports = Object.keys(baileys);
console.log('- Exports encontrados:', availableExports.length);

// Verificar tipos específicos
const typesToCheck = [
  'MessageUpsertType',
  'proto', 
  'WAMessage',
  'WASocket',
  'makeWASocket'
];

typesToCheck.forEach(type => {
  console.log(`- ${type}:`, baileys[type] ? '✅ Disponível' : '❌ Não encontrado');
});

// Verificar se MessageUpsertType tem os valores corretos
if (baileys.MessageUpsertType) {
  console.log('\n📋 MessageUpsertType valores:');
  console.log(baileys.MessageUpsertType);
}

console.log('\n✅ Verificação concluída');
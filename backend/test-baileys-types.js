// Script para testar os tipos do Baileys e verificar eventos
const { makeWASocket, useMultiFileAuthState } = require('baileys');

console.log('🔍 Verificando tipos e eventos disponíveis no Baileys...');

// Verificar se os tipos estão corretos
const testSocket = makeWASocket({
  auth: undefined, // só para teste
  printQRInTerminal: false
});

console.log('📋 Eventos disponíveis no socket:');
console.log('- messages.upsert:', typeof testSocket.ev.on);

// Verificar interfaces
console.log('\n📋 Testando estrutura de messageUpsert:');
testSocket.ev.on('messages.upsert', (messageUpsert) => {
  console.log('✅ messageUpsert funcionando');
  console.log('- Estrutura:', Object.keys(messageUpsert));
  console.log('- Tipo messages:', Array.isArray(messageUpsert.messages));
  console.log('- Tipo type:', typeof messageUpsert.type);
});

console.log('\n✅ Teste de tipos concluído');
testSocket.end();
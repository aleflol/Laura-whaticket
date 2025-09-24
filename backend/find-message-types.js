// Verificar todos os exports do Baileys
const baileys = require('baileys');

console.log('🔍 Todos os exports do Baileys:');
const availableExports = Object.keys(baileys);

// Procurar por tipos relacionados a mensagens
const messageTypes = availableExports.filter(exp => 
  exp.toLowerCase().includes('message') || 
  exp.toLowerCase().includes('upsert') ||
  exp.toLowerCase().includes('socket') ||
  exp.toLowerCase().includes('wa')
);

console.log('\n📋 Tipos relacionados a mensagens/socket:');
messageTypes.forEach(type => {
  console.log(`- ${type}`);
});

// Verificar se há algum tipo MessageUpsert
const upsertTypes = availableExports.filter(exp => 
  exp.toLowerCase().includes('upsert')
);

console.log('\n📋 Tipos Upsert encontrados:');
upsertTypes.forEach(type => {
  console.log(`- ${type}:`, typeof baileys[type]);
});

console.log('\n✅ Busca concluída');
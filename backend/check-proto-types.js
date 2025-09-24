// Verificar tipos dentro do WAProto
const { WAProto } = require('baileys');

console.log('🔍 Verificando tipos dentro do WAProto...');

if (WAProto) {
  console.log('📋 WAProto disponível');
  
  // Verificar se há MessageUpsertType ou similar
  const protoKeys = Object.keys(WAProto);
  console.log('- Chaves no WAProto:', protoKeys.length);
  
  const messageRelated = protoKeys.filter(key => 
    key.toLowerCase().includes('message') || 
    key.toLowerCase().includes('upsert')
  );
  
  console.log('\n📋 Tipos relacionados a mensagens no WAProto:');
  messageRelated.forEach(type => {
    console.log(`- ${type}`);
  });
  
} else {
  console.log('❌ WAProto não encontrado');
}

// Verificar também proto
const { proto } = require('baileys');
if (proto) {
  console.log('\n📋 proto disponível');
  const protoWebMessage = proto.WebMessageInfo;
  if (protoWebMessage) {
    console.log('- WebMessageInfo disponível ✅');
  }
} else {
  console.log('❌ proto não encontrado');
}

console.log('\n✅ Verificação concluída');
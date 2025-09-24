const { Sequelize } = require('sequelize');

// Configurações do banco
const sequelize = new Sequelize('laura_whaticket', 'laura_user', 'laura_password123', {
  host: 'localhost',
  port: 5433,
  dialect: 'postgres',
  logging: false
});

async function enableWhatsappSession() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado ao banco de dados');

    // Reabilitar a sessão WhatsApp para teste
    console.log('\n🔄 Reabilitando sessão WhatsApp...');
    await sequelize.query(`
      UPDATE "Whatsapps" 
      SET status = 'DISCONNECTED', qrcode = '', session = '', retries = 0
      WHERE id = 1
    `);
    console.log('✅ Sessão reabilitada para DISCONNECTED');

    // Verificar o resultado
    const [sessions] = await sequelize.query('SELECT id, name, status FROM "Whatsapps" WHERE id = 1');
    console.log('\n📱 Estado da sessão:');
    sessions.forEach(session => {
      console.log(`- ID: ${session.id}, Nome: ${session.name}, Status: ${session.status}`);
    });

    console.log('\n🎯 Sessão pronta! Agora você pode:');
    console.log('1. Compilar e reiniciar o backend');
    console.log('2. Usar a nova versão do Baileys (6.7.8) com funcionalidades restauradas');

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await sequelize.close();
  }
}

enableWhatsappSession();
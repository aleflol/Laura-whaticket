const { Sequelize } = require('sequelize');

// Configurações do banco
const sequelize = new Sequelize('laura_whaticket', 'laura_user', 'laura_password123', {
  host: 'localhost',
  port: 5433,
  dialect: 'postgres',
  logging: false
});

async function stopWhatsappSession() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado ao banco de dados');

    // Desabilitar a sessão problemática
    console.log('\n🛑 Desabilitando sessão WhatsApp...');
    await sequelize.query(`
      UPDATE "Whatsapps" 
      SET status = 'DISABLED', qrcode = '', session = '', retries = 0
      WHERE id = 1
    `);
    console.log('✅ Sessão desabilitada');

    // Verificar o resultado
    const [sessions] = await sequelize.query('SELECT id, name, status FROM "Whatsapps" WHERE id = 1');
    console.log('\n📱 Estado da sessão:');
    sessions.forEach(session => {
      console.log(`- ID: ${session.id}, Nome: ${session.name}, Status: ${session.status}`);
    });

    console.log('\n🎯 Sessão parada! Agora você pode:');
    console.log('1. Reiniciar o backend (deve parar o loop)');
    console.log('2. Ir na interface e reativar a sessão quando necessário');

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await sequelize.close();
  }
}

stopWhatsappSession();
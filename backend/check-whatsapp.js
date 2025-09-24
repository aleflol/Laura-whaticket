const { Sequelize } = require('sequelize');

// Configurações do banco (mesmas do .env)
const sequelize = new Sequelize('laura_whaticket', 'laura_user', 'laura_password123', {
  host: 'localhost',
  port: 5433,
  dialect: 'postgres',
  logging: false
});

async function checkWhatsappSessions() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado ao banco de dados');

    // Verificar sessões WhatsApp
    const [sessions] = await sequelize.query('SELECT id, name, status, qrcode FROM "Whatsapps"');
    
    console.log('\n📱 Sessões WhatsApp encontradas:');
    sessions.forEach(session => {
      console.log(`- ID: ${session.id}, Nome: ${session.name}, Status: ${session.status}`);
      console.log(`  QR Code: ${session.qrcode ? 'Presente' : 'Ausente'}`);
    });

    if (sessions.length === 0) {
      console.log('❌ Nenhuma sessão WhatsApp encontrada');
      console.log('💡 Você precisa criar uma conexão WhatsApp através da interface');
    } else {
      // Limpar sessões problemáticas
      console.log('\n🧹 Limpando sessões problemáticas...');
      await sequelize.query(`
        UPDATE "Whatsapps" 
        SET status = 'DISCONNECTED', qrcode = '', session = '' 
        WHERE status != 'CONNECTED'
      `);
      console.log('✅ Sessões limpas');
    }

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkWhatsappSessions();
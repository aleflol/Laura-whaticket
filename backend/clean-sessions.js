const { Sequelize } = require('sequelize');
const Redis = require('ioredis');

// Configurações do banco
const sequelize = new Sequelize('laura_whaticket', 'laura_user', 'laura_password123', {
  host: 'localhost',
  port: 5433,
  dialect: 'postgres',
  logging: false
});

// Configurações do Redis
const redis = new Redis({
  host: 'localhost',
  port: 6380,
  password: 'redis_pass'
});

async function cleanWhatsappSessions() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado ao banco e Redis');

    // 1. Limpar dados do Redis
    console.log('\n🧹 Limpando cache Redis...');
    const keys = await redis.keys('sessions:*');
    if (keys.length > 0) {
      await redis.del(keys);
      console.log(`✅ ${keys.length} chaves de sessão removidas do Redis`);
    } else {
      console.log('ℹ️  Nenhuma sessão encontrada no Redis');
    }

    // 2. Resetar status no banco
    console.log('\n🔄 Resetando status das sessões no banco...');
    await sequelize.query(`
      UPDATE "Whatsapps" 
      SET status = 'DISCONNECTED', qrcode = '', session = '', retries = 0
    `);
    console.log('✅ Status das sessões resetado');

    // 3. Verificar o resultado
    const [sessions] = await sequelize.query('SELECT id, name, status FROM "Whatsapps"');
    console.log('\n📱 Estado atual das sessões:');
    sessions.forEach(session => {
      console.log(`- ID: ${session.id}, Nome: ${session.name}, Status: ${session.status}`);
    });

    console.log('\n🎯 Próximos passos:');
    console.log('1. Reinicie o backend (Ctrl+C e npm start)');
    console.log('2. Acesse a interface web');
    console.log('3. Vá em Conexões > Editar a sessão "Suporte"');
    console.log('4. Clique em "Conectar" para gerar novo QR Code');

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await sequelize.close();
    redis.disconnect();
  }
}

cleanWhatsappSessions();
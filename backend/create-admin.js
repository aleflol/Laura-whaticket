const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');

// Configurações do banco (mesmas do .env)
const sequelize = new Sequelize('laura_whaticket', 'laura_user', 'laura_password123', {
  host: 'localhost',
  port: 5433,
  dialect: 'postgres',
  logging: false
});

async function createAdminUser() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado ao banco de dados');

    // Primeiro, verifica se existe uma empresa
    const [companies] = await sequelize.query('SELECT id FROM "Companies" LIMIT 1');
    let companyId = 1;
    
    if (companies.length === 0) {
      // Criar empresa padrão se não existir
      await sequelize.query(`
        INSERT INTO "Companies" (name, "createdAt", "updatedAt") 
        VALUES ('Empresa Padrão', NOW(), NOW()) 
        RETURNING id
      `);
      console.log('✅ Empresa padrão criada');
    }

    // Verifica se já existe um usuário admin
    const [existingUsers] = await sequelize.query('SELECT id FROM "Users" WHERE email = \'admin@admin.com\'');
    
    if (existingUsers.length > 0) {
      console.log('⚠️  Usuário admin já existe');
      return;
    }

    // Hash da senha
    const passwordHash = await bcrypt.hash('123456', 8);

    // Criar usuário admin
    await sequelize.query(`
      INSERT INTO "Users" (name, email, profile, "passwordHash", "companyId", "super", "createdAt", "updatedAt") 
      VALUES ('Admin', 'admin@admin.com', 'admin', '${passwordHash}', ${companyId}, true, NOW(), NOW())
    `);

    console.log('🎉 Usuário admin criado com sucesso!');
    console.log('📧 Email: admin@admin.com');
    console.log('🔑 Senha: 123456');
    console.log('👑 Super Admin: Sim');

  } catch (error) {
    console.error('❌ Erro ao criar usuário admin:', error.message);
  } finally {
    await sequelize.close();
  }
}

createAdminUser();
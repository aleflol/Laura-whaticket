import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Inserir configuração de pedidos para todas as empresas existentes
    await queryInterface.sequelize.query(`
      INSERT INTO "Settings" ("key", "value", "companyId", "createdAt", "updatedAt")
      SELECT 'ordersEnabled', 'false', id, NOW(), NOW()
      FROM "Companies"
      WHERE NOT EXISTS (
        SELECT 1 FROM "Settings" 
        WHERE "key" = 'ordersEnabled' AND "companyId" = "Companies".id
      );
    `);
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(`
      DELETE FROM "Settings" WHERE "key" = 'ordersEnabled';
    `);
  }
};
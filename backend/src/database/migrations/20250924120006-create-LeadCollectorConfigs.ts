import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("LeadCollectorConfigs", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      source: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "n8n, apify, google_maps, instagram, facebook, linkedin"
      },
      config: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: "Configurações específicas da fonte"
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      webhookUrl: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: "URL do webhook para receber dados"
      },
      apiKey: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: "Chave de API se necessário"
      },
      fieldMapping: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: "Mapeamento de campos (nome, telefone, email, etc.)"
      },
      filters: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: "Filtros para coleta (localização, palavras-chave, etc.)"
      },
      lastSyncAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      totalCollected: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      errorCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      lastError: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      companyId: {
        type: DataTypes.INTEGER,
        references: { model: "Companies", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.dropTable("LeadCollectorConfigs");
  }
};
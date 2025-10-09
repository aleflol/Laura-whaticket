import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("LeadLists", {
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
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      source: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "n8n, apify, manual, google_maps, instagram, facebook, linkedin"
      },
      sourceConfig: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: "Configurações específicas da fonte"
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "ATIVA",
        comment: "ATIVA, INATIVA, COLETANDO, FINALIZADA"
      },
      totalLeads: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      convertedToContacts: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      lastSyncAt: {
        type: DataTypes.DATE,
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
    return queryInterface.dropTable("LeadLists");
  }
};
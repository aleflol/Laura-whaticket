import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("CampaignContactStages", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: "Dados extras (tags, observações, score, etc.)"
      },
      movedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        comment: "Quando foi movido para esta coluna"
      },
      previousStageId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: "ID da coluna anterior"
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Observações sobre o contato nesta etapa"
      },
      campaignStageId: {
        type: DataTypes.INTEGER,
        references: { model: "CampaignStages", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      contactListItemId: {
        type: DataTypes.INTEGER,
        references: { model: "ContactListItems", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        allowNull: false
      },
      movedByUserId: {
        type: DataTypes.INTEGER,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        allowNull: true,
        comment: "Usuário que moveu (manual) ou null (automático)"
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
    return queryInterface.dropTable("CampaignContactStages");
  }
};
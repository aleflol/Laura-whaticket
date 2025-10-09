import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("CampaignStages", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "Enviado, Não Respondeu, Respondeu, Produtos, etc."
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "sent, no_response, responded, products"
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      color: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "#1976d2",
        comment: "Cor da coluna no Kanban"
      },
      icon: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "inbox",
        comment: "Ícone da coluna"
      },
      order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: "Ordem da coluna"
      },
      isDefault: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "Se é uma coluna padrão do sistema"
      },
      autoMoveRules: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: "Regras para mover contatos automaticamente"
      },
      actions: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: "Ações disponíveis para contatos nesta coluna"
      },
      campaignBoardId: {
        type: DataTypes.INTEGER,
        references: { model: "CampaignBoards", key: "id" },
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
    return queryInterface.dropTable("CampaignStages");
  }
};
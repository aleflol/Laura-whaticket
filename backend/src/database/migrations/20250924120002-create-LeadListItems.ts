import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("LeadListItems", {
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
      number: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "Número WhatsApp"
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true
      },
      customFields: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: "Campos extras coletados (empresa, cargo, etc.)"
      },
      source: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: "Fonte específica (Google Maps, Instagram post, etc.)"
      },
      sourceUrl: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: "URL original onde foi coletado"
      },
      isConverted: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "Se já foi convertido para ContactListItem"
      },
      convertedAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      quality: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 5,
        comment: "Score de qualidade do lead (1-10)"
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      leadListId: {
        type: DataTypes.INTEGER,
        references: { model: "LeadLists", key: "id" },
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
    return queryInterface.dropTable("LeadListItems");
  }
};
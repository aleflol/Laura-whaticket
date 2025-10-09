import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return Promise.all([
      queryInterface.addColumn("Products", "image", {
        type: DataTypes.TEXT,
        allowNull: true
      }),
      queryInterface.addColumn("Products", "storeLink", {
        type: DataTypes.TEXT,
        allowNull: true
      })
    ]);
  },

  down: (queryInterface: QueryInterface) => {
    return Promise.all([
      queryInterface.removeColumn("Products", "image"),
      queryInterface.removeColumn("Products", "storeLink")
    ]);
  }
};
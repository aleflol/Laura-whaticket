import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Esta migration será executada depois que um CampaignBoard for criado
    // por trigger ou pelo serviço. Por enquanto, só criamos a estrutura.
    return Promise.resolve();
  },

  down: async (queryInterface: QueryInterface) => {
    return Promise.resolve();
  }
};
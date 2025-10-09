import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Índices para LeadLists
    await queryInterface.addIndex("LeadLists", ["companyId"]);
    await queryInterface.addIndex("LeadLists", ["source"]);
    await queryInterface.addIndex("LeadLists", ["status"]);

    // Índices para LeadListItems
    await queryInterface.addIndex("LeadListItems", ["leadListId"]);
    await queryInterface.addIndex("LeadListItems", ["number"]);
    await queryInterface.addIndex("LeadListItems", ["isConverted"]);
    await queryInterface.addIndex("LeadListItems", ["quality"]);

    // Índices para CampaignBoards
    await queryInterface.addIndex("CampaignBoards", ["campaignId"], { unique: true });
    await queryInterface.addIndex("CampaignBoards", ["companyId"]);

    // Índices para CampaignStages
    await queryInterface.addIndex("CampaignStages", ["campaignBoardId"]);
    await queryInterface.addIndex("CampaignStages", ["slug"]);
    await queryInterface.addIndex("CampaignStages", ["order"]);

    // Índices para CampaignContactStages
    await queryInterface.addIndex("CampaignContactStages", ["campaignStageId"]);
    await queryInterface.addIndex("CampaignContactStages", ["contactListItemId"]);
    await queryInterface.addIndex("CampaignContactStages", ["campaignStageId", "contactListItemId"], { 
      unique: true,
      name: "unique_contact_stage"
    });
    await queryInterface.addIndex("CampaignContactStages", ["movedAt"]);
    await queryInterface.addIndex("CampaignContactStages", ["movedByUserId"]);

    // Índices para LeadCollectorConfigs
    await queryInterface.addIndex("LeadCollectorConfigs", ["companyId"]);
    await queryInterface.addIndex("LeadCollectorConfigs", ["source"]);
    await queryInterface.addIndex("LeadCollectorConfigs", ["isActive"]);

    return Promise.resolve();
  },

  down: async (queryInterface: QueryInterface) => {
    // Remove índices na ordem inversa
    await queryInterface.removeIndex("LeadCollectorConfigs", ["isActive"]);
    await queryInterface.removeIndex("LeadCollectorConfigs", ["source"]);
    await queryInterface.removeIndex("LeadCollectorConfigs", ["companyId"]);

    await queryInterface.removeIndex("CampaignContactStages", ["movedByUserId"]);
    await queryInterface.removeIndex("CampaignContactStages", ["movedAt"]);
    await queryInterface.removeIndex("CampaignContactStages", "unique_contact_stage");
    await queryInterface.removeIndex("CampaignContactStages", ["contactListItemId"]);
    await queryInterface.removeIndex("CampaignContactStages", ["campaignStageId"]);

    await queryInterface.removeIndex("CampaignStages", ["order"]);
    await queryInterface.removeIndex("CampaignStages", ["slug"]);
    await queryInterface.removeIndex("CampaignStages", ["campaignBoardId"]);

    await queryInterface.removeIndex("CampaignBoards", ["companyId"]);
    await queryInterface.removeIndex("CampaignBoards", ["campaignId"]);

    await queryInterface.removeIndex("LeadListItems", ["quality"]);
    await queryInterface.removeIndex("LeadListItems", ["isConverted"]);
    await queryInterface.removeIndex("LeadListItems", ["number"]);
    await queryInterface.removeIndex("LeadListItems", ["leadListId"]);

    await queryInterface.removeIndex("LeadLists", ["status"]);
    await queryInterface.removeIndex("LeadLists", ["source"]);
    await queryInterface.removeIndex("LeadLists", ["companyId"]);

    return Promise.resolve();
  }
};
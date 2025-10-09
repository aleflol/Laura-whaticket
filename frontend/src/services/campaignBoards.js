import api from "./api";

export const getCampaignBoard = (campaignId) => {
  return api.request({
    url: `/campaigns/${campaignId}/board`,
    method: "GET"
  });
};

export const createCampaignBoard = (campaignId, data) => {
  return api.request({
    url: `/campaigns/${campaignId}/board`,
    method: "POST",
    data
  });
};

export const getCampaignBoardStats = (campaignId) => {
  return api.request({
    url: `/campaigns/${campaignId}/board/stats`,
    method: "GET"
  });
};

export const moveContactInBoard = (campaignId, data) => {
  return api.request({
    url: `/campaigns/${campaignId}/board/move`,
    method: "PUT",
    data
  });
};

export const bulkSendToStage = (campaignId, data) => {
  return api.request({
    url: `/campaigns/${campaignId}/board/bulk-send`,
    method: "POST",
    data
  });
};
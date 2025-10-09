import api from "./api";

export const createLeadList = (data) => {
  return api.request({
    url: "/leadlists",
    method: "POST",
    data
  });
};

export const getLeadLists = (params) => {
  return api.request({
    url: "/leadlists",
    method: "GET",
    params
  });
};

export const showLeadList = (leadListId) => {
  return api.request({
    url: `/leadlists/${leadListId}`,
    method: "GET"
  });
};

export const updateLeadList = (leadListId, data) => {
  return api.request({
    url: `/leadlists/${leadListId}`,
    method: "PUT",
    data
  });
};

export const deleteLeadList = (leadListId) => {
  return api.request({
    url: `/leadlists/${leadListId}`,
    method: "DELETE"
  });
};

export const convertLeadListToContacts = (leadListId, data) => {
  return api.request({
    url: `/leadlists/${leadListId}/convert`,
    method: "POST",
    data
  });
};

export const addLeadsToList = (leadListId, data) => {
  return api.request({
    url: `/leadlists/${leadListId}/leads`,
    method: "POST",
    data
  });
};
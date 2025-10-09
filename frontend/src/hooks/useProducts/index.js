import api from "../../services/api";

const useProducts = () => {

  const list = async (params = {}) => {
    const { data } = await api.request({
      url: '/products',
      method: 'GET',
      params
    });
    return data;
  };

  const create = async (data) => {
    const response = await api.request({
      url: '/products',
      method: 'POST',
      data
    });
    return response.data;
  };

  const find = async (id) => {
    const { data } = await api.request({
      url: `/products/${id}`,
      method: 'GET'
    });
    return data;
  };

  const update = async (id, data) => {
    const response = await api.request({
      url: `/products/${id}`,
      method: 'PUT',
      data
    });
    return response.data;
  };

  const remove = async (id) => {
    await api.request({
      url: `/products/${id}`,
      method: 'DELETE'
    });
  };

  const bulkDelete = async (productIds) => {
    await api.request({
      url: '/products/bulk-delete',
      method: 'POST',
      data: { productIds }
    });
  };

  const duplicate = async (id) => {
    const response = await api.request({
      url: `/products/${id}/duplicate`,
      method: 'POST'
    });
    return response.data;
  };

  return {
    list,
    create,
    find,
    update,
    remove,
    bulkDelete,
    duplicate
  };
};

export default useProducts;
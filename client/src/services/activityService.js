import api from "./api";

const getActivities = async (filters = {}) => {
  const response = await api.get("/activities", {
    params: filters,
  });
  return response.data;
};

const activityService = {
  getActivities,
};

export default activityService;

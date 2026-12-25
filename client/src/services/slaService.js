import api from "./api";

const getPolicies = async () => {
  const response = await api.get("/sla");
  return response.data;
};

const getOverview = async () => {
  const response = await api.get("/sla/overview");
  return response.data;
};

const updatePolicy = async (priority, policyData) => {
  const response = await api.patch(`/sla/${priority}`, policyData);
  return response.data;
};

const slaService = {
  getPolicies,
  getOverview,
  updatePolicy,
};

export default slaService;

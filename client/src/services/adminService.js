
import api from "./api";

const getAllUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

const resetTechnicianPassword = async (userId) => {
  const response = await api.post(`/users/${userId}/reset-password`);
  return response.data;
};

const createTechnician = async (technicianData) => {
  const response = await api.post("/users/technicians", technicianData);
  return response.data;
};

const adminService = {
  getAllUsers,
  createTechnician,
  resetTechnicianPassword,
};

export default adminService;


import api from "./api";

const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

const register = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Verify the existing HTTP-only cookie session
const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

const changePassword = async (passwordData) => {
  const response = await api.put("/auth/change-password", passwordData);
  return response.data;
};

const updateProfile = async (profileData) => {
  const response = await api.patch("/auth/profile", profileData);
  return response.data;
};

const logout = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

const authService = {
  login,
  register,
  getCurrentUser,
  changePassword,
  updateProfile,
  logout
};

export default authService;


import api from "./api";

const getCategories = async () => {
  const response = await api.get("/categories");
  return response.data;
};

const createCategory = async (categoryData) => {
  const response = await api.post("/categories", categoryData);
  return response.data;
};

const updateCategory = async (categoryId, categoryData) => {
  const response = await api.patch(
    `/categories/${categoryId}`,
    categoryData
  );
  return response.data;
};

const categoryService = {
  getCategories,
  createCategory,
  updateCategory,
};

export default categoryService;

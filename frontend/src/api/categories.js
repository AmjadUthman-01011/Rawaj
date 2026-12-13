import api from "./axios";

// Get all active categories with pagination
export async function getAllCategories(page = 1, limit = 10) {
  const response = await api.get("/categories", {
    params: { page, limit }
  });

  return response.data;
}

// Get featured categories with pagination
export async function getFeaturedCategories(page = 1, limit = 10) {
  const response = await api.get("/categories/featured", {
    params: { page, limit }
  });

  return response.data;
}

// Get category by ID
export async function getCategoryById(id) {
  const response = await api.get(`/categories/${id}`);

  return response.data;
}
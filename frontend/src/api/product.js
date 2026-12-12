import api from "./axios";

// Get all products with pagination
export async function getAllProducts(page = 1, limit = 10) {
  const response = await api.get("/products", {
    params: { page, limit }
  });

  return response.data;
}

// Get product by ID
export async function getProductById(id) {
  const response = await api.get(`/products/${id}`);

  return response.data;
}
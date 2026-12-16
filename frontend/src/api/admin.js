import api from "./axios";

// Products
export async function createProduct(product) {
  return (await api.post("/products", { data: product })).data;
}
export async function updateProduct(id, product) {
  return (await api.put(`/products/${id}`, { data: product })).data;
}
export async function deleteProduct(id) {
  return (await api.delete(`/products/${id}`)).data;
}
export async function uploadProductImage(id, file) {
  const form = new FormData();
  form.append("files", file); // field name must be "files"
  const response = await api.post(`/products/${id}/upload`, form, {
    headers: { "Content-Type": undefined }, // let the browser set the multipart boundary
    timeout: 30000,
  });
  return response.data;
}

// Categories
export async function createCategory(category) {
  return (await api.post("/categories", { data: category })).data;
}
export async function updateCategory(id, category) {
  return (await api.put(`/categories/${id}`, { data: category })).data;
}
export async function deleteCategory(id) {
  return (await api.delete(`/categories/${id}`)).data;
}
export async function uploadCategoryImage(id, file) {
  const form = new FormData();
  form.append("files", file);
  const response = await api.post(`/categories/${id}/upload`, form, {
    headers: { "Content-Type": undefined },
    timeout: 30000,
  });
  return response.data;
}

// Orders (later)
export async function getAllOrders(params = {}) {
  return (await api.get("/orders", { params })).data;
}
export async function updateOrderStatus(id, status) {
  return (await api.put(`/orders/${id}/status`, { status })).data;
}
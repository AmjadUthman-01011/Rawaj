import api from "./axios";

export async function getAdminDashboard(range = "30d") {
  return (await api.get("/admin/dashboard", { params: { range } })).data;
}

// Product catalog
export async function getProducts(params = {}) {
  const hasSearch = typeof params.search === "string" && params.search.trim();
  const endpoint = hasSearch ? "/products/search" : "/products";
  return (await api.get(endpoint, { params })).data;
}

export async function getProduct(id) {
  return (await api.get(`/products/${encodeURIComponent(id)}`)).data;
}

export async function getAdminProduct(id) {
  return (await api.get(`/admin/products/${encodeURIComponent(id)}`)).data;
}

export async function createProduct(product) {
  return (await api.post("/products", { data: product })).data;
}

export async function updateProduct(id, product) {
  return (await api.put(`/products/${encodeURIComponent(id)}`, { data: product })).data;
}

export async function deleteProduct(id) {
  return (await api.delete(`/products/${encodeURIComponent(id)}`)).data;
}

export async function uploadProductImage(id, file) {
  const form = new FormData();
  form.append("files", file); // field name must be "files"
  const response = await api.post(`/products/${encodeURIComponent(id)}/upload`, form, {
    headers: { "Content-Type": undefined }, // let the browser set the multipart boundary
    timeout: 30000,
  });
  return response.data;
}

// Category catalog
export async function getCategories(params = {}) {
  return (await api.get("/categories", { params })).data;
}

export async function getAdminCategories(params = {}) {
  return (await api.get("/admin/categories", { params })).data;
}

export async function getAdminCategory(id) {
  return (await api.get(`/admin/categories/${encodeURIComponent(id)}`)).data;
}

export async function getCategory(id) {
  return (await api.get(`/categories/${encodeURIComponent(id)}`)).data;
}

export async function createCategory(category) {
  return (await api.post("/categories", { data: category })).data;
}

export async function updateCategory(id, category) {
  return (await api.put(`/categories/${encodeURIComponent(id)}`, { data: category })).data;
}

export async function deleteCategory(id) {
  return (await api.delete(`/categories/${encodeURIComponent(id)}`)).data;
}

export async function uploadCategoryImage(id, file) {
  const form = new FormData();
  form.append("files", file);
  const response = await api.post(`/categories/${encodeURIComponent(id)}/upload`, form, {
    headers: { "Content-Type": undefined },
    timeout: 30000,
  });
  return response.data;
}

// Order management
export async function getAllOrders(params = {}) {
  return (await api.get("/orders", { params })).data;
}

export async function getOrderById(id) {
  return (await api.get(`/orders/${encodeURIComponent(id)}`)).data;
}

export async function updateOrderStatus(id, status, paymentStatus) {
  return (await api.put(`/orders/${encodeURIComponent(id)}/status`, {
    status,
    paymentStatus,
  })).data;
}

export async function deleteOrder(id) {
  return (await api.delete(`/orders/${encodeURIComponent(id)}`)).data;
}

// Admin user directory
export async function getAdminUsers(params = {}) {
  return (await api.get("/admin/users", { params })).data;
}

export async function createAdminUser({ name, email }) {
  return (await api.post("/admin/users", { name, email })).data;
}

export async function updateAdminUserStatus(id, isActive) {
  return (await api.patch(`/admin/users/${encodeURIComponent(id)}/status`, { isActive })).data;
}

export async function deleteAdminUser(id) {
  return (await api.delete(`/admin/users/${encodeURIComponent(id)}`)).data;
}

import api from "./axios";

// Works for guests and logged-in users. The cookie, if present, links the order to the user.
export async function createOrder({ customer, shippingAddress, items, paymentMethod, notes }) {
  const response = await api.post("/orders", {
    customer,         // { email, fullName, phone }
    shippingAddress,  // { line1, line2, city, region, postalCode, country }
    items: items.map(({ productId, size, color, quantity }) => ({
      productId, size, color, quantity,
    })),
    paymentMethod,
    notes,
  });
  return response.data; // { data: { orderNumber, trackingToken, ... } }
}

// Logged-in users only
export async function getMyOrders(page = 1, limit = 10) {
  const response = await api.get("/orders/mine", { params: { page, limit } });
  return response.data;
}

export async function getAllMyOrders() {
  const pageSize = 100;
  const firstPage = await getMyOrders(1, pageSize);
  if (!firstPage?.success || !Array.isArray(firstPage.data)) return firstPage;

  const orders = [...firstPage.data];
  const totalPages = Number(firstPage.pagination?.totalPages) || 1;

  for (let page = 2; page <= totalPages; page += 1) {
    const response = await getMyOrders(page, pageSize);
    if (!response?.success || !Array.isArray(response.data)) {
      throw new Error(response?.message || "Unable to load all of your orders.");
    }
    orders.push(...response.data);
  }

  return { ...firstPage, data: orders };
}

export async function getMyOrderById(id) {
  const response = await api.get(`/orders/mine/${id}`);
  return response.data;
}

// Guests: order number + email together (POST so the email stays out of URLs and logs)
export async function trackOrder({ orderNumber, email }) {
  const response = await api.post("/orders/track", { orderNumber, email });
  return response.data;
}

// Guests: the link from the confirmation email
export async function trackOrderByToken(token) {
  const response = await api.get(`/orders/track/${encodeURIComponent(token)}`);
  return response.data;
}
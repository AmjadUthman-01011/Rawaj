import api from "./axios";

// Works for guests and logged-in users. The cookie, if present, links the order to the user.
export async function createOrder({ customer, shippingAddress, items, paymentMethod, notes }) {
  const response = await api.post("/orders", {
    customer,         // { email, firstName, lastName, phone }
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
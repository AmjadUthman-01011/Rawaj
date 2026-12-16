import api from "./axios";

export async function getCart() {
  return (await api.get("/cart")).data.data;
}

export async function mergeGuestCart() {
  return (await api.post("/cart/merge")).data.data;
}

export async function importLegacyCart(importId, items) {
  return (
    await api.post("/cart/import", {
      data: { importId, items },
    })
  ).data.data;
}

export async function addCartItem({ productId, variantId = null, quantity = 1 }) {
  return (
    await api.post("/cart/items", {
      data: { productId, variantId, quantity },
    })
  ).data.data;
}

export async function updateCartItem(itemId, quantity) {
  return (
    await api.patch(`/cart/items/${itemId}`, {
      data: { quantity },
    })
  ).data.data;
}

export async function removeCartItem(itemId) {
  return (await api.delete(`/cart/items/${itemId}`)).data.data;
}

export async function clearCart() {
  return (await api.delete("/cart")).data.data;
}

const cart = require("../controllers/cart");
const route = require("express").Router();
const { optionalAuth, requireAuth } = require("../middlewares/auth/auth");
const ensureGuestCartIdentity = require("../middlewares/auth/guestCart");

route.use(optionalAuth, ensureGuestCartIdentity);

route.get("/", cart.getCart);
route.post("/merge", requireAuth, cart.mergeGuestCart);
route.post("/import", cart.importLegacyCart);
route.post("/items", cart.addToCart);
route.patch("/items/:itemId", cart.updateCartItem);
route.delete("/items/:itemId", cart.removeCartItem);
route.delete("/", cart.clearCart);

module.exports = route;
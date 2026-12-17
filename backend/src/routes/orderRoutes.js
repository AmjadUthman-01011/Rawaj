const route = require("express").Router();
const order = require("../controllers/order");
const { optionalAuth, requireAuth, requireRole } = require("../middlewares/auth/auth");
const ensureGuestCartIdentity = require("../middlewares/auth/guestCart");
const { orderLimiter, trackingLimiter } = require("../middlewares/auth/rateLimiters");

route.post("/", orderLimiter, optionalAuth, ensureGuestCartIdentity, order.createOrder);

route.get("/mine", requireAuth, order.getMyOrders);
route.get("/mine/:id", requireAuth, order.getMyOrderById);

route.post("/track", trackingLimiter, order.trackOrder);
route.get("/track/:token", trackingLimiter, order.trackOrderByToken);

route.get("/", requireAuth, requireRole("admin"), order.getOrders);
route.get("/:id", requireAuth, requireRole("admin"), order.getOrderById);
route.put("/:id/status", requireAuth, requireRole("admin"), order.updateOrderStatus);
route.delete("/:id", requireAuth, requireRole("admin"), order.deleteOrder);

module.exports = route;

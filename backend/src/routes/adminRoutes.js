const route = require("express").Router();
const adminUsers = require("../controllers/adminUsers");
const products = require("../controllers/products");
const { requireAuth, requireRole } = require("../middlewares/auth/auth");

route.use(requireAuth, requireRole("admin"));

route.get("/products/:id", products.getAdminProductById);
route.get("/users", adminUsers.getAdminUsers);
route.post("/users", adminUsers.createAdminUser);
route.patch("/users/:id/status", adminUsers.updateAdminUserStatus);
route.delete("/users/:id", adminUsers.deleteAdminUser);

module.exports = route;

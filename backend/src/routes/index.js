const route = require("express").Router();
const productRoutes = require("./productRoutes");
const categoryRoutes = require("./categoryRoutes");
const authRoutes = require("./authRoutes");
const cartRoutes = require("./cartRoutes");

route.use("/auth", authRoutes);
route.use("/products", productRoutes);
route.use("/categories", categoryRoutes);
route.use("/cart", cartRoutes);
module.exports = route;
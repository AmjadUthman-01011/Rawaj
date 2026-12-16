const route = require("express").Router();
const productRoutes = require("./productRoutes");
const categoryRoutes = require("./categoryRoutes");
const authRoutes = require("./authRoutes");

route.use("/auth", authRoutes);
route.use("/products", productRoutes);
route.use("/categories", categoryRoutes);

module.exports = route;
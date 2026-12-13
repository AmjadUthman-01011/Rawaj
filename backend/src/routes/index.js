const route = require("express").Router();
const productRoutes = require("./productRoutes");
const categoryRoutes = require("./categoryRoutes");

route.use("/products", productRoutes);
route.use("/categories", categoryRoutes);

module.exports = route;
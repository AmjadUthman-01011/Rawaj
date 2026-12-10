const productController = require("../controllers/products");
const route = require("express").Router();

route.get("/", productController.getAllProducts);

module.exports = route;
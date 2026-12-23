const route = require("express").Router();
const productController = require("../controllers/products")


route.get('/products/:productId/:filename', productController.getImageproduct );

module.exports = route;
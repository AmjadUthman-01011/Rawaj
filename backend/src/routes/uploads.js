const route = require("express").Router();
const productController = require("../controllers/products")
const categoryController = require("../controllers/categories")

route.get('/products/:id/:filename', productController.getImageproduct );
route.get('/categories/:id/:filename', categoryController.getImagecategory );

route.get('/home/:filename', productController.getImageproduct );

module.exports = route;
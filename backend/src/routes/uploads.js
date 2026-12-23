const route = require("express").Router();
const productController = require("../controllers/products")
const categoryController = require("../controllers/categories")

route.get('/products/:productId/:filename', productController.getImageproduct );
route.get('/categories/:categoryId/:filename', categoryController.getImagecategory );

module.exports = route;
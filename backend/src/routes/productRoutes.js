const productController = require("../controllers/products");
const route = require("express").Router();

route.get("/", productController.getAllProducts);
route.get("/search", productController.searchProducts);
route.get("/category/:category", productController.getProductsByCategory);
route.get("/:id", productController.getProductById);
route.post("/", productController.createProduct);
route.put("/:id", productController.updateProduct);
route.delete("/:id", productController.deleteProduct);

module.exports = route;
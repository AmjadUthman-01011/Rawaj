const productController = require("../controllers/products");
const route = require("express").Router();

route.get("/", productController.getAllProducts);
route.get("/search", productController.searchProducts);
route.get("/:id", productController.getProductById);
route.get("/category/:category", productController.getProductsByCategory);
route.post("/", productController.createProduct);
route.put("/:id", productController.updateProduct);
route.delete("/:id", productController.deleteProduct);

module.exports = route;
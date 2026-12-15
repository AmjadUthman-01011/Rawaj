const productController = require("../controllers/products");
const route = require("express").Router();
const fileUpload = require("express-fileupload");
const fileExtLimiter = require("../middlewares/files/fileExtLimiter");
const fileSizeLimiter = require("../middlewares/files/fileSizeLimiter");
const filePayloadExist = require("../middlewares/files/filesPayloadExists");
const allowedExt = [".png", ".jpg", ".jpeg"];


route.get("/", productController.getAllProducts);
route.get("/search", productController.searchProducts);
route.get("/category/:category", productController.getProductsByCategory);
route.get("/:id", productController.getProductById);
route.post("/", productController.createProduct);

route.post("/:id/upload", fileUpload({ createParentPath: true }), 
            filePayloadExist, fileExtLimiter(allowedExt), 
            fileSizeLimiter, productController.uploadProductImage);

route.put("/:id",productController.updateProduct);
route.delete("/:id", productController.deleteProduct);

module.exports = route;
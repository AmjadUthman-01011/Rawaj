const productController = require("../controllers/products");
const route = require("express").Router();
const fileUpload = require("express-fileupload");
const fileExtLimiter = require("../middlewares/files/fileExtLimiter");
const fileSizeLimiter = require("../middlewares/files/fileSizeLimiter");
const filePayloadExist = require("../middlewares/files/filesPayloadExists");
const { requireAuth, requireRole } = require("../middlewares/auth/auth");
const allowedExt = [".png", ".jpg", ".jpeg"];


route.get("/", productController.getAllProducts);
route.get("/search", productController.searchProducts);
route.get("/category/:category", productController.getProductsByCategory);
route.get("/:id", productController.getProductById);
//route.post("/", requireAuth, requireRole("admin"), productController.createProduct);

//route.post("/:id/upload", requireAuth, requireRole("admin"), fileUpload({ createParentPath: true }),
//            filePayloadExist, fileExtLimiter(allowedExt), 
//            fileSizeLimiter, productController.uploadProductImage);

route.post("/",  productController.createProduct);

route.put("/:id", requireAuth, requireRole("admin"), productController.updateProduct);
route.delete("/:id", requireAuth, requireRole("admin"), productController.deleteProduct);

module.exports = route;
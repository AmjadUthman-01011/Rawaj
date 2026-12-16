const categoryController = require("../controllers/categories");
const route = require("express").Router();
const fileUpload = require("express-fileupload");
const fileExtLimiter = require("../middlewares/files/fileExtLimiter");
const fileSizeLimiter = require("../middlewares/files/fileSizeLimiter");
const filePayloadExist = require("../middlewares/files/filesPayloadExists");
const { requireAuth, requireRole } = require("../middlewares/auth/auth");
const allowedExt = [".png", ".jpg", ".jpeg"];

// GET routes
route.get("/", categoryController.getAllCategories);

route.get("/search", categoryController.searchCategories);

route.get("/featured", categoryController.getFeaturedCategories);

route.get("/root", categoryController.getRootCategories);

route.get("/slug/:slug", categoryController.getCategoryBySlug);

route.get(
  "/subcategories/:parentId",
  categoryController.getSubcategories
);

route.get("/:id", categoryController.getCategoryById);

// POST route for uploading category image
route.post("/:id/upload", requireAuth, requireRole("admin"), fileUpload({ createParentPath: true }),
            filePayloadExist, fileExtLimiter(allowedExt), 
            fileSizeLimiter, categoryController.uploadCategoryImage);
// POST route
route.post("/", requireAuth, requireRole("admin"), categoryController.createCategory);

// PUT route
route.put("/:id", requireAuth, requireRole("admin"), categoryController.updateCategory);

// DELETE route
route.delete("/:id", requireAuth, requireRole("admin"), categoryController.deleteCategory);

module.exports = route;
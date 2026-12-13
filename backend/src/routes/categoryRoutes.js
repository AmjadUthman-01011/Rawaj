const categoryController = require("../controllers/categories");
const route = require("express").Router();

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

// POST route
route.post("/", categoryController.createCategory);

// PUT route
route.put("/:id", categoryController.updateCategory);

// DELETE route
route.delete("/:id", categoryController.deleteCategory);

module.exports = route;
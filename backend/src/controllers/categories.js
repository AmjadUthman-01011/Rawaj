const Category = require("../models/category");
const Product = require("../models/product");
const slugify = require("slugify");
const categoryValidator = require("../utils/validators/categoryValidator");
const mongoose = require("mongoose");
const formatResponse = require("../utils/helper/formatProduct");
const saveImageUpload = require("../utils/helper/saveImageUpload");
const { get } = require("@vercel/blob");
const { Readable } = require("node:stream");
const { pipeline } = require("node:stream/promises");
const deleteUploadedImage = require("../utils/helper/deleteUploadedImage");

// Standard response structure
function createResponse(message, data = null) {
  return {
    data,
    error: null,
    success: true,
    message
  };
}

// Standard error response
function sendError(res, status, message, error = null) {
  return res.status(status).json({
    data: null,
    error,
    success: false,
    message
  });
}

// Validate MongoDB ID
function isValidId(id) {
  return mongoose.isObjectIdOrHexString(id);
}

// Generate category slug
function generateSlug(name) {
  return slugify(name, {
    lower: true,
    strict: true,
    trim: true
  });
}

// Handle database errors
function handleError(error, res, next) {
  if (error.code === 11000) {
    return sendError(
      res,
      409,
      "Category slug already exists",
      { name: "A category with this slug already exists" }
    );
  }

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return sendError(
      res,
      400,
      "Category validation failed",
      error.message
    );
  }

  return next(error);
}

// Reusable pagination helper
async function paginateCategories(req, res, filter) {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const skip = (page - 1) * limit;

  if (
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger(limit) ||
    !Number.isSafeInteger(skip) ||
    page < 1 ||
    limit < 1 ||
    limit > 100
  ) {
    return sendError(
      res,
      400,
      "Invalid pagination parameters"
    );
  }

  const [categories, totalCategories] = await Promise.all([
    Category.find(filter)
      .sort({ sortOrder: 1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Category.countDocuments(filter)
  ]);

  const totalPages = Math.ceil(totalCategories / limit);
  const formatCategories = categories.map(category => formatResponse.formatCategory(category));

  const results = createResponse(
    categories.length
      ? "Categories retrieved successfully"
      : "No categories found",
     formatCategories
  );

  results.pagination = {
    currentPage: page,
    limit,
    totalCategories,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1
  };

  return res.status(200).json(results);
}

// Validate parent category and prevent circular references
async function validateParent(parentId, categoryId = null) {
  if (parentId === null || parentId === undefined) {
    return { success: true, error: null };
  }

  if (!isValidId(parentId)) {
    return {
      success: false,
      error: "Invalid parent category ID"
    };
  }

  let currentParentId = parentId;
  const visited = new Set();

  while (currentParentId) {
    const currentId = currentParentId.toString();

    if (
      (categoryId && currentId === categoryId.toString()) ||
      visited.has(currentId)
    ) {
      return {
        success: false,
        error: "Circular category hierarchy is not allowed"
      };
    }

    visited.add(currentId);

    const parent = await Category.findById(currentParentId)
      .select("parent isActive")
      .lean();

    if (!parent) {
      return {
        success: false,
        error: "Parent category does not exist"
      };
    }

    if (!parent.isActive) {
      return {
        success: false,
        error: "Parent category is inactive"
      };
    }

    currentParentId = parent.parent;
  }

  return { success: true, error: null };
}

// Get all active categories
async function getAllCategories(req, res, next) {
  try {
    return await paginateCategories(req, res, {
      isActive: true
    });
  } catch (error) {
    return next(error);
  }
}

// Get category by ID
async function getCategoryById(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(res, 400, "Invalid category ID");
    }

    const category = await Category.findOne({
      _id: id,
      isActive: true
    })
      .populate("parent", "name slug")
      .lean();

    if (!category) {
      return sendError(res, 404, "Category not found");
    }
    const formatCategory = formatResponse.formatCategory(category);
    return res.status(200).json(
      createResponse(
        "Category retrieved successfully",
        formatCategory
      )
    );
  } catch (error) {
    return next(error);
  }
}

// Get category by slug
async function getCategoryBySlug(req, res, next) {
  try {
    const { slug } = req.params;

    const category = await Category.findOne({
      slug: slug.toLowerCase().trim(),
      isActive: true
    }).lean();

    if (!category) {
      return sendError(res, 404, "Category not found");
    }
    const formatCategory = formatResponse.formatCategory(category);
    return res.status(200).json(
      createResponse(
        "Category retrieved successfully",
        formatCategory
      )
    );
  } catch (error) {
    return next(error);
  }
}

// Get root categories
async function getRootCategories(req, res, next) {
  try {
    return await paginateCategories(req, res, {
      parent: null,
      isActive: true
    });
  } catch (error) {
    return next(error);
  }
}

// Get subcategories by parent ID
async function getSubcategories(req, res, next) {
  try {
    const { parentId } = req.params;

    if (!isValidId(parentId)) {
      return sendError(
        res,
        400,
        "Invalid parent category ID"
      );
    }

    const parent = await Category.exists({
      _id: parentId,
      isActive: true
    });

    if (!parent) {
      return sendError(
        res,
        404,
        "Parent category not found"
      );
    }

    return await paginateCategories(req, res, {
      parent: parentId,
      isActive: true
    });
  } catch (error) {
    return next(error);
  }
}

// Get featured categories
async function getFeaturedCategories(req, res, next) {
  try {
    return await paginateCategories(req, res, {
      isFeatured: true,
      isActive: true
    });
  } catch (error) {
    return next(error);
  }
}

// Search categories
async function searchCategories(req, res, next) {
  try {
    const { search } = req.query;

    const filter = {
      isActive: true
    };

    if (typeof search === "string" && search.trim()) {
      const keyword = search.trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
        { slug: { $regex: keyword, $options: "i" } }
      ];
    }

    return await paginateCategories(req, res, filter);
  } catch (error) {
    return next(error);
  }
}

async function getAdminCategories(req, res, next) {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const skip = (page - 1) * limit;

    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return sendError(res, 400, "Invalid pagination parameters");
    }

    const filter = {};
    const status = String(req.query.status || "all").toLowerCase();

    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;
    if (status === "featured") filter.isFeatured = true;

    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const keyword = req.query.search.trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
        { slug: { $regex: keyword, $options: "i" } }
      ];
    }

    const [categories, totalCategories, activeCategories, featuredCategories] =
      await Promise.all([
        Category.find(filter)
          .populate("parent", "name slug")
          .sort({ sortOrder: 1, _id: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Category.countDocuments(filter),
        Category.countDocuments({ isActive: true }),
        Category.countDocuments({ isFeatured: true, isActive: true })
      ]);

    const totalPages = Math.ceil(totalCategories / limit);
    const results = createResponse(
      categories.length ? "Categories retrieved successfully" : "No categories found",
      categories.map(category => formatResponse.formatCategory(category))
    );

    results.pagination = {
      currentPage: page,
      limit,
      totalCategories,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      stats: {
        totalCategories: activeCategories,
        featuredCategories
      }
    };

    return res.status(200).json(results);
  } catch (error) {
    return next(error);
  }
}

async function getAdminCategoryById(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(res, 400, "Invalid category ID");
    }

    const category = await Category.findById(id)
      .populate("parent", "name slug")
      .lean();

    if (!category) {
      return sendError(res, 404, "Category not found");
    }

    return res.status(200).json(
      createResponse(
        "Category retrieved successfully",
        formatResponse.formatCategory(category)
      )
    );
  } catch (error) {
    return next(error);
  }
}

// Create category
async function createCategory(req, res, next) {
  try {
    const data = req.body?.data;

    const validationResults =
      categoryValidator.validateCategoryFields(data);

    if (!validationResults.success) {
      return sendError(
        res,
        400,
        "Invalid category fields",
        validationResults.error
      );
    }

    const slug = generateSlug(data.name);

    if (!slug) {
      return sendError(res, 400, "Invalid category slug");
    }

    const parentValidation = await validateParent(data.parent);

    if (!parentValidation.success) {
      return sendError(
        res,
        400,
        "Invalid parent category",
        { parent: parentValidation.error }
      );
    }

    const newCategory = new Category({
      name: data.name,
      slug,
      description: data.description,
      image: data.image,
      parent: data.parent,
      isFeatured: data.isFeatured,
      isActive: data.isActive,
      sortOrder: data.sortOrder
    });

    const savedCategory = await newCategory.save();

    return res.status(201).json(
      createResponse(
        "Category created successfully",
        savedCategory
      )
    );
  } catch (error) {
    return handleError(error, res, next);
  }
}

// Update category
async function updateCategory(req, res, next) {
  let newImage = null;

  try {
    const { id } = req.params;
    const data = req.body?.data;
    const image = req.files?.image || req?.files;

    if (!isValidId(id)) {
      return sendError(res, 400, "Invalid category ID");
    }

    const validationResults =
      categoryValidator.validateCategoryFields(data);

    if (!validationResults.success) {
      return sendError(
        res,
        400,
        "Invalid category fields",
        validationResults.error
      );
    }

    const existingCategory = await Category.findById(id);

    if (!existingCategory) {
      return sendError(res, 404, "Category not found");
    }

    const slug = generateSlug(data.name);

    if (!slug) {
      return sendError(res, 400, "Invalid category slug");
    }

    if (data.parent !== undefined) {
      const parentValidation = await validateParent(
        data.parent,
        id
      );

      if (!parentValidation.success) {
        return sendError(
          res,
          400,
          "Invalid parent category",
          { parent: parentValidation.error }
        );
      }
    }

    const updateFields = {
      name: data.name,
      slug
    };

    const optionalFields = [
      "description",
      "parent",
      "isFeatured",
      "isActive",
      "sortOrder"
    ];

    for (const field of optionalFields) {
      if (data[field] !== undefined) {
        updateFields[field] = data[field];
      }
    }

    // Upload the new image
    if (image) {
      newImage = await saveImageUpload(image, `uploads/categories/${id}`);
      updateFields.image = newImage;
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      { $set: updateFields },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedCategory) {
      if (newImage) {
        await deleteUploadedImage(`uploads/categories/${id}/${newImage}`);
      }

      return sendError(res, 404, "Category not found");
    }

    // The new image is now saved in the database
    const imageReplaced = Boolean(newImage);
    newImage = null;

    // Delete the old image
    if (imageReplaced && existingCategory.image) {
      try {
        await deleteUploadedImage(`uploads/categories/${id}/${existingCategory.image}`);
      } catch (error) {
        console.error("Failed to delete old image:", error);
      }
    }

    return res.status(200).json(
      createResponse(
        "Category updated successfully",
        updatedCategory
      )
    );
  } catch (error) {
    // Remove the new image if the database update failed
    if (newImage) {
      try {
        await deleteUploadedImage(newImage);
      } catch (cleanupError) {
        console.error("Image cleanup failed:", cleanupError);
      }
    }

    return handleError(error, res, next);
  }
}

// Delete category
async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(res, 400, "Invalid category ID");
    }

    const category = await Category.findById(id);

    if (!category) {
      return sendError(res, 404, "Category not found");
    }

    const [hasProducts, hasSubcategories] = await Promise.all([
      Product.exists({ category: id }),
      Category.exists({ parent: id })
    ]);

    if (hasProducts) {
      return sendError(
        res,
        409,
        "Cannot delete a category containing products"
      );
    }

    if (hasSubcategories) {
      return sendError(
        res,
        409,
        "Cannot delete a category containing subcategories"
      );
    }

    const deletedCategory = await Category.findByIdAndDelete(id);

    if (!deletedCategory) {
      return sendError(res, 404, "Category not found");
    }
    await deleteUploadedImage(`uploads/categories/${id}`);

    return res.status(200).json(
      createResponse(
        "Category deleted successfully",
        deletedCategory
      )
    );
  } catch (error) {
    return next(error);
  }
}

async function uploadCategoryImage(_req, res, next) {
    const results = {
        data: null,
        error: null,
        success: true,
        message: "Category image uploaded successfully"
    };

    try {
        const { id } = _req.params;
        const { files } = _req.files;
        
        // Validate category ID
        if (!mongoose.isObjectIdOrHexString(id)) {
            results.success = false;
            results.message = "Invalid category ID";
            results.error = {
                id: "Invalid MongoDB ObjectId"
            };

            return res.status(400).json(results);
        }

        // Validate file existence
        if (!files) {
            results.success = false;
            results.message = "No files uploaded";
            results.error = {
                files: "No files were uploaded"
            };
            
            return res.status(400).json(results);
        }

        // Find category
        const category = await Category.findById(id);
        if (!category) {
            results.success = false;
            results.message = "Category not found";
            return res.status(404).json(results);
        }

        // Save files and update category image      
        const imageUrl = await saveImageUpload(files, `uploads/categories/${id}`);
        
        // Update category image
        category.image = imageUrl;
        await category.save();

        results.success = true;
        results.message = "Category image uploaded successfully";
        return res.status(200).json(results);

    } catch (error) {
        console.error("Error uploading category images:", error);
        results.success = false;
        results.message = "Failed to upload category images";
        return res.status(500).json(results);
    }
};

async function getImagecategory(req, res){
      try {
        const { categoryId, filename } = req.params;

        if (
          !/^[a-f0-9]{24}$/i.test(categoryId) ||
          !/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif|avif)$/i.test(filename)
        ) {
          return res.status(400).json({
            message: "Invalid image path"
          });
        }

        const pathname = `uploads/categories/${categoryId}/${filename}`;

        // Only serve images belonging to active products
        const category = await Category.findOne({
          _id: categoryId,
          isActive: true
        }).lean();

        if (!category) {
          return res.status(404).json({
            message: "Category not found"
          });
        }

        const result = await get(pathname, {
          access: "private"
        });

        if (!result || result.statusCode !== 200) {
          return res.status(404).json({
            message: "Image not found"
          });
        }

        res.setHeader(
          "Content-Type",
          result.blob.contentType
        );

        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "public, max-age=3600");

        await pipeline(
          Readable.fromWeb(result.stream),
          res
        );

      } catch (error) {
        console.error("Error retrieving Blob image:", error);

        if (!res.headersSent) {
          return res.status(500).json({
            message: "Failed to retrieve image"
          });
        }
      }
    }

module.exports = {
  getAllCategories,
  getCategoryById,
  getCategoryBySlug,
  getRootCategories,
  getSubcategories,
  getFeaturedCategories,
  searchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  uploadCategoryImage,
  getAdminCategories,
  getAdminCategoryById,
  getImagecategory,
};
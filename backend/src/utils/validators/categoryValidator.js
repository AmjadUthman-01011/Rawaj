const mongoose = require("mongoose");

function validateCategoryFields(data) {
  const errors = {};

  // Validate request data
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      success: false,
      error: {
        data: "Category data must be a valid object"
      }
    };
  }

  // Validate name (required)
  if (typeof data.name !== "string" || !data.name.trim()) {
    errors.name = "Category name is required";
  } else if (data.name.trim().length > 100) {
    errors.name = "Category name cannot exceed 100 characters";
  }

  // Validate description (optional)
  if (
    data.description !== undefined &&
    typeof data.description !== "string"
  ) {
    errors.description = "Description must be a string";
  }

  // Validate image (optional)
  if (
    data.image !== undefined &&
    typeof data.image !== "string"
  ) {
    errors.image = "Image must be a string";
  }

  // Validate parent category (optional)
  if (
    data.parent !== undefined &&
    data.parent !== null &&
    !mongoose.isObjectIdOrHexString(data.parent)
  ) {
    errors.parent = "Invalid parent category ID";
  }

  // Validate isFeatured (optional)
  if (
    data.isFeatured !== undefined &&
    typeof data.isFeatured !== "boolean"
  ) {
    errors.isFeatured = "isFeatured must be a boolean";
  }

  // Validate isActive (optional)
  if (
    data.isActive !== undefined &&
    typeof data.isActive !== "boolean"
  ) {
    errors.isActive = "isActive must be a boolean";
  }

  // Validate sortOrder (optional)
  if (
    data.sortOrder !== undefined &&
    (
      !Number.isSafeInteger(data.sortOrder) ||
      data.sortOrder < 0
    )
  ) {
    errors.sortOrder = "sortOrder must be a non-negative integer";
  }

  // Return validation results
  const success = Object.keys(errors).length === 0;

  return {
    success,
    error: success ? null : errors
  };
}

module.exports = {
  validateCategoryFields
};
function validateProductFields(data) {
  const results = {
    success: true,
    error: {}
  };

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    results.success = false;
    results.error.data = "Invalid product data";

    return results;
  }

  const {
    name,
    description,
    price,
    stock,
    category,
    images,
    variants,
    isFeatured,
    isActive
  } = data;

  // Name
  if (typeof name !== "string" || !name.trim()) {
    results.error.name = "Product name is required";
  }

  // Description
  if (typeof description !== "string" || !description.trim()) {
    results.error.description = "Product description is required";
  }

  // Price
  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    results.error.price = "Price must be a non-negative number";
  }

  if (
    stock !== undefined &&
    (!Number.isInteger(stock) || stock < 0)
  ) {
    results.error.stock = "Stock must be a non-negative integer";
  }

  // Category
  if (typeof category !== "string" || !category.trim()) {
    results.error.category = "Product category is required";
  }

  // Images (optional)
  if (images !== undefined) {
    if (
      !Array.isArray(images) ||
      images.some(image =>
        typeof image !== "string" || !image.trim()
      )
    ) {
      results.error.images = "Images must be an array of non-empty strings";
    }
  }

  // Variants (optional)
  if (variants !== undefined) {
    if (
      !Array.isArray(variants) ||
      variants.some(variant =>
        !variant ||
        typeof variant !== "object" ||
        Array.isArray(variant)
      )
    ) {
      results.error.variants = "Variants must be an array of objects";
    }
  }

  // IsFeatured (optional)
  if (
    isFeatured !== undefined &&
    typeof isFeatured !== "boolean"
  ) {
    results.error.isFeatured = "isFeatured must be a boolean";
  }

  // IsActive (optional)
  if (
    isActive !== undefined &&
    typeof isActive !== "boolean"
  ) {
    results.error.isActive = "isActive must be a boolean";
  }

  // Check whether any errors exist
  if (Object.keys(results.error).length > 0) {
    results.success = false;
  } else {
    results.error = null;
  }

  return results;
}

module.exports = { validateProductFields };
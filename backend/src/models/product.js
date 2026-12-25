const mongoose = require("mongoose");

// Product variant schema
const variantSchema = new mongoose.Schema({
  size: {
    type: String,
    required: true,
    enum: ["XS", "S", "M", "L", "XL", "XXL"],
  },
  color: {
    type: String,
    required: true,
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
    validate: Number.isInteger,
  },
  price: {
    type: Number,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
});

// Product schema
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    stock: {
      type: Number,
      min: 0,
      default: 0,
      validate: Number.isInteger
    },
    category: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);
// Active products + sorting + pagination
productSchema.index({
  isActive: 1,
  _id: -1,
});


// Database indexes
productSchema.index({ category: 1, isActive: 1, _id: -1 });

productSchema.index(
  {
    name: "text",
    description: "text",
  },
  {
    weights: {
      name: 10,
      description: 3,
    },
    name: "product_search_index",
  }
);

// Create and export the model
const Product = mongoose.models.Product || mongoose.model("Product", productSchema);

module.exports = Product;

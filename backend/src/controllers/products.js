const Product = require("../models/product");
const Category = require("../models/category");
const slugify = require("slugify");
const productValidator = require("../utils/validators/productValidator");
const formatProductData = require("../utils/helper/formatProduct");
const mongoose = require("mongoose");
const saveImageUpload = require("../utils/helper/saveImageUpload");
const { get } = require("@vercel/blob");
const { Readable } = require("node:stream");
const { pipeline } = require("node:stream/promises");
const deleteUploadedImage = require("../utils/helper/deleteUploadedImage");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getAllProducts(_req, res, next) {
  const results = {
    data: [],
    error: null,
    success: true,
    message: "Products retrieved successfully",
    pagination: null
  };

  try {
    const page = Number(_req.query.page ?? 1);
    const limit = Number(_req.query.limit ?? 10);

    // Validate pagination parameters
    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      results.success = false;
      results.message = "Invalid pagination parameters";

      return res.status(400).json(results);
    }

    const skip = (page - 1) * limit;

    const filter = { isActive: true };

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

      Product.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalProducts / limit);

    if (products.length === 0) {
      results.message = "No products found";
    }

    const formattedProducts = products.map(formatProductData.formatProduct);
    results.data = formattedProducts;

    results.pagination = {
      currentPage: page,
      limit,
      totalProducts,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1
    };

    return res.status(200).json(results);

  } catch (error) {
    return next(error);
  }
}

async function getProductById(_req, res, next) {

  const results = {
      data:[],
      error: null,
      success: true,
      message: "Products retrieved successfully"
    };

  try {
    const { id } = _req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      results.success = false;
      results.message = "Invalid product ID";
      results.error = {
        id: "Invalid MongoDB ObjectId"
      };

      return res.status(400).json(results);
    }

    const product = await Product.findOne({ isActive: true, _id: id }).lean();

    if(!product) {
      results.message = "Product not found";
      return res.status(404).json(results);
    }
    const formattedProduct = formatProductData.formatProduct(product);
    results.data = formattedProduct;

    return res.status(200).json(results);

  } catch (error) {
    results.error = error.message;
    results.success = false;
    return next(error);
  }
}

async function getAdminProductById(_req, res, next) {
  const results = {
    data: null,
    error: null,
    success: true,
    message: "Product retrieved successfully"
  };

  try {
    const { id } = _req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      results.success = false;
      results.message = "Invalid product ID";
      results.error = {
        id: "Invalid MongoDB ObjectId"
      };

      return res.status(400).json(results);
    }

    const product = await Product.findById(id).lean();

    if (!product) {
      results.success = false;
      results.message = "Product not found";
      return res.status(404).json(results);
    }

    results.data = formatProductData.formatProduct(product);
    return res.status(200).json(results);
  } catch (error) {
    return next(error);
  }
}

async function getProductsByCategory(_req, res, next) {
  const results = {
      data:[],
      error: null,
      success: true,
      message: "Products retrieved successfully",
      pagination: null
    };

  try {
    const page = Number(_req.query.page ?? 1);
    const limit = Number(_req.query.limit ?? 10);

    // Validate pagination parameters
    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      results.success = false;
      results.message = "Invalid pagination parameters";

      return res.status(400).json(results);
    }

    const skip = (page - 1) * limit;
    const category = String(_req.params.category || "").trim();
    const categoryRegex = new RegExp(`^${escapeRegex(category)}$`, "i");
    let categoryRecord = await Category.findOne({
      isActive: true,
      slug: category.toLowerCase(),
    }).select("name slug").lean();

    if (!categoryRecord && mongoose.isObjectIdOrHexString(category)) {
      categoryRecord = await Category.findOne({
        _id: category,
        isActive: true,
      }).select("name slug").lean();
    }

    if (!categoryRecord && category) {
      categoryRecord = await Category.findOne({
        isActive: true,
        name: categoryRegex,
      }).select("name slug").lean();
    }

    const filter = {
      isActive: true,
      category: categoryRecord
        ? {
            $in: [
              new RegExp(`^${escapeRegex(categoryRecord.name)}$`, "i"),
              new RegExp(`^${escapeRegex(categoryRecord.slug)}$`, "i"),
            ],
          }
        : categoryRegex,
    };

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort({ _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments(filter)
      ]);

    const totalPages = Math.ceil(totalProducts / limit);

    if (products.length === 0) {
      results.message = "No products found";
    }
    const formattedProducts = products.map(formatProductData.formatProduct);
    results.data = formattedProducts;

    results.pagination = {
      currentPage: page,
      limit,
      totalProducts,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1
    };

    return res.status(200).json(results);

  } catch (error) {
    results.error = error.message;
    results.success = false;
    return next(error);
  }
}

async function searchProducts(_req, res, next) {
  const results = {
      data:[],
      error: null,
      success: true,
      message: "Products retrieved successfully",
      pagination: null
    };

  try {
    const page = Number(_req.query.page ?? 1);
    const limit = Number(_req.query.limit ?? 10);

    // Validate pagination parameters
    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      results.success = false;
      results.message = "Invalid pagination parameters";

      return res.status(400).json(results);
    }

    const skip = (page - 1) * limit;
    const { search } = _req.query;

    const filter = { isActive: true };

    if (typeof search === "string" && search.trim()) {
      const keyword = search.trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    
      filter.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } }
      ];
    }

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort({ _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments(filter)
      ]);

    const totalPages = Math.ceil(totalProducts / limit);

    if (products.length === 0) {
      results.message = "No products found";
    }

    const formattedProducts = products.map(formatProductData.formatProduct);
    results.data = formattedProducts;

    results.pagination = {
      currentPage: page,
      limit,
      totalProducts,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1
    };

    return res.status(200).json(results);

  } catch (error) {
    results.error = error.message;
    results.success = false;
    return next(error);
  }
}

async function createProduct(_req, res, next) {
  const results = {
    data: null,
    error: null,
    success: true,
    message: "Product created successfully"
  };

  try {
    const data = _req.body?.data;
    //console.log("Received product data:", data);
    //return;
    // Validate product fields
    const validationResults =
      productValidator.validateProductFields(data);

    if (! validationResults.success) {
      results.success = false;
      results.message = "Invalid product fields";
      results.error = validationResults.error;

      return res.status(400).json(results);
    }

    // Generate slug
    const slug = slugify(data.name, {
      lower: true,
      strict: true,
      trim: true
    });

    if (!slug) {
      results.success = false;
      results.message = "Invalid product slug";

      return res.status(400).json(results);
    }

    // Create product
    const newProduct = new Product({
      name: data.name,
      slug,
      description: data.description,
      price: data.price,
      stock: data.stock,
      category: data.category,
      images: data.images,
      variants: data.variants,
      isFeatured: data.isFeatured,
      isActive: data.isActive
    });

    results.data = await newProduct.save();

    return res.status(201).json(results);

  } catch (error) {
    if (error.code === 11000) {
      results.success = false;
      results.message = "Product slug already exists";

      return res.status(409).json(results);
    }

    if (error.name === "ValidationError") {
      results.success = false;
      results.message = "Product validation failed";
      results.error = error.message;

      return res.status(400).json(results);
    }

    return next(error);
  }
}
  
async function updateProduct(_req, res, next) {
  const results = {
    data: null,
    error: null,
    success: true,
    message: "Product updated successfully"
  };

  try {
    const { id } = _req.params;
    const data = _req.body?.data;

    // Validate product ID
    if (!mongoose.isObjectIdOrHexString(id)) {
      results.success = false;
      results.message = "Invalid product ID";
      results.error = {
        id: "Invalid MongoDB ObjectId"
      };

      return res.status(400).json(results);
    }

    // Validate product fields
    const validationResults =
      productValidator.validateProductFields(data);

    if (!validationResults.success) {
      results.success = false;
      results.message = "Invalid product fields";
      results.error = validationResults.error;

      return res.status(400).json(results);
    }

    // Generate slug
    const slug = slugify(data.name, {
      lower: true,
      strict: true,
      trim: true
    });

    if (!slug) {
      results.success = false;
      results.message = "Invalid product slug";
      results.error = {
        name: "Product name must generate a valid slug"
      };

      return res.status(400).json(results);
    }

    // Allowed update fields
    const updateFields = {
      name: data.name,
      slug,
      description: data.description,
      price: data.price,
      category: data.category
    };

    // Update optional fields only when provided
    const optionalFields = [
      "images",
      "variants",
      "stock",
      "isFeatured",
      "isActive"
    ];

    for (const field of optionalFields) {
      if (data[field] !== undefined) {
        updateFields[field] = data[field];
      }
    }

    // Find and update product
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updateFields },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedProduct) {
      results.success = false;
      results.message = "Product not found";

      return res.status(404).json(results);
    }

    results.data = updatedProduct;

    return res.status(200).json(results);

  } catch (error) {
    if (error.code === 11000) {
      results.success = false;
      results.message = "Product slug already exists";
      results.error = {
        name: "A product with this slug already exists"
      };

      return res.status(409).json(results);
    }

    if (error.name === "ValidationError") {
      results.success = false;
      results.message = "Product validation failed";
      results.error = error.message;

      return res.status(400).json(results);
    }

    return next(error);
  }
}

async function deleteProduct(_req, res, next) {
  const results = {
    data: null,
    error: null,
    success: true,
    message: "Product deleted successfully"
  };

  try {
    const { id } = _req.params;
    // Validate product ID
    if (!mongoose.isObjectIdOrHexString(id)) {
      results.success = false;
      results.message = "Invalid product ID";
      results.error = {
        id: "Invalid MongoDB ObjectId"
      };
      
      return res.status(400).json(results);
    }
    
    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      results.success = false;
      results.message = "Product not found";

      return res.status(404).json(results);
    }
    await deleteUploadedImage(`/uploads/products/${id}`);
    results.data = deletedProduct;

    return res.status(200).json(results);
  } catch (error) {
    return next(error);
  }
}

async function uploadProductImage(_req, res, next) {
    const results = {
        data: null,
        error: null,
        success: true,
        message: "Product image uploaded successfully"
    };

    try {
        const { id } = _req.params;
        const { files } = _req.files;
        
        // Validate product ID
        if (!mongoose.isObjectIdOrHexString(id)) {
            results.success = false;
            results.message = "Invalid product ID";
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

        // Find product
        const product = await Product.findById(id);
        if (!product) {
            results.success = false;
            results.message = "Product not found";
            return res.status(404).json(results);
        }

        // Save files and update product images      
        const imageUrl = await saveImageUpload(files, `uploads/products/${id}`);
        
        // Update product images
        product.images = [...product.images, imageUrl];
        await product.save();

        results.success = true;
        results.message = "Product images uploaded successfully";
        return res.status(200).json(results);

    } catch (error) {
        console.error("Error uploading product images:", error);
        results.success = false;
        results.message = "Failed to upload product images";
        return res.status(500).json(results);
    }
};

async function getImageproduct(req, res){
      try {
        const { id, filename } = req.params;

        if (
          !/^[a-f0-9]{24}$/i.test(id) ||
          !/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif|avif)$/i.test(filename)
        ) {
          return res.status(400).json({
            message: "Invalid image path"
          });
        }

        const pathname = `uploads/products/${id}/${filename}`;

        // Only serve images belonging to active products
        const product = await Product.findOne({
          _id: id,
          isActive: true
        }).lean();

        if (!product) {
          return res.status(404).json({
            message: "Product not found"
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
        res.setHeader("Cache-Control", "private, max-age=3600");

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

async function getHomeImage(req, res){
  try {
        const {filename } = req.params;

        if (
          !/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif|avif)$/i.test(filename)
        ) {
          return res.status(400).json({
            message: "Invalid image path"
          });
        }

        const pathname = `uploads/home/${filename}`;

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
        res.setHeader("Cache-Control", "private, max-age=3600");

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

module.exports = { getAllProducts, 
                    getProductById, 
                    getAdminProductById,
                    getProductsByCategory, 
                    searchProducts, 
                    createProduct, 
                    updateProduct, 
                    deleteProduct,
                    uploadProductImage,
                    getImageproduct,
                    getHomeImage, };
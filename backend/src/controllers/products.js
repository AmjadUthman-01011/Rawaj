const Product = require("../models/product");

async function getAllProducts(_req, res, next) {
  try {
    const products = await Product.find({ isActive: true }).lean();
    return res.status(200).json(products);
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAllProducts };

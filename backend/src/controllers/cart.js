
const mongoose = require("mongoose");
const Cart = require("../models/cart");
const Product = require("../models/product");
const { rotateGuestCartIdentity } = require("../middlewares/auth/guestCart");

const MAX_QUANTITY = 99;
const MAX_CART_ITEMS = 100;
const GUEST_CART_LIFETIME = 30 * 24 * 60 * 60 * 1000;

// ==========================================
// Helper functions
// ==========================================

function respond(res, status, message, data = null, error = null) {
  return res.status(status).json({
    data,
    error,
    success: status < 400,
    message
  });
}

function isValidId(id) {
  return mongoose.isObjectIdOrHexString(id);
}

function isValidQuantity(quantity) {
  return (
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= MAX_QUANTITY
  );
}

function cartError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Determine cart ownership
function getCartOwner(req) {
  if (req.user?.id) {
    if (!isValidId(req.user.id)) {
      throw cartError(401, "Invalid user identity");
    }

    return {
      user: req.user.id,
      guestId: null
    };
  }

  if (typeof req.guestId === "string" && req.guestId) {
    return {
      user: null,
      guestId: req.guestId
    };
  }

  throw cartError(401, "Cart identity is required");
}

// Find the current customer's cart
async function findCart(req, createIfMissing = false) {
  const owner = getCartOwner(req);

  const filter = owner.user
    ? { user: owner.user }
    : { guestId: owner.guestId };

  let cart = await Cart.findOne(filter).select("+guestId");

  // TTL deletion is not immediate
  if (
    cart &&
    !owner.user &&
    cart.expiresAt &&
    cart.expiresAt <= new Date()
  ) {
    await Cart.deleteOne({
      _id: cart._id,
      expiresAt: { $lte: new Date() }
    });

    cart = null;
  }

  if (!cart && createIfMissing) {
    cart = new Cart({
      ...owner,
      items: [],
      expiresAt: owner.user
        ? null
        : new Date(Date.now() + GUEST_CART_LIFETIME)
    });
  }

  return cart;
}

// Refresh guest cart expiration before saving
async function saveCart(cart) {
  if (!cart.user) {
    cart.expiresAt = new Date(
      Date.now() + GUEST_CART_LIFETIME
    );
  }

  await cart.save();

  return cart;
}

// Check product and selected variant
async function validateProduct(productId, variantId, quantity) {
  const product = await Product.findOne({
    _id: productId,
    isActive: true
  });

  if (!product) {
    throw cartError(404, "Product not found or unavailable");
  }

  let variant = null;

  if (variantId) {
    variant = product.variants?.id(variantId);

    if (!variant || variant.isActive === false) {
      throw cartError(404, "Product variant is unavailable");
    }
  } else if (product.variants?.length > 0) {
    throw cartError(400, "Please select a product variant");
  }

  const stock = variant ? variant.stock : product.stock;

  if (typeof stock === "number" && quantity > stock) {
    throw cartError(409, "Insufficient product stock");
  }

  return { product, variant };
}

// Calculate cart totals using current product prices
async function formatCart(cart) {
  if (!cart) {
    return {
      items: [],
      totalItems: 0,
      totalPrice: 0
    };
  }

  await cart.populate({
    path: "items.product",
    select: "name slug price images variants isActive stock"
  });

  let totalItems = 0;
  let totalPriceInCents = 0;

  const items = cart.items.map((item) => {
    const product = item.product;

    const variant = item.variantId
      ? product?.variants?.id(item.variantId)
      : null;

    const stock = variant ? variant.stock : product?.stock;

    const isAvailable = Boolean(
      product &&
      product.isActive &&
      (
        item.variantId
          ? variant && variant.isActive !== false
          : !product.variants?.length
      ) &&
      (
        typeof stock !== "number" ||
        stock >= item.quantity
      )
    );

    const unitPrice = product
      ? variant?.price ?? product.price
      : 0;

    const unitPriceInCents = Math.round(unitPrice * 100);

    const subtotalInCents = isAvailable
      ? unitPriceInCents * item.quantity
      : 0;

    totalItems += item.quantity;
    totalPriceInCents += subtotalInCents;

    return {
      id: item._id,

      product: product
        ? {
            id: product._id,
            name: product.name,
            slug: product.slug,
            images: product.images
          }
        : null,

      variantId: item.variantId,

      variant: variant
        ? {
            id: variant._id,
            color: variant.color,
            size: variant.size
          }
        : null,

      quantity: item.quantity,
      unitPrice: unitPriceInCents / 100,
      subtotal: subtotalInCents / 100,
      isAvailable
    };
  });

  return {
    id: cart._id,
    items,
    totalItems,
    totalPrice: totalPriceInCents / 100,
    updatedAt: cart.updatedAt
  };
}

// Centralized cart error handling
function handleError(res, error, next) {
  if (error.status) {
    return respond(res, error.status, error.message);
  }

  if (error.name === "ValidationError") {
    return respond(
      res,
      400,
      "Cart validation failed",
      null,
      Object.fromEntries(
        Object.entries(error.errors).map(([field, value]) => [
          field,
          value.message
        ])
      )
    );
  }

  if (error.name === "CastError") {
    return respond(res, 400, "Invalid ID");
  }

  if (error.name === "VersionError" || error.code === 11000) {
    return respond(
      res,
      409,
      "Cart was modified. Please refresh and try again"
    );
  }

  return next(error);
}

// ==========================================
// GET /api/cart
// ==========================================

async function getCart(req, res, next) {
  try {
    const cart = await findCart(req);

    return respond(
      res,
      200,
      "Cart retrieved successfully",
      await formatCart(cart)
    );
  } catch (error) {
    return handleError(res, error, next);
  }
}

// ==========================================
// POST /api/cart/items
// ==========================================

async function addToCart(req, res, next) {
  try {
    const {
      productId,
      variantId = null,
      quantity = 1
    } = req.body?.data ?? {};

    if (!isValidId(productId)) {
      return respond(res, 400, "Invalid product ID");
    }

    if (variantId !== null && !isValidId(variantId)) {
      return respond(res, 400, "Invalid variant ID");
    }

    if (!isValidQuantity(quantity)) {
      return respond(res, 400, "Quantity must be between 1 and 99");
    }

    const cart = await findCart(req, true);

    // Find the same product with the same variant
    const existingItem = cart.items.find((item) => {
      const sameProduct = item.product.equals(productId);

      const sameVariant = variantId === null
        ? item.variantId === null
        : item.variantId?.equals(variantId);

      return sameProduct && sameVariant;
    });

    const newQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    if (!isValidQuantity(newQuantity)) {
      return respond(
        res,
        400,
        "Maximum quantity per item is 99"
      );
    }

    await validateProduct(
      productId,
      variantId,
      newQuantity
    );

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      if (cart.items.length >= MAX_CART_ITEMS) {
        return respond(res, 400, "Cart item limit reached");
      }

      cart.items.push({
        product: productId,
        variantId,
        quantity
      });
    }

    await saveCart(cart);

    return respond(
      res,
      200,
      "Product added to cart successfully",
      await formatCart(cart)
    );

  } catch (error) {
    return handleError(res, error, next);
  }
}

async function importLegacyCart(req, res, next) {
  try {
    const { importId, items } = req.body?.data ?? {};

    if (
      typeof importId !== "string" ||
      !/^[a-z0-9-]{16,64}$/i.test(importId) ||
      !Array.isArray(items) ||
      items.length > MAX_CART_ITEMS
    ) {
      return respond(res, 400, "Invalid cart import data");
    }

    const cart = await findCart(req, true);
    if (cart.importIds.includes(importId)) {
      return respond(
        res,
        200,
        "Cart imported successfully",
        await formatCart(cart)
      );
    }

    const pending = [];
    for (const input of items) {
      const { productId, variantId = null, quantity = 1 } = input ?? {};
      if (!isValidId(productId) || (variantId !== null && !isValidId(variantId))) {
        return respond(res, 400, "Invalid product or variant ID in cart import");
      }
      if (!isValidQuantity(quantity)) {
        return respond(res, 400, "Imported quantities must be between 1 and 99");
      }

      const existing = cart.items.find((item) =>
        item.product.equals(productId) &&
        String(item.variantId || "") === String(variantId || "")
      );
      const pendingItem = pending.find((item) =>
        item.productId === String(productId) &&
        String(item.variantId || "") === String(variantId || "")
      );
      const target = pendingItem || existing;
      const totalQuantity = quantity + (target?.quantity || 0);

      if (!isValidQuantity(totalQuantity)) {
        throw cartError(409, "Imported cart quantity exceeds the item limit");
      }
      const newPendingCount = pending.filter((item) => !item.existing).length;
      if (
        !target &&
        cart.items.length + newPendingCount >= MAX_CART_ITEMS
      ) {
        throw cartError(409, "Cart item limit reached");
      }

      if (pendingItem) {
        pendingItem.quantity = totalQuantity;
      } else {
        pending.push({
          productId: String(productId),
          variantId,
          quantity: totalQuantity,
          existing
        });
      }
    }

    for (const item of pending) {
      if (item.existing) {
        item.existing.quantity = item.quantity;
      } else {
        cart.items.push({
          product: item.productId,
          variantId: item.variantId,
          quantity: item.quantity
        });
      }
    }

    cart.importIds.push(importId);
    if (cart.importIds.length > 100) {
      cart.importIds = cart.importIds.slice(-100);
    }
    await saveCart(cart);

    return respond(
      res,
      200,
      "Cart imported successfully",
      await formatCart(cart)
    );
  } catch (error) {
    return handleError(res, error, next);
  }
}

// ==========================================
// PATCH /api/cart/items/:itemId
// ==========================================

async function updateCartItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body?.data ?? {};

    if (!isValidId(itemId)) {
      return respond(res, 400, "Invalid cart item ID");
    }

    if (!isValidQuantity(quantity)) {
      return respond(res, 400, "Quantity must be between 1 and 99");
    }

    const cart = await findCart(req);

    if (!cart) {
      return respond(res, 404, "Cart not found");
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return respond(res, 404, "Cart item not found");
    }

    await validateProduct(
      item.product,
      item.variantId,
      quantity
    );

    item.quantity = quantity;

    await saveCart(cart);

    return respond(
      res,
      200,
      "Cart item updated successfully",
      await formatCart(cart)
    );

  } catch (error) {
    return handleError(res, error, next);
  }
}

// ==========================================
// DELETE /api/cart/items/:itemId
// ==========================================

async function removeCartItem(req, res, next) {
  try {
    const { itemId } = req.params;

    if (!isValidId(itemId)) {
      return respond(res, 400, "Invalid cart item ID");
    }

    const cart = await findCart(req);

    if (!cart) {
      return respond(res, 404, "Cart not found");
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return respond(res, 404, "Cart item not found");
    }

    item.deleteOne();

    await saveCart(cart);

    return respond(
      res,
      200,
      "Product removed from cart successfully",
      await formatCart(cart)
    );

  } catch (error) {
    return handleError(res, error, next);
  }
}

// ==========================================
// DELETE /api/cart
// ==========================================

async function clearCart(req, res, next) {
  try {
    const cart = await findCart(req);

    if (cart) {
      cart.items = [];

      await saveCart(cart);
    }

    return respond(
      res,
      200,
      "Cart cleared successfully",
      await formatCart(cart)
    );

  } catch (error) {
    return handleError(res, error, next);
  }
}

async function mergeGuestCart(req, res, next) {
  try {
    const userId = req.user.id;
    const guestId = req.guestId;
    const userCart = await Cart.findOne({ user: userId })
      .select("+guestId +mergedGuestIds");
    const guestCart = await Cart.findOne({ guestId })
      .select("+guestId +mergedGuestIds");

    if (!guestCart) {
      return respond(
        res,
        200,
        "Cart retrieved successfully",
        await formatCart(userCart)
      );
    }

    if (guestCart.expiresAt && guestCart.expiresAt <= new Date()) {
      await Cart.deleteOne({ _id: guestCart._id, guestId });
      rotateGuestCartIdentity(res);
      return respond(
        res,
        200,
        "Cart retrieved successfully",
        await formatCart(userCart)
      );
    }

    if (userCart?.mergedGuestIds.includes(guestId)) {
      await Cart.deleteOne({ _id: guestCart._id, guestId });
      rotateGuestCartIdentity(res);
      return respond(
        res,
        200,
        "Cart retrieved successfully",
        await formatCart(userCart)
      );
    }

    if (!userCart) {
      guestCart.user = userId;
      guestCart.guestId = null;
      guestCart.expiresAt = null;
      await guestCart.save();
      rotateGuestCartIdentity(res);
      return respond(
        res,
        200,
        "Guest cart merged successfully",
        await formatCart(guestCart)
      );
    }

    const pendingChanges = [];
    let newItemCount = 0;
    for (const guestItem of guestCart.items) {
      const priorChange = pendingChanges.find(({ guestItem: pendingItem }) =>
        pendingItem.product.equals(guestItem.product) &&
        String(pendingItem.variantId || "") === String(guestItem.variantId || "")
      );
      const currentItem = priorChange?.currentItem || userCart.items.find((item) =>
        item.product.equals(guestItem.product) &&
        String(item.variantId || "") === String(guestItem.variantId || "")
      );
      const quantity = guestItem.quantity +
        (priorChange?.quantity || currentItem?.quantity || 0);

      if (!isValidQuantity(quantity)) {
        throw cartError(409, "Merged cart quantity exceeds the item limit");
      }
      if (
        !currentItem &&
        !priorChange &&
        userCart.items.length + newItemCount >= MAX_CART_ITEMS
      ) {
        throw cartError(409, "Merged cart exceeds the item limit");
      }

      if (priorChange) {
        priorChange.quantity = quantity;
      } else {
        if (!currentItem) newItemCount += 1;
        pendingChanges.push({ guestItem, currentItem, quantity });
      }
    }

    for (const { guestItem, currentItem, quantity } of pendingChanges) {
      if (currentItem) {
        currentItem.quantity = quantity;
      } else {
        userCart.items.push({
          product: guestItem.product,
          variantId: guestItem.variantId,
          quantity
        });
      }
    }

    userCart.mergedGuestIds.push(guestId);
    if (userCart.mergedGuestIds.length > 100) {
      userCart.mergedGuestIds = userCart.mergedGuestIds.slice(-100);
    }
    await userCart.save();
    await Cart.deleteOne({ _id: guestCart._id, guestId });
    rotateGuestCartIdentity(res);

    return respond(
      res,
      200,
      "Guest cart merged successfully",
      await formatCart(userCart)
    );
  } catch (error) {
    return handleError(res, error, next);
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeGuestCart,
  importLegacyCart
};

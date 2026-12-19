const crypto = require("crypto");
const mongoose = require("mongoose");
const Cart = require("../models/cart");
const Order = require("../models/order");
const Product = require("../models/product");

const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"];
const ORDER_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};
const MAX_PAGE_SIZE = 100;

function respond(res, status, message, data = null, error = null, pagination = undefined) {
  const body = {
    data,
    error,
    success: status < 400,
    message,
  };
  if (pagination !== undefined) body.pagination = pagination;
  return res.status(status).json(body);
}

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function handleOrderError(res, error, next) {
  if (Number.isInteger(error.status)) {
    return respond(res, error.status, error.message);
  }
  if (error.code === 20 && /Transaction numbers are only allowed/i.test(error.message || "")) {
    return respond(
      res,
      503,
      "Order changes require MongoDB transaction support. Configure MongoDB as a replica set or connect to a replica set-capable deployment."
    );
  }
  return next(error);
}

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function normalizeOrderInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "A valid order request is required" };
  }

  const inputCustomer = body.customer;
  const inputAddress = body.shippingAddress;
  if (!inputCustomer || typeof inputCustomer !== "object" || Array.isArray(inputCustomer)) {
    return { error: "Customer information is required" };
  }
  if (!inputAddress || typeof inputAddress !== "object" || Array.isArray(inputAddress)) {
    return { error: "A shipping address is required" };
  }

  const customer = {
    fullName: cleanString(inputCustomer.fullName),
    email: cleanString(inputCustomer.email).toLowerCase(),
    phone: cleanString(inputCustomer.phone),
  };
  const shippingAddress = {
    addressLine1: cleanString(inputAddress.line1 ?? inputAddress.addressLine1),
    addressLine2: cleanString(inputAddress.line2 ?? inputAddress.addressLine2),
    city: cleanString(inputAddress.city),
    state: cleanString(inputAddress.region ?? inputAddress.state),
    postalCode: cleanString(inputAddress.postalCode),
    country: cleanString(inputAddress.country),
  };
  const customerNote = cleanString(body.notes ?? body.customerNote);

  if (!customer.fullName) return { error: "Full name is required" };
  if (!validEmail(customer.email)) return { error: "A valid email address is required" };
  if (customer.phone.length > 40 || customer.phone.replace(/\D/g, "").length < 6) {
    return { error: "A valid phone number is required" };
  }
  if (!shippingAddress.addressLine1) return { error: "Street address is required" };
  if (!shippingAddress.city) return { error: "City is required" };
  if (!shippingAddress.country) return { error: "Country is required" };
  if (
    customer.fullName.length > 100 ||
    customer.email.length > 254 ||
    shippingAddress.addressLine1.length > 200 ||
    shippingAddress.addressLine2.length > 200 ||
    shippingAddress.city.length > 100 ||
    shippingAddress.state.length > 100 ||
    shippingAddress.postalCode.length > 30 ||
    shippingAddress.country.length > 100 ||
    customerNote.length > 500
  ) {
    return { error: "One or more order fields exceed the maximum length" };
  }
  if (body.paymentMethod !== "cod") {
    return { error: "Cash on delivery is the only available payment method" };
  }

  return { customer, shippingAddress, customerNote };
}

function publicOrder(order, {
  includeCustomer = true,
  includeAddress = true,
  includeCustomerNote = false,
} = {}) {
  const value = typeof order.toObject === "function" ? order.toObject() : order;
  const result = {
    id: String(value._id),
    orderNumber: value.orderNumber,
    items: value.items.map((item) => ({
      productId: String(item.product),
      name: item.name,
      image: item.image,
      variant: item.variant,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    subtotal: value.subtotal,
    shippingFee: value.shippingFee,
    tax: value.tax,
    discount: value.discount,
    total: value.total,
    currency: value.currency,
    status: value.status,
    paymentStatus: value.paymentStatus,
    paymentMethod: value.paymentMethod,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };

  if (includeCustomer) result.customer = value.customer;
  if (includeAddress) result.shippingAddress = value.shippingAddress;
  if (includeCustomerNote) result.customerNote = value.customerNote || "";
  return result;
}

function getCartFilter(req) {
  if (req.user?.id) return { user: req.user.id };
  if (typeof req.guestId === "string" && /^[a-f0-9]{64}$/.test(req.guestId)) {
    return { guestId: req.guestId };
  }
  throw httpError(401, "Cart identity is required");
}

async function reserveCartItem(item, session) {
  const product = item.product;
  if (!product || !product.isActive) {
    throw httpError(409, "A product in your bag is no longer available");
  }

  let variant = null;
  if (item.variantId) {
    variant = product.variants.id(item.variantId);
    if (!variant || variant.isActive === false) {
      throw httpError(409, "A selected product option is no longer available");
    }
  } else if (product.variants.length > 0) {
    throw httpError(409, "Please select a product option before placing the order");
  }

  const stockFilter = variant
    ? {
        _id: product._id,
        isActive: true,
        variants: {
          $elemMatch: {
            _id: variant._id,
            isActive: { $ne: false },
            stock: { $gte: item.quantity },
          },
        },
      }
    : {
        _id: product._id,
        isActive: true,
        stock: { $gte: item.quantity },
      };
  const stockUpdate = variant
    ? { $inc: { "variants.$.stock": -item.quantity } }
    : { $inc: { stock: -item.quantity } };
  const result = await Product.updateOne(stockFilter, stockUpdate, { session });

  if (result.matchedCount !== 1) {
    throw httpError(409, "There is not enough stock to fulfill your bag");
  }

  const price = variant?.price ?? product.price;
  const unitPrice = Math.round(Number(price) * 100);
  const lineTotal = unitPrice * item.quantity;
  if (!Number.isSafeInteger(unitPrice) || !Number.isSafeInteger(lineTotal)) {
    throw httpError(409, "A product price is invalid");
  }

  return {
    product: product._id,
    name: product.name,
    image: product.images[0] || "",
    variant: {
      variantId: variant?._id || null,
      size: variant?.size || "",
      color: variant?.color || "",
    },
    quantity: item.quantity,
    unitPrice,
    lineTotal,
  };
}

async function createOrder(req, res, next) {
  const input = normalizeOrderInput(req.body);
  if (input.error) return respond(res, 400, input.error);

  const orderNumber = `RW-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
  const trackingToken = req.user ? null : crypto.randomBytes(32).toString("base64url");
  const trackingTokenHash = trackingToken
    ? crypto.createHash("sha256").update(trackingToken).digest("hex")
    : undefined;
  const session = await mongoose.startSession();
  let createdOrder;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne(getCartFilter(req))
        .populate("items.product")
        .session(session);

      if (!cart || cart.items.length === 0) {
        throw httpError(400, "Your bag is empty");
      }
      if (!req.user && cart.expiresAt && cart.expiresAt <= new Date()) {
        throw httpError(400, "Your guest bag has expired");
      }

      const items = [];
      let subtotal = 0;
      for (const item of cart.items) {
        if (!Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
          throw httpError(409, "A bag item has an invalid quantity");
        }
        const orderItem = await reserveCartItem(item, session);
        items.push(orderItem);
        subtotal += orderItem.lineTotal;
        if (!Number.isSafeInteger(subtotal)) {
          throw httpError(409, "Order total is invalid");
        }
      }

      const [order] = await Order.create(
        [{
          orderNumber,
          user: req.user?.id || null,
          trackingTokenHash,
          customer: input.customer,
          shippingAddress: input.shippingAddress,
          items,
          subtotal,
          shippingFee: 0,
          tax: 0,
          discount: 0,
          total: subtotal,
          currency: "USD",
          paymentMethod: "cod",
          customerNote: input.customerNote,
        }],
        { session }
      );
      await Cart.deleteOne({ _id: cart._id }, { session });
      createdOrder = order;
    });

    const data = publicOrder(createdOrder);
    if (trackingToken) data.trackingToken = trackingToken;
    return respond(res, 201, "Order created successfully", data);
  } catch (error) {
    return handleOrderError(res, error, next);
  } finally {
    await session.endSession();
  }
}

function getPagination(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);
  if (!Number.isSafeInteger(page) || !Number.isSafeInteger(limit) ||
      page < 1 || limit < 1 || limit > MAX_PAGE_SIZE ||
      !Number.isSafeInteger((page - 1) * limit)) {
    return null;
  }
  return { page, limit, skip: (page - 1) * limit };
}

async function getOrders(req, res, next) {
  const pagination = getPagination(req.query);
  if (!pagination) return respond(res, 400, "Invalid pagination parameters");
  const filter = {};
  if (req.query.status !== undefined) {
    if (!ORDER_STATUSES.includes(req.query.status)) {
      return respond(res, 400, "Invalid order status");
    }
    filter.status = req.query.status;
  }
  if (typeof req.query.search === "string" && req.query.search.trim()) {
    const keyword = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { orderNumber: { $regex: keyword, $options: "i" } },
      { "customer.fullName": { $regex: keyword, $options: "i" } },
      { "customer.email": { $regex: keyword, $options: "i" } },
    ];
  }

  try {
    const [orders, totalOrders, allOrders, pendingOrders, unpaidCodOrders] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
      Order.countDocuments(filter),
      Order.countDocuments(),
      Order.countDocuments({ status: "pending" }),
      Order.countDocuments({ paymentMethod: "cod", paymentStatus: "unpaid" }),
    ]);
    const totalPages = Math.ceil(totalOrders / pagination.limit);
    return respond(
      res,
      200,
      "Orders retrieved successfully",
      orders.map((order) => publicOrder(order)),
      null,
      {
        currentPage: pagination.page,
        limit: pagination.limit,
        totalOrders,
        totalPages,
        hasNextPage: pagination.page < totalPages,
        hasPreviousPage: pagination.page > 1,
        stats: {
          totalOrders: allOrders,
          pendingOrders,
          unpaidCodOrders,
        },
      }
    );
  } catch (error) {
    return next(error);
  }
}

async function getOrderById(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return respond(res, 400, "Invalid order ID");
  }
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return respond(res, 404, "Order not found");
    return respond(
      res,
      200,
      "Order retrieved successfully",
      publicOrder(order, { includeCustomerNote: true })
    );
  } catch (error) {
    return next(error);
  }
}

async function getMyOrders(req, res, next) {
  const pagination = getPagination(req.query);
  if (!pagination) return respond(res, 400, "Invalid pagination parameters");

  try {
    const filter = { user: req.user.id };
    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
      Order.countDocuments(filter),
    ]);
    const totalPages = Math.ceil(totalOrders / pagination.limit);
    return respond(
      res,
      200,
      "Your orders retrieved successfully",
      orders.map((order) => publicOrder(order)),
      null,
      {
        currentPage: pagination.page,
        limit: pagination.limit,
        totalOrders,
        totalPages,
        hasNextPage: pagination.page < totalPages,
        hasPreviousPage: pagination.page > 1,
      }
    );
  } catch (error) {
    return next(error);
  }
}

async function getMyOrderById(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return respond(res, 400, "Invalid order ID");
  }
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) return respond(res, 404, "Order not found");
    return respond(res, 200, "Order retrieved successfully", publicOrder(order));
  } catch (error) {
    return next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return respond(res, 400, "Invalid order ID");
  }
  const nextStatus = req.body?.status;
  const nextPaymentStatus = req.body?.paymentStatus;
  if (
    (nextStatus === undefined && nextPaymentStatus === undefined) ||
    (nextStatus !== undefined && !ORDER_STATUSES.includes(nextStatus)) ||
    (nextPaymentStatus !== undefined && !PAYMENT_STATUSES.includes(nextPaymentStatus))
  ) {
    return respond(res, 400, "Invalid order or payment status");
  }

  const session = await mongoose.startSession();
  try {
    let order;
    await session.withTransaction(async () => {
      order = await Order.findById(req.params.id).session(session);
      if (!order) throw httpError(404, "Order not found");
      if (nextStatus !== undefined && order.status !== nextStatus &&
          !ORDER_TRANSITIONS[order.status]?.includes(nextStatus)) {
        throw httpError(409, `Cannot change an order from ${order.status} to ${nextStatus}`);
      }

      if (nextStatus === "cancelled" && order.status !== "cancelled") {
        await restoreOrderStock(order, session);
      }
      if (nextStatus !== undefined) order.status = nextStatus;
      if (nextPaymentStatus !== undefined) order.paymentStatus = nextPaymentStatus;
      await order.save({ session });
    });
    return respond(res, 200, "Order status updated successfully", publicOrder(order));
  } catch (error) {
    return handleOrderError(res, error, next);
  } finally {
    await session.endSession();
  }
}

async function restoreOrderStock(order, session) {
  for (const item of order.items) {
    let result;
    if (item.variant?.variantId) {
      result = await Product.updateOne(
        {
          _id: item.product,
          variants: { $elemMatch: { _id: item.variant.variantId } },
        },
        { $inc: { "variants.$.stock": item.quantity } },
        { session }
      );
    } else {
      result = await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } },
        { session }
      );
    }
    if (result.matchedCount !== 1) {
      throw httpError(409, "Unable to restore inventory for this order");
    }
  }
}

async function deleteOrder(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return respond(res, 400, "Invalid order ID");
  }
  const session = await mongoose.startSession();
  try {
    let order;
    await session.withTransaction(async () => {
      order = await Order.findById(req.params.id).session(session);
      if (!order) throw httpError(404, "Order not found");
      if (!["pending", "cancelled"].includes(order.status)) {
        throw httpError(409, "Only pending or cancelled orders can be deleted");
      }
      if (order.status === "pending") await restoreOrderStock(order, session);
      await order.deleteOne({ session });
    });
    return respond(res, 200, "Order deleted successfully", { id: req.params.id });
  } catch (error) {
    return handleOrderError(res, error, next);
  } finally {
    await session.endSession();
  }
}

async function trackOrder(req, res, next) {
  const orderNumber = cleanString(req.body?.orderNumber).toUpperCase();
  const email = cleanString(req.body?.email).toLowerCase();
  if (!orderNumber || orderNumber.length > 40 || !validEmail(email)) {
    return respond(res, 400, "Order number and a valid email address are required");
  }

  try {
    const order = await Order.findOne({ orderNumber, "customer.email": email });
    if (!order) return respond(res, 404, "Order not found");
    return respond(
      res,
      200,
      "Order retrieved successfully",
      publicOrder(order, { includeCustomer: false, includeAddress: false })
    );
  } catch (error) {
    return next(error);
  }
}

async function trackOrderByToken(req, res, next) {
  const token = req.params.token;
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{40,64}$/.test(token)) {
    return respond(res, 404, "Order not found");
  }
  const trackingTokenHash = crypto.createHash("sha256").update(token).digest("hex");

  try {
    const order = await Order.findOne({ trackingTokenHash }).select("+trackingTokenHash");
    if (!order) return respond(res, 404, "Order not found");
    return respond(
      res,
      200,
      "Order retrieved successfully",
      publicOrder(order, { includeCustomer: false, includeAddress: false })
    );
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  getMyOrders,
  getMyOrderById,
  updateOrderStatus,
  deleteOrder,
  trackOrder,
  trackOrderByToken,
  handleOrderError,
};

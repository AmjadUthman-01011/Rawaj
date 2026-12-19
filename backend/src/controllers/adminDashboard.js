const Category = require("../models/category");
const Order = require("../models/order");
const Product = require("../models/product");
const User = require("../models/user");

const RANGES = ["7d", "30d", "qtd"];
const LOW_STOCK_THRESHOLD = 10;

function respond(res, status, message, data = null) {
  return res.status(status).json({
    data,
    error: null,
    success: status < 400,
    message,
  });
}

function getRangeStart(range, now) {
  const start = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  ));

  if (range === "qtd") {
    const quarterStartMonth = Math.floor(now.getUTCMonth() / 3) * 3;
    return new Date(Date.UTC(now.getUTCFullYear(), quarterStartMonth, 1));
  }

  start.setUTCDate(start.getUTCDate() - (range === "7d" ? 6 : 29));
  return start;
}

function formatOrder(order) {
  return {
    id: String(order._id),
    orderNumber: order.orderNumber,
    customerName: order.customer?.fullName || "—",
    items: order.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
    })),
    total: order.total,
    currency: order.currency,
    status: order.status,
    createdAt: order.createdAt,
  };
}

async function getAdminDashboard(req, res, next) {
  const range = typeof req.query.range === "string" ? req.query.range : "30d";
  if (!RANGES.includes(range)) {
    return respond(res, 400, "Invalid dashboard date range");
  }

  const now = new Date();
  const start = getRangeStart(range, now);
  const periodFilter = { createdAt: { $gte: start, $lte: now } };

  try {
    const [
      totalUsers,
      newUsers,
      totalProducts,
      lowStockProducts,
      outOfStockProducts,
      totalCategories,
      totalOrders,
      revenueByDay,
      categoryCounts,
      lowStockItems,
      recentOrders,
      latestUsers,
      latestProducts,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments(periodFilter),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({
        isActive: true,
        stock: { $gt: 0, $lt: LOW_STOCK_THRESHOLD },
      }),
      Product.countDocuments({ isActive: true, stock: { $lte: 0 } }),
      Category.countDocuments({ isActive: true }),
      Order.countDocuments(periodFilter),
      Order.aggregate([
        {
          $match: {
            ...periodFilter,
            status: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            orderCount: { $sum: 1 },
            revenueCents: { $sum: "$total" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Product.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
      Product.find({
        isActive: true,
        stock: { $gt: 0, $lt: LOW_STOCK_THRESHOLD },
      })
        .select("name stock category")
        .sort({ stock: 1, name: 1 })
        .limit(4)
        .lean(),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("orderNumber customer items total currency status createdAt")
        .lean(),
      User.find()
        .select("name email role isActive")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),
      Product.find({ isActive: true })
        .select("name category price stock")
        .sort({ updatedAt: -1 })
        .limit(3)
        .lean(),
    ]);

    const categoryProductCount = categoryCounts.reduce(
      (total, category) => total + category.count,
      0
    );
    const categoryMix = categoryCounts.map((category) => ({
      name: category._id || "Uncategorized",
      count: category.count,
      share: categoryProductCount
        ? Math.round((category.count / categoryProductCount) * 100)
        : 0,
    }));
    const revenueCents = revenueByDay.reduce(
      (total, day) => total + day.revenueCents,
      0
    );

    return respond(res, 200, "Admin dashboard retrieved successfully", {
      range,
      period: { from: start, to: now },
      metrics: {
        totalUsers,
        newUsers,
        totalProducts,
        lowStockProducts,
        outOfStockProducts,
        totalCategories,
        totalOrders,
        revenueCents,
      },
      revenueByDay: revenueByDay.map((day) => ({
        date: day._id,
        orderCount: day.orderCount,
        revenueCents: day.revenueCents,
      })),
      categoryMix,
      lowStockItems: lowStockItems.map((product) => ({
        name: product.name,
        category: product.category,
        stock: product.stock,
      })),
      recentOrders: recentOrders.map(formatOrder),
      latestUsers: latestUsers.map((user) => ({
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      })),
      latestProducts: latestProducts.map((product) => ({
        id: String(product._id),
        name: product.name,
        category: product.category,
        price: product.price,
        stock: product.stock,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAdminDashboard };

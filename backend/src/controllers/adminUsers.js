const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("../models/user");
const Order = require("../models/order");
const { isValidEmail, normalizeEmail } = require("../utils/validators/authValidator");
const {
  sendPasswordResetEmail,
  isConfigured: isPasswordResetEmailConfigured,
} = require("../utils/email/sendPasswordResetEmail");

const MAX_PAGE_SIZE = 100;

function respond(res, status, message, data = null, error = null, pagination = undefined) {
  const body = { data, error, success: status < 400, message };
  if (pagination !== undefined) body.pagination = pagination;
  return res.status(status).json(body);
}

function publicUser(user, orderStats = {}) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    orderCount: orderStats.orderCount || 0,
    totalSpentCents: orderStats.totalSpentCents || 0,
  };
}

function paginationFromQuery(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);
  const skip = (page - 1) * limit;
  if (
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger(limit) ||
    !Number.isSafeInteger(skip) ||
    page < 1 ||
    limit < 1 ||
    limit > MAX_PAGE_SIZE
  ) {
    return null;
  }
  return { page, limit, skip };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getAdminUsers(req, res, next) {
  const pagination = paginationFromQuery(req.query);
  if (!pagination) return respond(res, 400, "Invalid pagination parameters");

  const filter = {};
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search.length > 100) return respond(res, 400, "Search must be 100 characters or fewer");
  if (search) {
    const expression = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: expression }, { email: expression }];
  }
  if (req.query.status !== undefined) {
    if (!["active", "suspended"].includes(req.query.status)) {
      return respond(res, 400, "Invalid user status");
    }
    filter.isActive = req.query.status === "active";
  }

  try {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [users, totalUsers, allUsers, activeAdmins, newThisMonth] = await Promise.all([
      User.find(filter)
        .select("name email role isActive createdAt")
        .sort({ createdAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      User.countDocuments(filter),
      User.countDocuments(),
      User.countDocuments({ role: "admin", isActive: true }),
      User.countDocuments({ createdAt: { $gte: monthStart } }),
    ]);

    const userIds = users.map((user) => user._id);
    const orderStats = userIds.length
      ? await Order.aggregate([
          {
            $match: {
              user: { $in: userIds },
              status: { $ne: "cancelled" },
            },
          },
          {
            $group: {
              _id: "$user",
              orderCount: { $sum: 1 },
              totalSpentCents: { $sum: "$total" },
            },
          },
        ])
      : [];
    const statsByUserId = new Map(
      orderStats.map((stats) => [String(stats._id), stats])
    );
    const totalPages = Math.ceil(totalUsers / pagination.limit);

    return respond(
      res,
      200,
      "Users retrieved successfully",
      users.map((user) => publicUser(user, statsByUserId.get(String(user._id)))),
      null,
      {
        currentPage: pagination.page,
        limit: pagination.limit,
        totalUsers,
        totalPages,
        hasNextPage: pagination.page < totalPages,
        hasPreviousPage: pagination.page > 1,
        stats: { totalUsers: allUsers, activeAdmins, newThisMonth },
      }
    );
  } catch (error) {
    return next(error);
  }
}

async function createAdminUser(req, res, next) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = normalizeEmail(req.body?.email);

  if (name.length < 2 || name.length > 100) {
    return respond(res, 400, "Name must be between 2 and 100 characters");
  }
  if (!isValidEmail(email)) return respond(res, 400, "A valid email address is required");
  if (!isPasswordResetEmailConfigured()) {
    return respond(res, 503, "Email delivery must be configured before inviting users");
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  try {
    const user = await User.create({
      name,
      email,
      password: crypto.randomBytes(32).toString("base64url"),
      role: "user",
      isActive: true,
      passwordResetToken: crypto.createHash("sha256").update(rawToken).digest("hex"),
      passwordResetExpires: new Date(Date.now() + 30 * 60 * 1000),
    });

    try {
      await sendPasswordResetEmail(user.email, rawToken);
    } catch (emailError) {
      await User.deleteOne({ _id: user._id });
      if (emailError.status === 503) {
        return respond(res, 503, "Email delivery is unavailable; the user was not created");
      }
      return respond(res, 502, "Invitation email could not be sent; the user was not created");
    }

    return respond(res, 201, "User created and invitation email sent", publicUser(user));
  } catch (error) {
    if (error.code === 11000) return respond(res, 409, "An account with this email already exists");
    return next(error);
  }
}

async function updateAdminUserStatus(req, res, next) {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) return respond(res, 400, "Invalid user ID");
  if (typeof req.body?.isActive !== "boolean") {
    return respond(res, 400, "isActive must be a boolean");
  }
  if (id === req.user.id && !req.body.isActive) {
    return respond(res, 400, "You cannot suspend your own account");
  }

  try {
    const user = await User.findById(id).select("+sessionVersion");
    if (!user) return respond(res, 404, "User not found");
    if (user.role === "admin" && user.isActive && !req.body.isActive) {
      const activeAdmins = await User.countDocuments({
        role: "admin",
        isActive: true,
        _id: { $ne: user._id },
      });
      if (activeAdmins === 0) {
        return respond(res, 409, "The last active admin account cannot be suspended");
      }
    }

    if (user.isActive !== req.body.isActive) {
      user.isActive = req.body.isActive;
      if (!req.body.isActive) user.sessionVersion += 1;
      await user.save();
    }
    return respond(res, 200, "User status updated successfully", publicUser(user));
  } catch (error) {
    return next(error);
  }
}

async function deleteAdminUser(req, res, next) {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) return respond(res, 400, "Invalid user ID");
  if (id === req.user.id) return respond(res, 400, "You cannot remove your own account");

  try {
    const user = await User.findById(id);
    if (!user) return respond(res, 404, "User not found");
    if (user.role === "admin" && user.isActive) {
      const activeAdmins = await User.countDocuments({
        role: "admin",
        isActive: true,
        _id: { $ne: user._id },
      });
      if (activeAdmins === 0) {
        return respond(res, 409, "The last active admin account cannot be removed");
      }
    }
    if (await Order.exists({ user: user._id })) {
      return respond(res, 409, "Users with order history cannot be removed; suspend the account instead");
    }

    await User.deleteOne({ _id: user._id });
    return respond(res, 200, "User removed successfully", { id });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminUsers,
  createAdminUser,
  updateAdminUserStatus,
  deleteAdminUser,
};

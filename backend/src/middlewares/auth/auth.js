const jwt = require("jsonwebtoken");
const User = require("../../models/user");
const COOKIE_NAME = "rawaj_token";

async function resolveUser(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    const user = await User.findById(payload.id);
    if (!user || !user.isActive) return null;
    if (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime()) return null;
    return user;
  } catch {
    return null;
  }
}

async function requireAuth(req, res, next) {
  const user = await resolveUser(req);
  if (!user) {
    return res.status(401).json({ data: null, error: null, success: false, message: "Not authenticated" });
  }
  req.user = { id: user._id.toString(), role: user.role };
  next();
}

async function optionalAuth(req, _res, next) {
  const user = await resolveUser(req);
  req.user = user ? { id: user._id.toString(), role: user.role } : null;
  next();
}

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ data: null, error: null, success: false, message: "Forbidden" });
  }
  next();
};

module.exports = { requireAuth, optionalAuth, requireRole };
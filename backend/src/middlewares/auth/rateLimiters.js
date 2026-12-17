const { rateLimit } = require("express-rate-limit");

function makeLimiter({ windowMs, limit, message, ...rest }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({ data: null, error: null, success: false, message }),
    ...rest,
  });
}

const emailKey = (req) => {
  const email = req.body?.data?.email ?? req.body?.email;
  return typeof email === "string"
    ? email.trim().toLowerCase().slice(0, 254)
    : "no-email";
};

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

// Baseline for every /api route
const globalLimiter = makeLimiter({
  windowMs: 15 * MIN,
  limit: 300,
  message: "Too many requests, please try again later",
});

// Per IP: only failed logins count
const loginLimiter = makeLimiter({
  windowMs: 15 * MIN,
  limit: 10,
  skipSuccessfulRequests: true,
  message: "Too many login attempts, please try again later",
});

// Per email: stops one account being attacked from many IPs
const loginEmailLimiter = makeLimiter({
  windowMs: 15 * MIN,
  limit: 5,
  skipSuccessfulRequests: true,
  keyGenerator: emailKey,
  message: "Too many login attempts for this account, please try again later",
});

const registerLimiter = makeLimiter({
  windowMs: HOUR,
  limit: 5,
  message: "Too many accounts created, please try again later",
});

const passwordResetLimiter = makeLimiter({
  windowMs: HOUR,
  limit: 5,
  message: "Too many password reset requests, please try again later",
});

// Limits order creation attempts per client
const orderLimiter = makeLimiter({
  windowMs: 15 * MIN,
  limit: 10,
  message: "Too many order attempts, please try again later",
});

const trackingLimiter = makeLimiter({
  windowMs: 15 * MIN,
  limit: 10,
  message: "Too many lookups, please try again later",
});

module.exports = {
  globalLimiter,
  loginLimiter,
  loginEmailLimiter,
  registerLimiter,
  passwordResetLimiter,
  orderLimiter,
  trackingLimiter,
};
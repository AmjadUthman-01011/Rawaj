const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const {
  normalizeEmail,
  isValidEmail,
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateResetPassword
} = require("../utils/validators/authValidator");
const {
  sendPasswordResetEmail,
  isConfigured: isPasswordResetEmailConfigured
} = require("../utils/email/sendPasswordResetEmail");
const COOKIE_NAME = "rawaj_token";
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 12);
const SHORT_SESSION_SECONDS = 60 * 60;
const LONG_SESSION_SECONDS = 30 * 24 * 60 * 60;

function respond(res, status, message, data = null, error = null) {
  return res.status(status).json({
    data, error, success: status < 400, message,
  });
}

function cookieOptions(maxAge = SHORT_SESSION_SECONDS * 1000) {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: (process.env.COOKIE_SAME_SITE || "lax").toLowerCase(),
    maxAge,
    path: "/",
  };
}

function setSession(res, user, rememberMe = false) {
  const sessionSeconds = rememberMe
    ? LONG_SESSION_SECONDS
    : SHORT_SESSION_SECONDS;
  const token = jwt.sign(
    { id: user._id, sessionVersion: user.sessionVersion || 0 },
    process.env.JWT_SECRET,
    {
      expiresIn: sessionSeconds,
      algorithm: "HS256",
    }
  );
  res.cookie(COOKIE_NAME, token, cookieOptions(sessionSeconds * 1000));
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt
  };
}

async function register(req, res, next) {    
  try {
    const data = req.body?.data;

    const validation = validateRegister(data);

    if (!validation.success) {
      return respond(
        res,
        400,
        "Invalid registration data",
        null,
        validation.error
      );
    }

    const user = await User.create({
      name: data.name.trim(),
      email: normalizeEmail(data.email),
      password: data.password,
      role: "user",
      isActive: true
    });

    setSession(res, user);

    return respond(
      res,
      201,
      "Account created successfully",
      publicUser(user)
    );

  } catch (error) {
    if (error.code === 11000) {
      return respond(
        res,
        409,
        "An account with this email already exists"
      );
    }

    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const data = req.body?.data;

    const validation = validateLogin(data);

    if (!validation.success) {
      return respond(res, 401, "Invalid email or password");
    }

    const email = normalizeEmail(data.email);

    const user = await User.findOne({ email })
      .select("+password +sessionVersion");

    const isMatch = await bcrypt.compare(
      data.password,
      user ? user.password : DUMMY_HASH
    );

    if (!user || !isMatch || !user.isActive) {
      return respond(res, 401, "Invalid email or password");
    }

    setSession(res, user, data.rememberMe === true);

    return respond(
      res,
      200,
      "Logged in successfully",
      publicUser(user)
    );

  } catch (error) {
    return next(error);
  }
}

function logout(_req, res) {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie(COOKIE_NAME, options);
  return respond(res, 200, "Logged out");
}

async function getCurrentUser(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.isActive) return respond(res, 401, "Not authenticated");
    return respond(res, 200, "OK", publicUser(user));
  } catch (error) {
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const validation = validateChangePassword(req.body);
    if (!validation.success) {
      return respond(res, 400, "Invalid password data", null, validation.error);
    }
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select("+password +sessionVersion");
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return respond(res, 401, "Current password is incorrect");
    }

    user.password = newPassword;
    user.sessionVersion += 1;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    setSession(res, user);
    return respond(res, 200, "Password changed");
  } catch (error) {
    return next(error);
  }
}

async function forgotPassword(req, res, next) {
  const generic = "If that email is registered, a reset link has been sent.";
  try {
    const email = normalizeEmail(req.body?.email);
    if (!isValidEmail(email)) return respond(res, 200, generic);
    if (!isPasswordResetEmailConfigured()) {
      return respond(res, 503, "Password reset email is not configured");
    }

    const user = await User.findOne({ email });
    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      user.passwordResetToken = crypto.createHash("sha256").update(rawToken).digest("hex");
      user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();
      await sendPasswordResetEmail(user.email, rawToken);
    }
    return respond(res, 200, generic);
  } catch (error) {
    return next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body ?? {};
    const validation = validateResetPassword({ token, newPassword });
    if (!validation.success) {
      return respond(res, 400, "Invalid reset request", null, validation.error);
    }

    const hashed = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      passwordResetToken: hashed,
      passwordResetExpires: { $gt: new Date() },
    }).select("+passwordResetToken +passwordResetExpires +sessionVersion");

    if (!user) return respond(res, 400, "Reset link is invalid or has expired");

    user.password = newPassword;
    user.sessionVersion += 1;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return respond(res, 200, "Password reset successfully");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login, register, logout, getCurrentUser,
  changePassword, forgotPassword, resetPassword,
};
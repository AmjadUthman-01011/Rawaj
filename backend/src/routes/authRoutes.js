const authController = require("../controllers/auth");
const route = require("express").Router();
const { requireAuth } = require("../middlewares/auth/auth");
const {
  loginLimiter,
  loginEmailLimiter,
  registerLimiter,
  passwordResetLimiter
} = require("../middlewares/auth/rateLimiters");

//route.post("/login", authController.login);
//route.post("/register", authController.register);
//route.post("/logout", authController.logout);

route.post("/login", loginLimiter, loginEmailLimiter, authController.login);
route.post("/register", registerLimiter, authController.register);
route.post("/logout", authController.logout);
//POST	/api/auth/refresh	Valid refresh token

//GET	/api/auth/me	Authenticated
route.get("/me",requireAuth, authController.getCurrentUser);

//PUT	/api/auth/change-password	Authenticated
route.put("/change-password", requireAuth, authController.changePassword);

//POST	/api/auth/forgot-password	Public
//route.post("/forgot-password", authController.forgotPassword);
route.post("/forgot-password", passwordResetLimiter, authController.forgotPassword);

//POST	/api/auth/reset-password	Valid reset token
//route.post("/reset-password", authController.resetPassword);
route.post("/reset-password", passwordResetLimiter, authController.resetPassword);


module.exports = route;

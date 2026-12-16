function normalizeEmail(value) {
  return typeof value === "string"
    ? value.trim().toLowerCase()
    : null;
}

function isValidEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

function isValidPassword(value) {
  return (
    typeof value === "string" &&
    value.length >= 8 &&
    Buffer.byteLength(value, "utf8") <= 72
  );
}

function isValidBody(data) {
  return data &&
    typeof data === "object" &&
    !Array.isArray(data);
}

function result(errors) {
  const success = Object.keys(errors).length === 0;

  return {
    success,
    error: success ? null : errors
  };
}

function validateRegister(data) {
  const errors = {};

  if (!isValidBody(data)) {
    return result({ data: "Invalid registration data" });
  }

  if (
    typeof data.name !== "string" ||
    data.name.trim().length < 2 ||
    data.name.trim().length > 100
  ) {
    errors.name = "Name must be 2-100 characters";
  }

  if (!isValidEmail(normalizeEmail(data.email))) {
    errors.email = "A valid email is required";
  }

  if (!isValidPassword(data.password)) {
    errors.password =
      "Password must contain at least 8 characters and at most 72 bytes";
  }

  return result(errors);
}

function validateLogin(data) {
  const errors = {};

  if (!isValidBody(data)) {
    return result({ data: "Invalid login data" });
  }

  if (!isValidEmail(normalizeEmail(data.email))) {
    errors.email = "Invalid email";
  }

  if (!isValidPassword(data.password)) {
    errors.password = "Invalid password";
  }

  if (data.rememberMe !== undefined && typeof data.rememberMe !== "boolean") {
    errors.rememberMe = "rememberMe must be a boolean";
  }

  return result(errors);
}

function validateChangePassword(data) {
  const errors = {};

  if (!isValidBody(data)) {
    return result({ data: "Invalid password data" });
  }

  if (!isValidPassword(data.currentPassword)) {
    errors.currentPassword = "Invalid current password";
  }

  if (!isValidPassword(data.newPassword)) {
    errors.newPassword = "Invalid new password";
  }

  if (data.currentPassword === data.newPassword) {
    errors.newPassword =
      "New password must be different from current password";
  }

  return result(errors);
}

function validateResetPassword(data) {
  const errors = {};

  if (!isValidBody(data)) {
    return result({ data: "Invalid reset data" });
  }

  if (
    typeof data.token !== "string" ||
    !/^[a-f0-9]{64}$/.test(data.token)
  ) {
    errors.token = "Invalid reset token";
  }

  if (!isValidPassword(data.newPassword)) {
    errors.newPassword = "Invalid new password";
  }

  return result(errors);
}

module.exports = {
  normalizeEmail,
  isValidEmail,
  isValidPassword,
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateResetPassword
};
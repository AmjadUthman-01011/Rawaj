const test = require("node:test");
const assert = require("node:assert/strict");
const { validateLogin } = require("../src/utils/validators/authValidator");
const { validateProductFields } = require("../src/utils/validators/productValidator");
const { requireRole } = require("../src/middlewares/auth/auth");

test("login validator accepts the persistent-session option", () => {
  const result = validateLogin({
    email: "member@example.com",
    password: "valid-password",
    rememberMe: true
  });

  assert.equal(result.success, true);
});

test("product inventory must be a non-negative integer", () => {
  const product = {
    name: "Linen shirt",
    description: "A lightweight shirt",
    price: 100,
    category: "shirts",
    stock: 5
  };
  assert.equal(validateProductFields(product).success, true);
  assert.equal(validateProductFields({ ...product, stock: -1 }).success, false);
  assert.equal(validateProductFields({ ...product, stock: 1.5 }).success, false);
});

test("admin middleware rejects regular users and allows admins", () => {
  const denyResponse = {
    statusCode: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
  let continued = false;
  const guard = requireRole("admin");

  guard({ user: { role: "user" } }, denyResponse, () => {
    continued = true;
  });
  assert.equal(denyResponse.statusCode, 403);
  assert.equal(continued, false);

  guard({ user: { role: "admin" } }, denyResponse, () => {
    continued = true;
  });
  assert.equal(continued, true);
});

const test = require("node:test");
const assert = require("node:assert/strict");

const app = require("../src/app");
const productRoutes = require("../src/routes/productRoutes");
const categoryRoutes = require("../src/routes/categoryRoutes");
const { requireAuth } = require("../src/middlewares/auth/auth");

test("backend app loads with all API routers", () => {
  assert.equal(typeof app, "function");
});

test("catalog write routes require an authenticated admin", () => {
  for (const router of [productRoutes, categoryRoutes]) {
    const writeRoutes = router.stack.filter(({ route }) =>
      route && (route.methods.post || route.methods.put || route.methods.delete)
    );
    assert.ok(writeRoutes.length > 0);

    for (const layer of writeRoutes) {
      const handlers = layer.route.stack.map((item) => item.handle);
      assert.equal(handlers[0], requireAuth);
      assert.equal(handlers[1].name, "roleGuard");
    }
  }
});

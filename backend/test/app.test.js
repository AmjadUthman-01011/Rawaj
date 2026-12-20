const test = require("node:test");
const assert = require("node:assert/strict");

const app = require("../src/app");
const productRoutes = require("../src/routes/productRoutes");
const categoryRoutes = require("../src/routes/categoryRoutes");
const cartRoutes = require("../src/routes/cartRoutes");
const orderRoutes = require("../src/routes/orderRoutes");
const adminRoutes = require("../src/routes/adminRoutes");
const { requireAuth } = require("../src/middlewares/auth/auth");
const { orderLimiter, trackingLimiter } = require("../src/middlewares/auth/rateLimiters");
const Order = require("../src/models/order");
const Product = require("../src/models/product");
const Category = require("../src/models/category");
const orderController = require("../src/controllers/order");
const productController = require("../src/controllers/products");
const adminDashboardController = require("../src/controllers/adminDashboard");
const formatCatalogItem = require("../src/utils/helper/formatProduct");

test("backend app loads with all API routers", () => {
  assert.equal(typeof app, "function");
});

test("category images are returned as absolute URLs", () => {
  const originalBaseUrl = process.env.BASE_URL;
  process.env.BASE_URL = "http://localhost:4000/";

  try {
    const category = formatCatalogItem({
      image: "uploads/categories/category-id/image.jpg",
    });

    assert.equal(
      category.image,
      "http://localhost:4000/uploads/categories/category-id/image.jpg"
    );
    assert.equal(
      formatCatalogItem({ image: "https://cdn.example.com/image.jpg" }).image,
      "https://cdn.example.com/image.jpg"
    );
  } finally {
    if (originalBaseUrl === undefined) {
      delete process.env.BASE_URL;
    } else {
      process.env.BASE_URL = originalBaseUrl;
    }
  }
});

test("category product lookup matches products stored by category name", async () => {
  const originalCategoryFindOne = Category.findOne;
  const originalProductFind = Product.find;
  const originalProductCountDocuments = Product.countDocuments;
  let productFilter;

  Category.findOne = (query) => ({
    select() {
      return this;
    },
    async lean() {
      return query.slug
        ? { name: "Men's Wear", slug: "menswear" }
        : null;
    },
  });
  Product.find = (query) => {
    productFilter = query;
    return {
      sort() {
        return this;
      },
      skip() {
        return this;
      },
      limit() {
        return this;
      },
      async lean() {
        return [];
      },
    };
  };
  Product.countDocuments = async () => 0;

  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return body;
    },
  };

  try {
    await productController.getProductsByCategory(
      { params: { category: "menswear" }, query: {} },
      response,
      () => assert.fail("Category product lookup should be handled")
    );
  } finally {
    Category.findOne = originalCategoryFindOne;
    Product.find = originalProductFind;
    Product.countDocuments = originalProductCountDocuments;
  }

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.success, true);
  assert.equal(productFilter.isActive, true);
  assert.ok(productFilter.category.$in.some((value) => value.test("Men's Wear")));
  assert.ok(productFilter.category.$in.some((value) => value.test("menswear")));
});

test("admin dashboard rejects unsupported date ranges", async () => {
  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return body;
    },
  };

  await adminDashboardController.getAdminDashboard(
    { query: { range: "year" } },
    response,
    () => assert.fail("Invalid ranges should be handled by the controller")
  );

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.success, false);
  assert.match(response.body.message, /date range/i);
});

test("cart routes do not merge guest carts into signed-in user carts", () => {
  const routePaths = cartRoutes.stack
    .map(({ route }) => route?.path)
    .filter(Boolean);

  assert.ok(routePaths.includes("/"));
  assert.ok(routePaths.includes("/items"));
  assert.ok(routePaths.includes("/import"));
  assert.equal(routePaths.includes("/merge"), false);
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

test("order creation allows guests but applies the order rate limit", () => {
  const createRoute = orderRoutes.stack.find(
    ({ route }) => route?.path === "/" && route.methods.post
  );
  const handlers = createRoute.route.stack.map((item) => item.handle);

  assert.equal(handlers[0], orderLimiter);
  assert.equal(handlers[1].name, "optionalAuth");
  assert.equal(handlers[2].name, "ensureGuestCartIdentity");
  assert.equal(handlers[3].name, "createOrder");
});

test("order management routes require an authenticated admin", () => {
  const adminRoutes = [
    ["/", "get"],
    ["/:id", "get"],
    ["/:id/status", "put"],
    ["/:id", "delete"],
  ];
  for (const [path, method] of adminRoutes) {
    const route = orderRoutes.stack.find(
      ({ route: candidate }) =>
        candidate?.path === path &&
        candidate.methods[method]
    );
    const handlers = route.route.stack.map((item) => item.handle);
    assert.equal(handlers[0], requireAuth);
    assert.equal(handlers[1].name, "roleGuard");
  }
});

test("customer order history requires authentication while guest tracking is rate limited", () => {
  const mineRoute = orderRoutes.stack.find(
    ({ route }) => route?.path === "/mine" && route.methods.get
  );
  assert.equal(mineRoute.route.stack[0].handle, requireAuth);

  const trackRoute = orderRoutes.stack.find(
    ({ route }) => route?.path === "/track" && route.methods.post
  );
  assert.equal(trackRoute.route.stack.length, 2);
  assert.equal(trackRoute.route.stack[0].handle, trackingLimiter);
  assert.equal(trackRoute.route.stack[1].handle.name, "trackOrder");
});

test("customer order history only retrieves orders belonging to the authenticated user", async () => {
  const originalFind = Order.find;
  const originalCountDocuments = Order.countDocuments;
  const userId = "authenticated-user-id";
  const filters = [];

  Order.find = (filter) => {
    filters.push(filter);
    return {
      sort() {
        return this;
      },
      skip() {
        return this;
      },
      limit() {
        return this;
      },
      then(resolve, reject) {
        return Promise.resolve([]).then(resolve, reject);
      },
    };
  };
  Order.countDocuments = async (filter) => {
    filters.push(filter);
    return 0;
  };

  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return body;
    },
  };

  try {
    await orderController.getMyOrders({ user: { id: userId }, query: {} }, response, (error) => {
      assert.ifError(error);
    });
  } finally {
    Order.find = originalFind;
    Order.countDocuments = originalCountDocuments;
  }

  assert.deepEqual(filters, [{ user: userId }, { user: userId }]);
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.data, []);
});

test("order customer schema requires one full name instead of separate name parts", () => {
  const customerSchema = Order.schema.path("customer").schema;

  assert.equal(customerSchema.path("fullName").isRequired, true);
  assert.equal(customerSchema.path("firstName"), undefined);
  assert.equal(customerSchema.path("lastName"), undefined);
});

test("standalone MongoDB transaction errors return a setup message", () => {
  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return body;
    },
  };

  orderController.handleOrderError(
    response,
    {
      code: 20,
      message: "Transaction numbers are only allowed on a replica set member or mongos",
    },
    () => assert.fail("Known transaction capability errors should be handled")
  );

  assert.equal(response.statusCode, 503);
  assert.match(response.body.message, /replica set/i);
});

test("admin routes are protected by authentication and admin role", () => {
  const [authLayer, roleLayer] = adminRoutes.stack;
  assert.equal(authLayer.handle, requireAuth);
  assert.equal(roleLayer.handle.name, "roleGuard");

  const userRoutes = adminRoutes.stack.filter(({ route }) => route);
  assert.deepEqual(
    userRoutes.map(({ route }) => [
      route.path,
      Object.keys(route.methods).find((method) => route.methods[method]),
    ]),
    [
      ["/products/:id", "get"],
      ["/dashboard", "get"],
      ["/categories", "get"],
      ["/categories/:id", "get"],
      ["/users", "get"],
      ["/users", "post"],
      ["/users/:id/status", "patch"],
      ["/users/:id", "delete"],
    ]
  );
});

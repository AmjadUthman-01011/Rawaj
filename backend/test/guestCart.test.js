const test = require("node:test");
const assert = require("node:assert/strict");
const ensureGuestCartIdentity = require("../src/middlewares/auth/guestCart");

function runMiddleware(cookies) {
  const res = {
    setCookie: null,
    cookie(name, value, options) {
      this.setCookie = { name, value, options };
    }
  };
  const req = { cookies };
  let continued = false;

  ensureGuestCartIdentity(req, res, () => {
    continued = true;
  });

  return { req, res, continued };
}

test("creates a random HTTP-only guest identity cookie when missing", () => {
  const { req, res, continued } = runMiddleware({});

  assert.equal(continued, true);
  assert.match(req.guestId, /^[a-f0-9]{64}$/);
  assert.equal(res.setCookie.name, "rawaj_guest_id");
  assert.equal(res.setCookie.value, req.guestId);
  assert.equal(res.setCookie.options.httpOnly, true);
  assert.equal(res.setCookie.options.path, "/");
});

test("reuses a valid guest identity and replaces malformed values", () => {
  const validId = "a".repeat(64);
  const reused = runMiddleware({ rawaj_guest_id: validId });
  assert.equal(reused.req.guestId, validId);
  assert.equal(reused.res.setCookie.value, validId);

  const replaced = runMiddleware({ rawaj_guest_id: "not-a-guest-id" });
  assert.match(replaced.req.guestId, /^[a-f0-9]{64}$/);
  assert.notEqual(replaced.req.guestId, "not-a-guest-id");
});

const crypto = require("crypto");

const COOKIE_NAME = "rawaj_guest_id";
const GUEST_CART_LIFETIME = 30 * 24 * 60 * 60 * 1000;

function setGuestCookie(res, guestId) {
  res.cookie(COOKIE_NAME, guestId, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: "lax",
    maxAge: GUEST_CART_LIFETIME,
    path: "/"
  });
}

function isGuestId(value) {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

function ensureGuestCartIdentity(req, res, next) {
  let guestId = req.cookies?.[COOKIE_NAME];

  if (!isGuestId(guestId)) {
    guestId = crypto.randomBytes(32).toString("hex");
  }

  setGuestCookie(res, guestId);
  req.guestId = guestId;
  next();
}

module.exports = ensureGuestCartIdentity;
module.exports.rotateGuestCartIdentity = (res) => {
  setGuestCookie(res, crypto.randomBytes(32).toString("hex"));
};

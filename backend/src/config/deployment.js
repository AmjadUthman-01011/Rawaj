const COOKIE_SAME_SITE_VALUES = new Set(["strict", "lax", "none"]);

function validateHttpsOrigin(name, value) {
  if (!value) {
    throw new Error(`${name} is required in production`);
  }
  if (value !== value.trim()) {
    throw new Error(`${name} must be a valid HTTPS origin`);
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid HTTPS origin`);
  }

  if (
    url.protocol !== "https:" ||
    !url.hostname ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(`${name} must be an HTTPS origin without a path`);
  }
}

function validateDeploymentConfig(env = process.env) {
  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  if (typeof env.JWT_SECRET !== "string" || env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set to a random value of at least 32 characters");
  }

  const production = env.NODE_ENV === "production";
  if (production && env.COOKIE_SECURE !== "true") {
    throw new Error("COOKIE_SECURE must be true in production");
  }
  if (production && env.VERCEL === "1" && env.TRUST_PROXY !== "1") {
    throw new Error("TRUST_PROXY must be 1 when the API is deployed on Vercel");
  }

  const cookieSameSite = String(env.COOKIE_SAME_SITE || "lax").trim().toLowerCase();
  if (!COOKIE_SAME_SITE_VALUES.has(cookieSameSite)) {
    throw new Error("COOKIE_SAME_SITE must be strict, lax, or none");
  }
  if (cookieSameSite === "none" && env.COOKIE_SECURE !== "true") {
    throw new Error("COOKIE_SECURE must be true when COOKIE_SAME_SITE is none");
  }

  if (production) {
    validateHttpsOrigin("FRONTEND_URL", env.FRONTEND_URL);
    validateHttpsOrigin("BASE_URL", env.BASE_URL);
  }
  if (
    production &&
    env.VERCEL === "1" &&
    !env.BLOB_READ_WRITE_TOKEN &&
    !(env.BLOB_STORE_ID && env.VERCEL_OIDC_TOKEN)
  ) {
    throw new Error("Connect a Vercel Blob store to the backend project");
  }

  return { port, cookieSameSite };
}

module.exports = { validateDeploymentConfig };

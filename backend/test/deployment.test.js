const test = require("node:test");
const assert = require("node:assert/strict");
const { validateDeploymentConfig } = require("../src/config/deployment");

const productionConfig = {
  PORT: "4000",
  NODE_ENV: "production",
  JWT_SECRET: "a".repeat(32),
  COOKIE_SECURE: "true",
  TRUST_PROXY: "1",
  FRONTEND_URL: "https://store.example.com",
  BASE_URL: "https://api.example.com",
  VERCEL: "1",
  BLOB_STORE_ID: "store_test",
  VERCEL_OIDC_TOKEN: "oidc-test-token",
};

test("production config requires secure HTTPS origins and supports same-site cookies by default", () => {
  assert.deepEqual(validateDeploymentConfig(productionConfig), {
    port: 4000,
    cookieSameSite: "lax",
  });
});

test("production config rejects missing or non-HTTPS public origins", () => {
  assert.throws(
    () => validateDeploymentConfig({ ...productionConfig, BASE_URL: "" }),
    /BASE_URL is required in production/
  );
  assert.throws(
    () => validateDeploymentConfig({ ...productionConfig, FRONTEND_URL: "http://store.example.com" }),
    /FRONTEND_URL must be an HTTPS origin/
  );
});

test("cross-site cookies require SameSite=None and Secure", () => {
  assert.deepEqual(
    validateDeploymentConfig({ ...productionConfig, COOKIE_SAME_SITE: "none" }),
    { port: 4000, cookieSameSite: "none" }
  );
  assert.throws(
    () => validateDeploymentConfig({
      ...productionConfig,
      COOKIE_SECURE: "false",
      COOKIE_SAME_SITE: "none",
      NODE_ENV: "development",
    }),
    /COOKIE_SECURE must be true when COOKIE_SAME_SITE is none/
  );
});

test("Vercel production config requires trusted proxy and connected Blob storage", () => {
  assert.throws(
    () => validateDeploymentConfig({ ...productionConfig, TRUST_PROXY: "" }),
    /TRUST_PROXY must be 1/
  );
  assert.throws(
    () => validateDeploymentConfig({
      ...productionConfig,
      BLOB_STORE_ID: "",
      VERCEL_OIDC_TOKEN: "",
    }),
    /Connect a Vercel Blob store/
  );
});

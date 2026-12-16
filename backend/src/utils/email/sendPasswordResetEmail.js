const nodemailer = require("nodemailer");

function getMailConfiguration() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const frontendUrl = process.env.FRONTEND_URL;

  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !from ||
    !frontendUrl
  ) {
    return null;
  }

  let resetUrl;
  try {
    resetUrl = new URL("/reset-password", frontendUrl);
  } catch {
    return null;
  }

  return {
    host,
    port,
    from,
    resetUrl,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  };
}

function isConfigured() {
  const config = getMailConfiguration();
  return Boolean(config) &&
    (Boolean(config.user) === Boolean(config.pass));
}

async function sendPasswordResetEmail(email, token) {
  const config = getMailConfiguration();
  if (!config) {
    const error = new Error("Password reset email is not configured");
    error.status = 503;
    error.expose = true;
    throw error;
  }

  if (Boolean(config.user) !== Boolean(config.pass)) {
    const error = new Error("SMTP_USER and SMTP_PASS must be configured together");
    error.status = 503;
    error.expose = true;
    throw error;
  }

  config.resetUrl.searchParams.set("token", token);
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    ...(config.user ? { auth: { user: config.user, pass: config.pass } } : {})
  });

  await transporter.sendMail({
    from: config.from,
    to: email,
    subject: "Reset your RAWAJ password",
    text: `Use this link within 30 minutes to reset your password: ${config.resetUrl.toString()}`,
    html: `<p>Use this link within 30 minutes to reset your RAWAJ password:</p><p><a href="${config.resetUrl.toString()}">Reset password</a></p>`
  });
}

module.exports = { sendPasswordResetEmail, isConfigured };

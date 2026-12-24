const fs = require("fs/promises");
const path = require("path");
const { del } = require("@vercel/blob");

const uploadsRoot = path.join(__dirname, "../../../uploads");

async function deleteUploadedImage(imagePath) {
  if (!imagePath) return;

  if (
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL === "1"
  ) {
    if (
      !(process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN) &&
      !process.env.BLOB_READ_WRITE_TOKEN
    ) {
      throw new Error("Connect a Vercel Blob store before deleting images");
    }

    await del(imagePath);
    return;
  }

  const relativePath = imagePath.replace(/^uploads\//, "");
  const destination = path.resolve(uploadsRoot, relativePath);

  // Prevent path traversal outside the uploads directory
  if (!destination.startsWith(uploadsRoot + path.sep)) {
    throw new Error("Invalid image path");
  }

  try {
    await fs.unlink(destination);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

module.exports = deleteUploadedImage;
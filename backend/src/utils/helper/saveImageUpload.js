const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const { put } = require("@vercel/blob");
const sharp = require("sharp");

const uploadsRoot = path.join(__dirname, "../../../uploads");

async function saveImageUpload(file, folder) {
  // Compress, resize and convert to WebP
  const optimizedImage = await sharp(file.data, {
    limitInputPixels: 40_000_000,
  })
    .rotate()
    .resize({
      width: 1920,
      height: 1920,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: 80,
      effort: 4,
    })
    .toBuffer();

  const filename = `${crypto.randomUUID()}.webp`;
  const storagePath = `${folder}/${filename}`;

  if (process.env.NODE_ENV === "production" || process.env.VERCEL === "1") {
    if (
      !(process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN) &&
      !process.env.BLOB_READ_WRITE_TOKEN
    ) {
      throw new Error("Connect a Vercel Blob store before uploading images");
    }

    const blob = await put(storagePath, optimizedImage, {
      access: "private",
      addRandomSuffix: false,
      contentType: "image/webp",
      cacheControlMaxAge: 31536000,
    });
    return blob.url;
  }

  const destination = path.join(uploadsRoot, ...storagePath.split("/"));
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, file.data, { flag: "wx" });
  return `uploads/${storagePath}`;
}

module.exports = saveImageUpload;

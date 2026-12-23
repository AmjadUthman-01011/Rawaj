function formatProduct(product) {
    const baseUrl = (
        process.env.BASE_URL ||
        `http://localhost:${process.env.PORT || 4000}`
    ).replace(/\/+$/, "");

    const formatImageUrl = image => {
        if (!image) return image;

        if (/^https?:\/\//i.test(image)) {
            const url = new URL(image);

            // Handle private Vercel Blob images
            if (
                url.hostname.endsWith(".private.blob.vercel-storage.com") &&
                url.pathname.startsWith("/products/")
            ) {
                const pathname = url.pathname.replace(
                    /^\/products\//,
                    ""
                );

                return `${baseUrl}/api/uploads/${pathname}`;
            }

            // Keep other external URLs unchanged
            return image;
        }

        // Handle existing local images
        return `${baseUrl}/${image.replace(/^\/+/, "")}`;
    };

    return {
        ...product,
        ...(product.price !== undefined
            ? {
                stock: Number.isInteger(product.stock)
                    ? product.stock
                    : 0
            }
            : {}),
        ...(product.image
            ? { image: formatImageUrl(product.image) }
            : {}),
        images: (product.images || []).map(formatImageUrl)
    };
}
module.exports = formatProduct;
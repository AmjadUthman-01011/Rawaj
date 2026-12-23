function formatProduct(product) {
    const baseUrl = (
        process.env.BASE_URL ||
        `http://localhost:${process.env.PORT || 4000}`
    ).replace(/\/+$/, "");

    const formatImageUrl = image => {
        if (!image) return image;

        if (/^https?:\/\//i.test(image)) {
            const url = new URL(image);

            // Convert private Blob URL to backend URL
            if (
                url.hostname.endsWith(
                    ".private.blob.vercel-storage.com"
                ) &&
                url.pathname.startsWith("/uploads/products/")
            ) {
                return `${baseUrl}${url.pathname}`;
            }

            // Keep public and external URLs unchanged
            return image;
        }

        // Local development images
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

function formatCategory(category) {
    const baseUrl = (
        process.env.BASE_URL ||
        `http://localhost:${process.env.PORT || 4000}`
    ).replace(/\/+$/, "");

    const formatImageUrl = image => {
        if (!image) return image;

        if (/^https?:\/\//i.test(image)) {
            const url = new URL(image);

            // Convert private Blob URL to backend URL
            if (
                url.hostname.endsWith(
                    ".private.blob.vercel-storage.com"
                ) &&
                url.pathname.startsWith("/uploads/categories/")
            ) {
                return `${baseUrl}${url.pathname}`;
            }

            // Keep public and external URLs unchanged
            return image;
        }

        // Local development images
        return `${baseUrl}/${image.replace(/^\/+/, "")}`;
    };

    return {
        ...category,
        ...(category.image
            ? { image: formatImageUrl(category.image) }
            : {}),
        images: (category.images || []).map(formatImageUrl)
    };
}

module.exports = {formatProduct, formatCategory};
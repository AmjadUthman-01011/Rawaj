function formatProduct(product) {
    const baseUrl = (
        process.env.BASE_URL ||
        `http://localhost:${process.env.PORT || 4000}`
    ).replace(/\/+$/, "");
    const formatImageUrl = image => {
        if (/^https?:\/\//i.test(image)) {
            return image;
        }

        return `${baseUrl}/${image.replace(/^\/+/, "")}`;
    };

    return {
        ...product,
        ...(product.price !== undefined
            ? { stock: Number.isInteger(product.stock) ? product.stock : 0 }
            : {}),
        ...(product.image ? { image: formatImageUrl(product.image) } : {}),
        images: (product.images || []).map(formatImageUrl)
    };
}

module.exports = formatProduct;
function formatProduct(product) {
    const baseUrl = process.env.BASE_URL;

    return {
        ...product,
        ...(product.price !== undefined
            ? { stock: Number.isInteger(product.stock) ? product.stock : 0 }
            : {}),
        images: (product.images || []).map(
            image => `${baseUrl}${image}`
        )
    };
}

module.exports = formatProduct;
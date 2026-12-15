function formatProduct(product) {
    const baseUrl = process.env.BASE_URL;

    return {
        ...product,
        images: (product.images || []).map(
            image => `${baseUrl}${image}`
        )
    };
}

module.exports = formatProduct;
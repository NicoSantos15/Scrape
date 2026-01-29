/**
 * Shared utilities for the Scrape monorepo
 * Used by all apps: web-client, api-server, scraper-service
 */

// Product validation
function isValidProduct(product) {
    return (
        product.name &&
        product.price &&
        product.link &&
        product.image &&
        product.source
    );
}

// Format price
function formatPrice(price) {
    if (typeof price === 'string') {
        return price.startsWith('$') ? price : `$${price}`;
    }
    return `$${parseFloat(price).toFixed(2)}`;
}

// Filter products by price
function filterByPrice(products, maxPrice) {
    return products.filter((p) => {
        const priceNum = parseFloat(p.price.replace('$', ''));
        return priceNum <= maxPrice;
    });
}

// Group products by source
function groupBySource(products) {
    return products.reduce((acc, product) => {
        if (!acc[product.source]) {
            acc[product.source] = [];
        }
        acc[product.source].push(product);
        return acc;
    }, {});
}

module.exports = {
    isValidProduct,
    formatPrice,
    filterByPrice,
    groupBySource,
};

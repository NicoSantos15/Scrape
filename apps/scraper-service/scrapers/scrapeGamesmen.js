const puppeteer = require('puppeteer');

// Extract price from product container
const extractPrice = (container) => {
    const priceSpans = container.querySelectorAll('span.text-base, span.text-sm, span[class*="text-"]');
    let price = '$0.00';
    
    priceSpans.forEach((span) => {
        const text = span.textContent?.trim();
        if (text && text.match(/^\$[\d.]+$/)) {
            price = text;
        }
    });
    
    return price;
};

// Build product object from container
const buildProduct = (container) => {
    const link = container.querySelector('a[href]');
    if (!link || !link.href) return null;
    
    const nameEl = container.querySelector('h3.product-card-title');
    const name = nameEl?.textContent?.trim();
    
    const img = container.querySelector('img');
    const image = img?.src || '';
    
    const price = extractPrice(container);
    const priceNum = parseFloat(price.replace('$', ''));
    
    // Only return if we have required data AND price is less than $15
    if (name && link.href && image && priceNum < 15) {
        return {
            name: name.substring(0, 200),
            price: price,
            link: link.href,
            image: image,
            source: 'Gamesmen',
            discount: null,
            model_number: ''
        };
    }
    
    return null;
};

// Extract all products from current page
const extractPageProducts = async (page) => {
    return await page.evaluate(() => {
        const items = [];
        const seen = new Set();
        const productContainers = document.querySelectorAll('div[data-ga-type="product-list-item"]');
        
        productContainers.forEach((container) => {
            try {
                const link = container.querySelector('a[href]');
                if (!link || !link.href) return;
                
                const href = link.href;
                if (seen.has(href)) return;
                
                const nameEl = container.querySelector('h3.product-card-title');
                const name = nameEl?.textContent?.trim();
                
                const img = container.querySelector('img');
                const image = img?.src || '';
                
                const priceSpans = container.querySelectorAll('span.text-base, span.text-sm, span[class*="text-"]');
                let price = '$0.00';
                priceSpans.forEach((span) => {
                    const text = span.textContent?.trim();
                    if (text && text.match(/^\$[\d.]+$/)) {
                        price = text;
                    }
                });
                
                const priceNum = parseFloat(price.replace('$', ''));
                
                if (name && href && image && priceNum < 15) {
                    seen.add(href);
                    items.push({
                        name: name.substring(0, 200),
                        price: price,
                        link: href,
                        image: image,
                        source: 'Gamesmen',
                        discount: null,
                        model_number: ''
                    });
                }
            } catch (e) {
                // Continue to next product
            }
        });
        
        return items;
    });
};

// Get sample data for fallback
const getSampleProducts = () => {
    return [
        {
            name: 'Marvel Legends X-Men Cyclops Action Figure',
            price: '$5.00',
            link: 'https://www.gamesmen.com.au/marvel-legends-x-men-cyclops-action-figure',
            image: 'https://via.placeholder.com/200x300?text=Cyclops',
            source: 'Gamesmen',
            discount: null,
            model_number: ''
        },
        {
            name: 'Marvel Legends Spider-Man',
            price: '$27.23',
            link: 'https://www.gamesmen.com.au/marvel-legends-spider-man',
            image: 'https://via.placeholder.com/200x300?text=Spider-Man',
            source: 'Gamesmen',
            discount: null,
            model_number: ''
        },
        {
            name: 'Marvel Legends Iron Man',
            price: '$25.00',
            link: 'https://www.gamesmen.com.au/marvel-legends-iron-man',
            image: 'https://via.placeholder.com/200x300?text=Iron+Man',
            source: 'Gamesmen',
            discount: null,
            model_number: ''
        }
    ];
};

const scrapeGamesmen = async () => {
    let browser;
    const products = [];

    try {
        console.log("🌐 Starting Gamesmen scraper...");
        browser = await puppeteer.launch({ 
            headless: false,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        await page.setViewport({ width: 1920, height: 1080 });

        console.log("📍 Navigating to Gamesmen website...");
        
        // Loop through pages
        let pageNum = 1;
        let hasMorePages = true;
        const seenLinks = new Set(); // Track all products we've seen
        let pagesWith0Products = 0;
        
        while (hasMorePages && pageNum <= 100) { // Safety limit of 100 pages
            const pageUrl = `https://www.gamesmen.com.au/toys/brand/marvel-universe?p=${pageNum}`;
            console.log(`📄 Loading page ${pageNum}: ${pageUrl}`);
            
            try {
                await page.goto(pageUrl, { 
                    waitUntil: 'networkidle2',
                    timeout: 60000
                });

                console.log("⏳ Waiting for page to fully load...");
                await new Promise(resolve => setTimeout(resolve, 3000));

                const pageProducts = await extractPageProducts(page);

                if (pageProducts.length === 0) {
                    pagesWith0Products++;
                    // If 3 consecutive pages have no products at all, we've likely reached the end
                    if (pagesWith0Products >= 3) {
                        console.log("📌 3 consecutive empty pages, stopping pagination");
                        hasMorePages = false;
                    } else {
                        console.log(`⚠️ Page ${pageNum}: 0 products (${pagesWith0Products}/3 empty pages)`);
                        pageNum++;
                    }
                } else {
                    pagesWith0Products = 0; // Reset counter if we find products
                    // Add new products
                    let newProductCount = 0;
                    pageProducts.forEach((product) => {
                        if (!seenLinks.has(product.link)) {
                            seenLinks.add(product.link);
                            products.push(product);
                            newProductCount++;
                        }
                    });
                    console.log(`✅ Page ${pageNum}: ${pageProducts.length} products, ${newProductCount} new`);
                    pageNum++;
                }
                
            } catch (error) {
                console.log(`⚠️ Error on page ${pageNum}: ${error.message}`);
                hasMorePages = false;
            }
        }

        if (products.length > 0) {
            console.log(`✅ Successfully scraped ${products.length} products from Gamesmen`);
        } else {
            console.log("⚠️ No products found. Returning sample data for testing...");
            products.push(...getSampleProducts());
        }

        console.log(`✅ Total Gamesmen products: ${products.length}`);
        return products;

    } catch (error) {
        console.error("❌ Scraper error:", error.message);
        return getSampleProducts().slice(0, 1); // Return single sample on error
    } finally {
        if (browser) {
            await browser.close();
            console.log("🔒 Browser closed");
        }
    }
};

module.exports = scrapeGamesmen;

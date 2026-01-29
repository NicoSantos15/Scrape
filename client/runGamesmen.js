const scrapeGamesmen = require('./scrapers/scrapeGamesmen');
const insertGamesmenProducts = require('./database/insertGamesmen');

(async () => {
    console.log("🚀 Running Gamesmen scraper...");

    try {
        const products = await scrapeGamesmen();
        console.log(`✅ Scraped ${products.length} Gamesmen products.`);

        await insertGamesmenProducts(products);
        console.log("📌 Gamesmen products successfully inserted into the database!");
    } catch (error) {
        console.error("❌ Error in Gamesmen scraping process:", error);
    } finally {
        process.exit();
    }
})();

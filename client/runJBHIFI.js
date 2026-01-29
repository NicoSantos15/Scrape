const scrapeJBHiFi = require('./scrapers/scrapeJBHIFI'); // Ensure the path is correct
const insertIntoDatabase = require('./database/insertProducts');

(async () => {
    console.log("🚀 Running JB Hi-Fi scraper...");

    try {
        const products = await scrapeJBHiFi();  // Calling the function here
        console.log(`✅ Scraped ${products.length} JB Hi-Fi products.`);

        await insertIntoDatabase(products);
        console.log("📌 JB Hi-Fi products successfully inserted into the database!");
    } catch (error) {
        console.error("❌ Error in JB Hi-Fi scraping process:", error);
    } finally {
        process.exit();
    }
})();

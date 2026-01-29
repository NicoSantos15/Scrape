require('dotenv').config();

const scrapeGamesmen = require('../scrapers/scrapeGamesmen');
const scrapeJBHiFi = require('../scrapers/scrapeJBHIFI');

// Simple scraper runner
// In production, this would be triggered by a scheduled task (cron job)

async function runScrapers() {
    console.log('🕷️ Starting scraper service...');
    
    try {
        console.log('\n--- Scraping Gamesmen ---');
        const gamesmenProducts = await scrapeGamesmen();
        console.log(`✅ Scraped ${gamesmenProducts.length} Gamesmen products`);
        
        console.log('\n--- Scraping JB Hi-Fi ---');
        const jbhifiProducts = await scrapeJBHiFi();
        console.log(`✅ Scraped ${jbhifiProducts.length} JB Hi-Fi products`);
        
        console.log('\n✅ All scrapers completed!');
        console.log(`Total products: ${gamesmenProducts.length + jbhifiProducts.length}`);
        
    } catch (error) {
        console.error('❌ Scraper error:', error);
        process.exit(1);
    }
}

runScrapers();

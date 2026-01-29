const { Client } = require('pg');

const insertGamesmenProducts = async (products) => {
    const client = new Client({
        user: 'postgres',
        host: 'localhost',
        database: 'jb_hifi_scraper',
        password: 'admin',
        port: 5432,
    });

    try {
        await client.connect();
        console.log("✅ Connected to database");

        if (products.length === 0) {
            console.log("⚠️ No products to insert.");
            return;
        }

        // Get all the links from the new products
        const newLinks = products.map(p => p.link);
        console.log(`📍 Scraped ${newLinks.length} product links`);

        // Delete products that are NOT in the new list (for Gamesmen source)
        const deleteResult = await client.query(
            `DELETE FROM products 
             WHERE source = 'Gamesmen' 
             AND link NOT IN (${newLinks.map((_, i) => `$${i + 1}`).join(',')});`,
            newLinks
        );
        console.log(`🗑️ Deleted ${deleteResult.rowCount} products that are no longer in the collection`);

        // Insert or update products
        let insertedCount = 0;
        for (const product of products) {
            try {
                const result = await client.query(
                    `INSERT INTO products (name, price, link, image, source, model_number, discount)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)
                     ON CONFLICT (link) 
                     DO UPDATE SET 
                        name = EXCLUDED.name,
                        price = EXCLUDED.price,
                        image = EXCLUDED.image,
                        source = EXCLUDED.source,
                        model_number = EXCLUDED.model_number,
                        discount = EXCLUDED.discount;`,
                    [
                        product.name,
                        product.price,
                        product.link,
                        product.image,
                        product.source,
                        product.model_number || '',
                        product.discount
                    ]
                );
                insertedCount++;
            } catch (error) {
                console.error(`⚠️ Error inserting product "${product.name}":`, error.message);
            }
        }

        console.log(`✅ Successfully processed ${insertedCount}/${products.length} Gamesmen products!`);

    } catch (error) {
        console.error("❌ Database error:", error.message);
        throw error;
    } finally {
        await client.end();
        console.log("🔒 Database connection closed");
    }
};

module.exports = insertGamesmenProducts;

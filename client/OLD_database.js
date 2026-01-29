const { Client } = require('pg');

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'jb_hifi_scraper',
    password: 'admin',
    port: 5432,
});

client.connect();

const insertIntoDatabase = async (products) => {
    if (products.length === 0) {
        console.log("❌ No products to insert.");
        return;
    }

    try {
        await client.query(`
            DELETE FROM products 
            WHERE source = 'Gamesmen' 
            AND (discount IS NULL OR discount = '' OR discount::text !~ '^[7-9][0-9]%|100%$');
        `);
        console.log("🗑️ Removed old Gamesmen products without a 75%+ discount.");

        for (const product of products) {
            await client.query(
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
                [product.name, product.price, product.link, product.image, product.source, product.model_number, product.discount]
            );
        }

        console.log(`✅ ${products.length} products inserted or updated!`);

    } catch (error) {
        console.error("❌ Error inserting into database:", error);
    }
};

module.exports = insertIntoDatabase;

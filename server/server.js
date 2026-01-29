require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Client } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://192.168.1.105:3001'],
    credentials: true
}));
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// PostgreSQL Connection Configuration
const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'jb_hifi_scraper',
    password: process.env.DB_PASSWORD || 'admin',
    port: process.env.DB_PORT || 5432,
});

client.connect()
    .then(() => console.log("✅ Connected to PostgreSQL"))
    .catch(err => {
        console.error("❌ Database connection error:", err);
        process.exit(1);
    });

// Routes
app.get('/health', (req, res) => {
    console.log('Health check requested');
    res.json({ status: 'Server is running', timestamp: new Date() });
});

app.get('/products', async (req, res) => {
    try {
        console.log('Fetching all products...');
        const result = await client.query('SELECT * FROM products ORDER BY id DESC LIMIT 100');
        console.log(`Returning ${result.rows.length} products`);
        res.json(result.rows);
    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/products/gamesmen', async (req, res) => {
    try {
        console.log('Fetching Gamesmen products...');
        const result = await client.query('SELECT * FROM products WHERE source = $1 ORDER BY id DESC', ['Gamesmen']);
        console.log(`Returning ${result.rows.length} Gamesmen products`);
        res.json(result.rows);
    } catch (error) {
        console.error("Error fetching Gamesmen products:", error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/products/jbhifi', async (req, res) => {
    try {
        console.log('Fetching JB Hi-Fi products...');
        const result = await client.query('SELECT * FROM products WHERE source = $1 ORDER BY id DESC', ['JB Hi-Fi']);
        console.log(`Returning ${result.rows.length} JB Hi-Fi products`);
        res.json(result.rows);
    } catch (error) {
        console.error("Error fetching JB Hi-Fi products:", error);
        res.status(500).json({ error: error.message });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Start Server
const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Available endpoints:`);
    console.log(`   GET /health - Server health check`);
    console.log(`   GET /products - All products`);
    console.log(`   GET /products/jbhifi - JB Hi-Fi products`);
    console.log(`   GET /products/gamesmen - Gamesmen products`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down gracefully...');
    client.end();
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Client } = require('pg');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Scraper state
let scraperState = {
    enabled: true,
    scheduleTime: "02:00",
    lastScrapedAt: null,
    nextScrapeAt: null,
    isRunning: false
};

// Helper to run scraper
const runScraper = async () => {
    if (scraperState.isRunning) {
        console.log("⏳ Scraper already running, skipping...");
        return { success: false, message: "Scraper already running" };
    }

    scraperState.isRunning = true;
    console.log("🕷️ Starting scraper from API...");

    return new Promise((resolve) => {
        // Use cmd on Windows, sh on Unix
        const isWindows = process.platform === 'win32';
        const scriptPath = path.join(__dirname, '..', '..', 'apps', 'scraper-service', 'src', 'index.js');
        
        const scraper = spawn(isWindows ? 'node' : 'node', [scriptPath], {
            stdio: 'pipe',
            shell: isWindows
        });

        let output = '';
        scraper.stdout.on('data', (data) => {
            output += data.toString();
        });

        scraper.stderr.on('data', (data) => {
            output += data.toString();
        });

        scraper.on('close', (code) => {
            scraperState.isRunning = false;
            scraperState.lastScrapedAt = new Date().toISOString();
            console.log(`✅ Scraper completed with code ${code}`);
            
            // Try to extract product count from output
            const countMatch = output.match(/Total.*?(\d+)/);
            const count = countMatch ? countMatch[1] : "unknown";
            
            resolve({ success: true, count, output });
        });

        scraper.on('error', (error) => {
            scraperState.isRunning = false;
            console.error("❌ Scraper error:", error);
            resolve({ success: false, message: error.message });
        });

        setTimeout(() => {
            if (scraperState.isRunning) {
                scraper.kill();
                scraperState.isRunning = false;
                resolve({ success: false, message: "Scraper timeout (15 minutes)" });
            }
        }, 15 * 60 * 1000); // 15 minute timeout
    });
};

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

// Scraper endpoints
app.get('/scraper/status', (req, res) => {
    res.json({
        enabled: scraperState.enabled,
        scheduleTime: scraperState.scheduleTime,
        lastScrapedAt: scraperState.lastScrapedAt,
        nextScrapeAt: scraperState.nextScrapeAt,
        isRunning: scraperState.isRunning
    });
});

app.post('/scraper/toggle', (req, res) => {
    try {
        if (req.body.enabled === undefined) {
            return res.status(400).json({ error: "enabled field is required" });
        }

        scraperState.enabled = req.body.enabled;
        console.log(`🔄 Scraping ${scraperState.enabled ? 'enabled' : 'disabled'}`);
        res.json({ success: true, enabled: scraperState.enabled });
    } catch (error) {
        console.error("Error toggling scraper:", error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/scraper/schedule', (req, res) => {
    try {
        if (!req.body.time) {
            return res.status(400).json({ error: "Time is required" });
        }

        scraperState.scheduleTime = req.body.time;
        
        // Calculate next run time
        const [hours, minutes] = scraperState.scheduleTime.split(':');
        const nextRun = new Date();
        nextRun.setHours(parseInt(hours), parseInt(minutes), 0);
        
        if (nextRun < new Date()) {
            nextRun.setDate(nextRun.getDate() + 1);
        }
        
        scraperState.nextScrapeAt = nextRun.toISOString();
        console.log(`⏰ Schedule set to ${scraperState.scheduleTime}, next run: ${nextRun.toLocaleString()}`);
        
        res.json({ 
            success: true,
            scheduleTime: scraperState.scheduleTime,
            nextScrapeAt: scraperState.nextScrapeAt
        });
    } catch (error) {
        console.error("Error setting schedule:", error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/scraper/run', async (req, res) => {
    if (scraperState.isRunning) {
        return res.status(409).json({ 
            success: false, 
            error: "Scraper already running" 
        });
    }

    // Run scraper in background
    runScraper().then(result => {
        console.log("Scraper result:", result);
    });

    res.json({ 
        success: true, 
        message: "Scraper started",
        count: "processing..."
    });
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

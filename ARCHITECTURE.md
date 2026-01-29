# Application Architecture - Monorepo

## System Overview (Updated)

```
┌─────────────────────────────────────────────────────────────────┐
│                  MONOREPO STRUCTURE (npm workspaces)            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                          APPS LAYER                              │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           web-client/ (React SPA)                        │   │
│  │           Port 3000                                      │   │
│  │                                                            │   │
│  │  ├── src/                                                 │   │
│  │  │   ├── components/  (ProductCard, etc)                │   │
│  │  │   ├── pages/                                         │   │
│  │  │   ├── services/    (API client)                      │   │
│  │  │   └── App.js                                         │   │
│  │  └── package.json                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           api-server/ (Express API)                      │   │
│  │           Port 5000                                      │   │
│  │                                                            │   │
│  │  ├── src/                                                 │   │
│  │  │   ├── routes/     (API endpoints)                    │   │
│  │  │   ├── middleware/                                    │   │
│  │  │   └── server.js                                      │   │
│  │  └── package.json                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │        scraper-service/ (Scheduled Service)             │   │
│  │        Independent process/schedule                      │   │
│  │                                                            │   │
│  │  ├── src/                                                 │   │
│  │  │   ├── index.js    (Main scraper runner)              │   │
│  │  │   └── scrapers/   (Puppeteer scripts)                │   │
│  │  └── package.json                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
┌───────────────▼──┐  ┌────────▼──────────┐  │
│   Shared Utils   │  │   PostgreSQL      │  │
│  (@scrape/       │  │   Database        │  │
│   shared-utils)  │  │                   │  │
│                  │  │ • products        │  │
│  • formatPrice   │  │ • prices          │  │
│  • filterByPrice │  │ • images          │  │
│  • groupBySource │  │ • links           │  │
└──────────────────┘  └───────────────────┘  │
                                              │
                          ┌───────────────────┘
                          │
              ┌───────────▼────────────┐
              │ External Websites      │
              │                        │
              │ • Gamesmen.com.au      │
              │ • JBHiFi.com.au        │
              └────────────────────────┘
```

## Monorepo Benefits

✅ **Single Repository** - One git repo, easier version control
✅ **Shared Code** - @scrape/shared-utils used by all apps
✅ **Independent Deployment** - Each app can deploy separately
✅ **Workspace Scripts** - npm run scripts across all workspaces
✅ **Isolated Modules** - Each app has its own node_modules
✅ **Clear Separation** - Web, API, and Scraper are distinct concerns

## Data Flow

### 1. **Initial Load**
```
User Opens App
    ↓
React App (componentDidMount)
    ↓
Fetch /products/jbhifi & /products/gamesmen
    ↓
Express Server responds with cached data
    ↓
Products displayed in UI
```

### 2. **Scraping Process (Backend)**
```
Express Server
    ↓
Call scrapeGamesmen() or scrapeJBHiFi()
    ↓
Puppeteer launches browser
    ↓
Navigate to website
    ↓
Extract product data (name, price, image, link)
    ↓
Store in PostgreSQL
    ↓
Return to API response
```

## File Structure

```
Scrape/                             (Monorepo Root)
├── apps/                           (Application workspace)
│   ├── web-client/                (React Frontend)
│   │   ├── src/
│   │   │   ├── components/        (ProductCard, etc)
│   │   │   ├── App.js
│   │   │   └── index.js
│   │   ├── public/
│   │   ├── package.json
│   │   └── node_modules/
│   │
│   ├── api-server/                (Express Backend)
│   │   ├── src/
│   │   │   └── server.js
│   │   ├── package.json
│   │   ├── .env
│   │   └── node_modules/
│   │
│   └── scraper-service/           (Scheduled Scraper)
│       ├── src/
│       │   ├── index.js
│       │   └── scrapers/
│       │       ├── scrapeGamesmen.js
│       │       └── scrapeJBHIFI.js
│       ├── package.json
│       └── node_modules/
│
├── packages/
│   └── shared-utils/              (Shared utilities)
│       ├── index.js
│       └── package.json
│
├── .gitignore
├── README.md
├── ARCHITECTURE.md
└── package.json                   (Workspace root with npm workspaces)
```

## Component Responsibilities

### Frontend Components
- **App.js**: Orchestrates data fetching and component rendering
- **ProductCard.js**: Renders individual product with image, price, link
- **GamesmenProducts.js**: Container for Gamesmen products list
- **JBHiFiProducts.js**: Container for JB Hi-Fi products list

### Backend Scrapers
- **scrapeGamesmen.js**: Puppeteer-based scraper for Gamesmen Marvel products (<$15)
- **scrapeJBHIFI.js**: Puppeteer-based scraper for JB Hi-Fi clearance items

## Technologies Used

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 | UI framework |
| Frontend | CSS | Styling |
| Backend | Express.js 4 | REST API server |
| Database | PostgreSQL | Data persistence |
| Scraping | Puppeteer | Browser automation |
| Build | Webpack/Babel | Bundling/transpiling |
| Runtime | Node.js | JavaScript runtime |

## API Endpoints

```
GET /health
  ├─ Returns server status
  └─ Response: { status: "ok" }

GET /products
  ├─ Returns all products
  └─ Response: [{id, name, price, link, image, source, ...}]

GET /products/jbhifi
  ├─ Returns JB Hi-Fi products
  └─ Response: [{id, name, price, link, image, source, ...}]

GET /products/gamesmen
  ├─ Returns Gamesmen products
  └─ Response: [{id, name, price, link, image, source, ...}]
```

## Key Features

✅ **Modular Scraping**: Separate scrapers for each site
✅ **Image Optimization**: Lazy loading and resolution caching
✅ **Database Persistence**: PostgreSQL for data storage
✅ **RESTful API**: Clean endpoint design
✅ **Error Handling**: Fallback to sample data on failures
✅ **Browser Automation**: Puppeteer for realistic scraping

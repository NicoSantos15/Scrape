# Product Scraper

A full-stack web scraping application that collects product data from Gamesmen and JB Hi-Fi using Puppeteer, with a React frontend and Express backend.

## Features

- **Web Scraping**: Puppeteer-based scrapers for Gamesmen and JB Hi-Fi
- **React Frontend**: Clean UI to display scraped products
- **Express Backend**: RESTful API to serve product data
- **Database**: PostgreSQL integration for data persistence
- **Image Optimization**: Lazy loading and resolution optimization for JB Hi-Fi images

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components (ProductCard, etc)
│   │   └── App.js
│   ├── scrapers/          # Puppeteer scraper scripts
│   │   ├── scrapeGamesmen.js
│   │   └── scrapeJBHIFI.js
│   └── package.json
├── server/                # Express backend
│   ├── server.js
│   └── package.json
└── package.json           # Root configuration
```

## Getting Started

### Prerequisites
- Node.js (v14+)
- PostgreSQL (for database features)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/NicoSantos15/Scrape.git
cd Scrape
```

2. Install dependencies for both client and server:
```bash
npm install
```

### Running the Application

Start both server and client with one command:
```bash
npm run dev
```

Or run them separately:
```bash
npm run server   # Start Express server on port 5000
npm run client   # Start React app on port 3000
```

## API Endpoints

- `GET /health` - Server health check
- `GET /products` - Get all products
- `GET /products/jbhifi` - Get JB Hi-Fi products
- `GET /products/gamesmen` - Get Gamesmen products

## Configuration

Create a `.env` file in the root directory for environment variables:

```
DATABASE_URL=postgresql://user:password@localhost:5432/scraper_db
```

## Technologies

- **Frontend**: React 18, CSS
- **Backend**: Express.js 4
- **Scraping**: Puppeteer
- **Database**: PostgreSQL
- **Build Tools**: Webpack, Babel

## License

MIT

# World Bank Country Comparator

Compare GDP, literacy rates, health statistics, and more across countries using live World Bank data.

## What This Project Does

- **Downloads** real data from the World Bank Open Data API (free, no key required)
- **Stores** it in a MySQL database for fast querying
- **Exposes** a REST API (Node.js/Express) so the UI never talks to the DB directly
- **Displays** an interactive dashboard (React) with charts and comparison tables

---

## Architecture

```
World Bank API
      │
      ▼
 data-pipeline/        ← Python scripts: fetch + load
      │
      ▼
  MySQL Database        ← Stores countries, indicators, yearly values
      │
      ▼
  api-server/           ← Node.js/Express REST API
      │
      ▼
  dashboard-ui/         ← React + Recharts frontend
```

---

## Project Structure

```
world-bank-comparator/
├── README.md
├── database/
│   └── schema.sql              # MySQL table definitions
├── data-pipeline/
│   ├── requirements.txt
│   ├── downloader.py           # Fetches data from World Bank API
│   ├── loader.py               # Loads data into MySQL
│   └── scheduler.py            # Optional: auto-refresh on a schedule
├── api-server/
│   ├── package.json
│   ├── server.js               # Express app entry point
│   ├── db.js                   # MySQL connection pool
│   └── routes/
│       ├── countries.js        # GET /api/countries
│       ├── indicators.js       # GET /api/indicators
│       └── compare.js          # GET /api/compare
└── dashboard-ui/
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── components/
        │   ├── CountrySelector.jsx
        │   ├── IndicatorChart.jsx
        │   └── ComparisonTable.jsx
        └── services/
            └── api.js          # Axios calls to api-server
```

---

## Indicators Tracked

| Key | World Bank Code | Description |
|-----|----------------|-------------|
| `gdp` | `NY.GDP.MKTP.CD` | GDP (current USD) |
| `literacy` | `SE.ADT.LITR.ZS` | Adult literacy rate (%) |
| `life_exp` | `SP.DYN.LE00.IN` | Life expectancy at birth |
| `health_exp` | `SH.XPD.CHEX.GD.ZS` | Health expenditure (% of GDP) |
| `population` | `SP.POP.TOTL` | Total population |
| `gini` | `SI.POV.GINI` | GINI inequality index |

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Python | 3.10+ | Data pipeline |
| Node.js | 18+ | API server |
| MySQL | 8.0+ | Database |
| npm | 9+ | JS package manager |

---

## Setup — Step by Step

### 1. MySQL Database

```bash
# Log in to MySQL
mysql -u root -p

# Run the schema
source database/schema.sql
```

### 2. Data Pipeline (Python)

```bash
cd data-pipeline
pip install -r requirements.txt

# Full data load — runs once (~5-10 minutes)
python loader.py
```

Set your DB credentials in `data-pipeline/config.py` (created on first run).

### 3. API Server (Node.js)

```bash
cd api-server
npm install

# Copy and edit env file
cp .env.example .env
# Edit DB credentials in .env

npm start       # runs on http://localhost:3001
```

### 4. Dashboard UI (React)

```bash
cd dashboard-ui
npm install
npm run dev     # runs on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/countries` | List all countries with metadata |
| GET | `/api/indicators` | List all available indicators |
| GET | `/api/compare` | Compare countries on an indicator |

### Example: Compare GDP for USA, India, Germany (2010–2022)

```
GET /api/compare?countries=USA,IND,DEU&indicator=gdp&startYear=2010&endYear=2022
```

Response:
```json
[
  { "country_code": "DEU", "country_name": "Germany", "year": 2010, "value": 3309669845200 },
  { "country_code": "IND", "country_name": "India",   "year": 2010, "value": 1675615277756 },
  ...
]
```

---

## Refreshing Data

The World Bank updates its data periodically. To refresh:

```bash
cd data-pipeline
python loader.py     # re-runs upserts — safe to run any time
```

To automate, edit `scheduler.py` and run it as a background process or cron job.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Data source | [World Bank Open Data API v2](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392) |
| Database | MySQL 8 |
| API server | Node.js, Express, mysql2 |
| Frontend | React, Vite, Recharts, Axios |
| Data pipeline | Python, requests, mysql-connector-python |

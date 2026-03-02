"""
Database and API configuration.
Values are read from .env file or environment variables.
Copy .env.example → .env and fill in your MySQL root password.
"""
import os
from dotenv import load_dotenv

load_dotenv()

DB_CONFIG = {
    "host":     os.getenv("DB_HOST",     "localhost"),
    "port":     int(os.getenv("DB_PORT", "3306")),
    "database": os.getenv("DB_NAME",     "world_bank_db"),
    "user":     os.getenv("DB_USER",     "root"),
    "password": os.getenv("DB_PASSWORD", ""),
}

# World Bank API base URL (no key needed)
WB_BASE_URL = "https://api.worldbank.org/v2"

# Indicators to fetch: friendly_name → World Bank code
INDICATORS = {
    "gdp":        "NY.GDP.MKTP.CD",
    "literacy":   "SE.ADT.LITR.ZS",
    "life_exp":   "SP.DYN.LE00.IN",
    "health_exp": "SH.XPD.CHEX.GD.ZS",
    "population": "SP.POP.TOTL",
    "gini":       "SI.POV.GINI",
}

DEFAULT_START_YEAR = 2000
DEFAULT_END_YEAR   = 2023

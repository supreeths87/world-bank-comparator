"""
downloader.py — fetches data from the World Bank Open Data API.
No API key required.
"""
import time
import requests
from config import WB_BASE_URL, DEFAULT_START_YEAR, DEFAULT_END_YEAR


def _get(url: str, retries: int = 3) -> dict:
    """GET with simple retry on transient errors."""
    for attempt in range(1, retries + 1):
        try:
            resp = requests.get(url, timeout=30)
            resp.raise_for_status()
            return resp.json()
        except requests.RequestException as exc:
            print(f"  [attempt {attempt}/{retries}] Error: {exc}")
            if attempt < retries:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"Failed to fetch: {url}")


def fetch_countries() -> list[dict]:
    """
    Returns a list of country dicts from the World Bank.
    Filters to actual countries (iso2Code is 2 letters, region is not 'Aggregates').
    """
    url = f"{WB_BASE_URL}/country/all?format=json&per_page=500"
    data = _get(url)
    raw = data[1] if len(data) > 1 else []
    return [
        c for c in raw
        if len(c.get("iso2Code", "")) == 2
        and c.get("region", {}).get("value") != "Aggregates"
    ]


def fetch_indicator(
    indicator_code: str,
    start_year: int = DEFAULT_START_YEAR,
    end_year: int = DEFAULT_END_YEAR,
) -> list[dict]:
    """
    Fetches all-country data for one indicator across a year range.
    World Bank returns pages; this function handles pagination automatically.
    """
    all_records = []
    page = 1

    while True:
        url = (
            f"{WB_BASE_URL}/country/all/indicator/{indicator_code}"
            f"?format=json&per_page=1000&page={page}"
            f"&date={start_year}:{end_year}"
        )
        data = _get(url)

        if len(data) < 2 or not data[1]:
            break

        meta, records = data[0], data[1]
        all_records.extend(records)

        total_pages = meta.get("pages", 1)
        if page >= total_pages:
            break
        page += 1
        time.sleep(0.2)  # polite pacing

    return all_records

"""
loader.py — loads World Bank data into MySQL.
Run:  python loader.py
      python loader.py --indicator gdp   (refresh one indicator only)
"""
import argparse
import mysql.connector
from config import DB_CONFIG, INDICATORS
from downloader import fetch_countries, fetch_indicator


# ------------------------------------------------------------------ connection

def get_conn():
    return mysql.connector.connect(**DB_CONFIG)


# ------------------------------------------------------------------ loaders

def load_countries() -> set:
    """Load countries and return the set of inserted country codes."""
    print("Fetching countries from World Bank...")
    countries = fetch_countries()
    print(f"  Got {len(countries)} countries. Loading into DB...")

    conn = get_conn()
    cur = conn.cursor()
    sql = """
        INSERT INTO countries
            (country_code, country_name, region, income_level, capital_city, longitude, latitude)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE
            country_name = VALUES(country_name),
            region       = VALUES(region),
            income_level = VALUES(income_level),
            capital_city = VALUES(capital_city),
            longitude    = VALUES(longitude),
            latitude     = VALUES(latitude)
    """
    rows = []
    valid_codes = set()
    for c in countries:
        try:
            lon = float(c["longitude"]) if c.get("longitude") else None
            lat = float(c["latitude"])  if c.get("latitude")  else None
        except (ValueError, TypeError):
            lon = lat = None

        rows.append((
            c["id"],
            c["name"],
            c.get("region", {}).get("value"),
            c.get("incomeLevel", {}).get("value"),
            c.get("capitalCity") or None,
            lon,
            lat,
        ))
        valid_codes.add(c["id"])

    cur.executemany(sql, rows)
    conn.commit()
    print(f"  Upserted {cur.rowcount} country rows.")
    cur.close()
    conn.close()
    return valid_codes


def load_indicator(name: str, code: str, valid_codes: set):
    print(f"Fetching indicator: {name} ({code})...")
    records = fetch_indicator(code)
    print(f"  Got {len(records)} raw records. Filtering & loading...")

    rows = []
    skipped = 0
    for r in records:
        country_code = r.get("countryiso3code") or ""
        value = r.get("value")
        year_str = r.get("date", "")

        if not country_code or len(country_code) != 3:
            continue
        if not year_str.isdigit():
            continue
        if country_code not in valid_codes:
            skipped += 1
            continue

        rows.append((country_code, code, int(year_str), value))

    if skipped:
        print(f"  Skipped {skipped} rows for aggregate/unknown country codes.")

    if not rows:
        print("  No valid rows to insert.")
        return

    conn = get_conn()
    cur = conn.cursor()
    sql = """
        INSERT INTO country_data (country_code, indicator_code, year, value)
        VALUES (%s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE value = VALUES(value)
    """
    # Batch insert in chunks to avoid huge packets
    chunk_size = 500
    total_inserted = 0
    for i in range(0, len(rows), chunk_size):
        chunk = rows[i : i + chunk_size]
        cur.executemany(sql, chunk)
        conn.commit()
        total_inserted += len(chunk)

    print(f"  Upserted {total_inserted} data rows.")
    cur.close()
    conn.close()


# ------------------------------------------------------------------ main

def main():
    parser = argparse.ArgumentParser(description="Load World Bank data into MySQL")
    parser.add_argument(
        "--indicator", "-i",
        choices=list(INDICATORS.keys()),
        help="Load only this indicator (default: all)",
    )
    args = parser.parse_args()

    # Always (re)load countries first so FK constraints are satisfied
    valid_codes = load_countries()

    targets = (
        {args.indicator: INDICATORS[args.indicator]}
        if args.indicator
        else INDICATORS
    )

    for name, code in targets.items():
        try:
            load_indicator(name, code, valid_codes)
        except Exception as exc:
            print(f"  ERROR loading {name}: {exc}")

    print("\nAll done.")


if __name__ == "__main__":
    main()

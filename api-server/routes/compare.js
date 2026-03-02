const express = require("express");
const db = require("../db");
const router = express.Router();

// Friendly name → WB indicator code
const INDICATOR_MAP = {
  gdp:        "NY.GDP.MKTP.CD",
  literacy:   "SE.ADT.LITR.ZS",
  life_exp:   "SP.DYN.LE00.IN",
  health_exp: "SH.XPD.CHEX.GD.ZS",
  population: "SP.POP.TOTL",
  gini:       "SI.POV.GINI",
};

/**
 * GET /api/compare
 * Query params:
 *   countries  — comma-separated ISO3 codes e.g. USA,IND,DEU
 *   indicator  — friendly name (gdp, literacy, …) OR raw WB code
 *   startYear  — default 2000
 *   endYear    — default 2023
 *
 * Response: array of { country_code, country_name, year, value }
 */
router.get("/", async (req, res) => {
  try {
    const { countries, indicator, startYear = 2000, endYear = 2023 } = req.query;

    if (!countries || !indicator) {
      return res.status(400).json({ error: "countries and indicator are required" });
    }

    const codes = countries
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean);

    if (codes.length === 0) {
      return res.status(400).json({ error: "At least one country code is required" });
    }

    // Accept both friendly names and raw WB codes
    const indCode = INDICATOR_MAP[indicator] || indicator;

    const placeholders = codes.map(() => "?").join(",");
    const [rows] = await db.query(
      `SELECT cd.country_code, c.country_name, cd.year, cd.value
       FROM country_data cd
       JOIN countries c ON c.country_code = cd.country_code
       WHERE cd.country_code   IN (${placeholders})
         AND cd.indicator_code = ?
         AND cd.year BETWEEN ? AND ?
         AND cd.value IS NOT NULL
       ORDER BY cd.country_code, cd.year`,
      [...codes, indCode, parseInt(startYear), parseInt(endYear)]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

/**
 * GET /api/compare/latest
 * Returns the most recent value for each country for a given indicator.
 * Useful for choropleth maps or ranking tables.
 *
 * Query params: indicator, countries (optional filter)
 */
router.get("/latest", async (req, res) => {
  try {
    const { indicator, countries } = req.query;
    if (!indicator) return res.status(400).json({ error: "indicator is required" });

    const indCode = INDICATOR_MAP[indicator] || indicator;
    const params = [indCode];
    let countryFilter = "";

    if (countries) {
      const codes = countries.split(",").map((c) => c.trim().toUpperCase());
      countryFilter = `AND lcd.country_code IN (${codes.map(() => "?").join(",")})`;
      params.push(...codes);
    }

    const [rows] = await db.query(
      `SELECT country_code, country_name, region, income_level,
              indicator_code, indicator_name, unit, year, value
       FROM latest_country_data lcd
       WHERE indicator_code = ? ${countryFilter}
       ORDER BY value DESC`,
      params
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;

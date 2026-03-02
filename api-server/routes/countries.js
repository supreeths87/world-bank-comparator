const express = require("express");
const db = require("../db");
const router = express.Router();

// GET /api/countries
// Returns all countries with metadata, optionally filtered by region or income_level
router.get("/", async (req, res) => {
  try {
    const { region, income_level } = req.query;
    const conditions = [];
    const params = [];

    if (region) {
      conditions.push("region = ?");
      params.push(region);
    }
    if (income_level) {
      conditions.push("income_level = ?");
      params.push(income_level);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await db.query(
      `SELECT country_code, country_name, region, income_level, capital_city,
              longitude, latitude
       FROM countries ${where}
       ORDER BY country_name`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// GET /api/countries/regions — list distinct regions
router.get("/regions", async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT DISTINCT region FROM countries WHERE region IS NOT NULL ORDER BY region`
    );
    res.json(rows.map((r) => r.region));
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;

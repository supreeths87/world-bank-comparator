const express = require("express");
const db = require("../db");
const router = express.Router();

// GET /api/indicators — list all indicators
router.get("/", async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT indicator_code, indicator_name, unit FROM indicators ORDER BY indicator_name`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;

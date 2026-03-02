require("dotenv").config();
const express = require("express");
const cors = require("cors");

const countriesRouter  = require("./routes/countries");
const indicatorsRouter = require("./routes/indicators");
const compareRouter    = require("./routes/compare");

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/countries",  countriesRouter);
app.use("/api/indicators", indicatorsRouter);
app.use("/api/compare",    compareRouter);

// Health check
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});

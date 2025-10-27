// backend/src/routes/careers.js
const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (_req, res) => {
  try {
    const { rows } = await db.query(
      "select id, name, description, created_at from careers order by name"
    );
    res.json(rows);
  } catch (e) {
    console.error("Error listando careers:", e);
    res.status(500).json({ error: "Error listando carreras" });
  }
});

module.exports = router;

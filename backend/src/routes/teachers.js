// backend/src/routes/teachers.js
const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (_req, res) => {
  try {
    const { rows } = await db.query(
      "select id, first_name, last_name, email, phone from teachers order by last_name, first_name"
    );
    res.json(rows);
  } catch (e) {
    console.error("Error listando teachers:", e);
    res.status(500).json({ error: "Error listando docentes" });
  }
});

module.exports = router;

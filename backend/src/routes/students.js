// backend/src/routes/students.js
const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (_req, res) => {
  try {
    const { rows } = await db.query(
      "select id, dni, first_name, last_name, email, phone, birthdate, created_at from students order by last_name, first_name"
    );
    res.json(rows);
  } catch (e) {
    console.error("Error listando students:", e);
    res.status(500).json({ error: "Error listando alumnos" });
  }
});

module.exports = router;

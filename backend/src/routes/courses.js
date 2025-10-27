// backend/src/routes/courses.js
const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (req, res) => {
  const { career_id } = req.query;
  try {
    let rows;
    if (career_id) {
      ({ rows } = await db.query(
        "select id, career_id, name, created_at from courses where career_id=$1 order by name",
        [career_id]
      ));
    } else {
      ({ rows } = await db.query(
        "select id, career_id, name, created_at from courses order by name"
      ));
    }
    res.json(rows);
  } catch (e) {
    console.error("Error listando courses:", e);
    res.status(500).json({ error: "Error listando materias" });
  }
});

module.exports = router;

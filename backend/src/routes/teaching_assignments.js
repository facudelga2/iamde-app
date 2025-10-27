// backend/src/routes/teaching_assignments.js
const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (req, res) => {
  const { course_id } = req.query;
  try {
    const { rows } = await db.query(
      `select ta.id, ta.teacher_id, ta.course_id,
              t.first_name, t.last_name, c.name as course_name
       from teaching_assignments ta
       join teachers t on t.id = ta.teacher_id
       join courses  c on c.id = ta.course_id
       ${course_id ? "where ta.course_id = $1" : ""}
       order by t.last_name, t.first_name`,
      course_id ? [course_id] : []
    );
    res.json(rows);
  } catch (e) {
    console.error("Error listando teaching_assignments:", e);
    res.status(500).json({ error: "Error listando asignaciones" });
  }
});

module.exports = router;

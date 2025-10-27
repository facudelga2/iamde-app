// backend/src/routes/enrollments.js
const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (req, res) => {
  // opcional: ?course_id=#
  const { course_id } = req.query;
  try {
    let rows;
    if (course_id) {
      ({ rows } = await db.query(
        `select e.id, e.student_id, e.course_id, s.dni, s.first_name, s.last_name
         from enrollments e
         join students s on s.id = e.student_id
         where e.course_id = $1
         order by s.last_name, s.first_name`,
        [course_id]
      ));
    } else {
      ({ rows } = await db.query(
        `select id, student_id, course_id, created_at from enrollments`
      ));
    }
    res.json(rows);
  } catch (e) {
    console.error("Error listando enrollments:", e);
    res.status(500).json({ error: "Error listando inscripciones" });
  }
});

module.exports = router;

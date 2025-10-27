// backend/src/routes/grades.js
const express = require("express");
const router = express.Router();
const db = require("../db");
const jwt = require("jsonwebtoken");

function needAuth(req, res, next) {
  const h = req.headers.authorization || "";
  const t = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!t) return res.status(401).json({ error: "Token faltante" });
  try { jwt.verify(t, process.env.JWT_SECRET || "secret"); next(); }
  catch { return res.status(401).json({ error: "Token inválido" }); }
}

// Lista alumnos inscriptos a la materia del examen + sus notas
router.get("/", needAuth, async (req, res) => {
  const { exam_id } = req.query;
  if (!exam_id) return res.status(400).json({ error: "exam_id es obligatorio" });

  try {
    const { rows } = await db.query(
      `
      select
        s.id as student_id, s.dni, s.first_name, s.last_name,
        g.grade, g.condition, coalesce(g.locked,false) as locked
      from exams ex
      join enrollments en on en.course_id = ex.course_id
      join students s     on s.id = en.student_id
      left join grades g  on g.exam_id = ex.id and g.student_id = s.id
      where ex.id = $1
      order by s.last_name, s.first_name
      `,
      [exam_id]
    );
    res.json(rows);
  } catch (e) {
    console.error("Error listando grades:", e);
    res.status(500).json({ error: "Error listando notas" });
  }
});

// Guarda/bloquea una nota
router.post("/", needAuth, async (req, res) => {
  const { exam_id, student_id, grade, condition, lock } = req.body || {};
  if (!exam_id || !student_id) return res.status(400).json({ error: "exam_id y student_id son obligatorios" });

  try {
    const { rowCount } = await db.query(
      `
      insert into grades (exam_id, student_id, grade, condition, locked, created_at, updated_at)
      values ($1,$2,$3,$4,$5, now(), now())
      on conflict (exam_id, student_id)
      do update set
        grade = excluded.grade,
        condition = excluded.condition,
        locked = (grades.locked OR excluded.locked),
        updated_at = now()
      where grades.locked = false
      `,
      [exam_id, student_id, grade ?? null, condition ?? null, !!lock]
    );

    if (rowCount === 0)
      return res.status(409).json({ error: "La nota ya estaba bloqueada" });

    const { rows } = await db.query(
      `select grade, condition, locked from grades where exam_id=$1 and student_id=$2`,
      [exam_id, student_id]
    );
    res.json(rows[0] || {});
  } catch (e) {
    console.error("Error guardando grade:", e);
    res.status(500).json({ error: "Error guardando nota" });
  }
});

module.exports = router;

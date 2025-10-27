// backend/src/routes/exams.js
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



router.get("/", needAuth, async (req, res) => {
  const { course_id } = req.query;
  if (!course_id) return res.status(400).json({ error: "course_id es obligatorio" });
  try {
    const { rows } = await db.query(
      `select id, course_id, type, title, date, created_at
       from exams
       where course_id = $1
       order by date nulls last, created_at desc`,
      [course_id]
    );
    res.json(rows);
  } catch (e) {
    console.error("Error listando exams:", e);
    res.status(500).json({ error: "Error listando exámenes" });
  }
});

// backend/src/routes/exams.js (agregar debajo del GET actual)
router.post("/", needAuth, async (req, res) => {
  const { course_id, type, title, date } = req.body || {};
  if (!course_id || !type || !title) {
    return res
      .status(400)
      .json({ error: "course_id, type y title son obligatorios" });
  }

  try {
    const { rows } = await db.query(
      `insert into exams (course_id, type, title, date, created_at)
       values ($1,$2,$3,$4, now())
       returning id, course_id, type, title, date, created_at`,
      [course_id, type, title, date ?? null]
    );
    res.json(rows[0]);
  } catch (e) {
    console.error("Error creando exam:", e);
    res.status(500).json({ error: "Error creando examen" });
  }
});


module.exports = router;

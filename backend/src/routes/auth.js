// backend/src/routes/auth.js
const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();

router.post("/login", async (req, res) => {
  // DEMO: acepta cualquier usuario/clave y devuelve un token
  const { username = "admin" } = req.body || {};
  const token = jwt.sign({ sub: 1, username, role: "admin" }, process.env.JWT_SECRET || "secret", { expiresIn: "8h" });
  res.json({ token, user: { id: 1, username, role: "admin" } });
});

module.exports = router;

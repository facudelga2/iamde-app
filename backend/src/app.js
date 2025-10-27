// backend/src/app.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

// CORS y JSON
app.use(cors({
  origin: ["http://localhost:3000"],
  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization"],
}));
app.use(express.json());

// RUTAS (todas exportan router, ver más abajo)
app.use("/api/auth",                require("./routes/auth"));
app.use("/api/careers",             require("./routes/careers"));
app.use("/api/courses",             require("./routes/courses"));
app.use("/api/students",            require("./routes/students"));
app.use("/api/enrollments",         require("./routes/enrollments"));
app.use("/api/teachers",            require("./routes/teachers"));
app.use("/api/teaching-assignments",require("./routes/teaching_assignments"));
app.use("/api/exams",               require("./routes/exams"));
app.use("/api/grades",              require("./routes/grades"));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 API escuchando en http://localhost:${PORT}`));

module.exports = app;

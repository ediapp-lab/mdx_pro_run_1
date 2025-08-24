// server.js
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";
import { db, initDb } from "./db.js";
import { sendConfirmationEmail } from "./mailer.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

app.use(cors());
app.use(bodyParser.json());

/* ------------------ Helpers ------------------ */
function authMiddleware(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    const decoded = jwt.verify(token.split(" ")[1], JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== "admin")
    return res.status(403).json({ error: "Admins only" });
  next();
}

/* ------------------ Auth Routes ------------------ */
app.post("/auth/register", (req, res) => {
  const { email, password } = req.body;
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  db.run(
    "INSERT INTO users (email, password, role, balance, verified, code) VALUES (?, ?, 'student', 10000, 0, ?)",
    [email, password, code],
    (err) => {
      if (err) return res.status(400).json({ error: "Email already exists" });
      sendConfirmationEmail(email, code);
      res.json({ message: "Registered. Check email for confirmation code." });
    }
  );
});

app.post("/auth/verify", (req, res) => {
  const { email, code } = req.body;
  db.get("SELECT * FROM users WHERE email = ? AND code = ?", [email, code], (err, row) => {
    if (!row) return res.status(400).json({ error: "Invalid code" });
    db.run("UPDATE users SET verified = 1 WHERE email = ?", [email]);
    res.json({ message: "Email verified" });
  });
});

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body;
  db.get("SELECT * FROM users WHERE email = ? AND password = ?", [email, password], (err, row) => {
    if (!row) return res.status(400).json({ error: "Invalid credentials" });
    if (!row.verified) return res.status(400).json({ error: "Email not verified" });
    const token = jwt.sign({ id: row.id, email: row.email, role: row.role }, JWT_SECRET, {
      expiresIn: "2h",
    });
    res.json({ token, user: { id: row.id, email: row.email, role: row.role } });
  });
});

/* ------------------ Student Routes ------------------ */
app.get("/user/balance", authMiddleware, (req, res) => {
  db.get("SELECT balance FROM users WHERE id = ?", [req.user.id], (err, row) => {
    res.json({ balance: row?.balance || 0 });
  });
});

/* ------------------ Admin Routes ------------------ */
app.get("/admin/users", authMiddleware, adminOnly, (req, res) => {
  db.all("SELECT id, email, balance FROM users WHERE role = 'student'", [], (err, rows) => {
    res.json(rows || []);
  });
});

app.get("/admin/logs", authMiddleware, adminOnly, (req, res) => {
  db.all("SELECT * FROM logs ORDER BY ts DESC LIMIT 50", [], (err, rows) => {
    res.json(rows || []);
  });
});

app.post("/admin/adjust-balance", authMiddleware, adminOnly, (req, res) => {
  const { userId, delta } = req.body;
  db.run("UPDATE users SET balance = balance + ? WHERE id = ?", [delta, userId], (err) => {
    if (err) return res.status(400).json({ error: "Failed" });
    res.json({ success: true });
  });
});

app.post("/admin/override", authMiddleware, adminOnly, (req, res) => {
  const { symbol, price } = req.body;
  db.run("INSERT INTO overrides (symbol, price, ts) VALUES (?, ?, ?)", [symbol, price, Date.now()]);
  res.json({ success: true });
});

/* ------------------ Ticker Feed ------------------ */
let mockPrice = 50000;
setInterval(() => {
  mockPrice += (Math.random() - 0.5) * 500;
  db.run("INSERT INTO ticks (symbol, price, ts) VALUES ('BTCUSDT', ?, ?)", [
    mockPrice,
    Date.now(),
  ]);
}, 5000);

/* ------------------ Serve Frontend Build ------------------ */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "dist")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

/* ------------------ Start ------------------ */
initDb();
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));

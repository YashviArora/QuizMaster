const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// MySQL Connection Pool (Update password inside double quotes)
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "YOUR_MYSQL_PASSWORD",
  database: "quizmaster_db",
  waitForConnections: true,
  connectionLimit: 10
});

// 1. GET All Questions from MySQL
app.get("/api/questions", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        q.question_id AS id,
        c.category_name AS category,
        q.difficulty,
        q.prompt AS question,
        q.opt_a, q.opt_b, q.opt_c, q.opt_d,
        q.correct_ans AS answer
      FROM questions q
      JOIN categories c ON q.category_id = c.category_id
      ORDER BY q.question_id DESC
    `);

    const formatted = rows.map((r) => ({
      id: r.id,
      category: r.category,
      difficulty: r.difficulty,
      question: r.question,
      options: [r.opt_a, r.opt_b, r.opt_c, r.opt_d],
      answer: r.answer
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. POST New Question to MySQL (CRUD - Create)
app.post("/api/questions", async (req, res) => {
  const { category, difficulty, question, options, answer } = req.body;
  try {
    const [catRows] = await pool.query(
      "SELECT category_id FROM categories WHERE category_name = ?",
      [category]
    );
    const categoryId = catRows.length ? catRows[0].category_id : 1;

    const [result] = await pool.query(
      `INSERT INTO questions (category_id, difficulty, prompt, opt_a, opt_b, opt_c, opt_d, correct_ans)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [categoryId, difficulty, question, options[0], options[1], options[2], options[3], answer]
    );

    res.status(201).json({ id: result.insertId, message: "Saved to MySQL!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. DELETE Question from MySQL (CRUD - Delete)
app.delete("/api/questions/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM questions WHERE question_id = ?", [req.params.id]);
    res.json({ message: "Deleted from MySQL" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. POST Submit Quiz Attempt via Stored Procedure (Fires Trigger + ACID Transaction)
app.post("/api/attempts", async (req, res) => {
  const { uid, name, score, total } = req.body;
  try {
    await pool.query("CALL sp_submit_quiz_attempt(?, ?, ?, ?)", [
      uid,
      name,
      score,
      total
    ]);
    res.status(201).json({ message: "Attempt saved via Stored Procedure & Trigger fired!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. GET Leaderboard (from SQL View) & Audit Logs (from Trigger Table)
app.get("/api/leaderboard", async (req, res) => {
  try {
    const [leaderboard] = await pool.query("SELECT * FROM vw_candidate_leaderboard");
    const [auditLogs] = await pool.query("SELECT * FROM audit_logs ORDER BY log_id DESC LIMIT 15");
    res.json({ leaderboard, auditLogs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ QuizMaster MySQL Backend running at http://localhost:${PORT}`);
});

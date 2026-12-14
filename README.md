# QuizMaster Neo — Full-Stack MySQL + FEE-II Evaluation Project

Complete full-stack quiz & candidate assessment platform integrating **Node.js + Express + MySQL (`quizmaster_db`)** with the **QuizMaster Neo** UI.

## How to Run Everything (Viva Demo Setup)

### 1. Setup MySQL Database
1. Open **MySQL Workbench** or terminal.
2. Run `quizmaster_db.sql` to create the `quizmaster_db` database, 3NF tables, views, stored procedures, triggers, functions, and cursors.

### 2. Start Backend Server
1. Open `backend/server.js` and put your MySQL password inside double quotes: `password: "your_password"`.
2. In terminal:
```bash
cd backend
npm install
npm start
```
The server starts at `http://localhost:5000`.

### 3. Open Frontend
Open `index.html` using VS Code **Live Server**. The top navbar badge will turn green (`Connected to MySQL (quizmaster_db)`).

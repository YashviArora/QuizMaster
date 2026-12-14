-- ============================================================================
-- PROJECT: QuizMaster Neo - Candidate Assessment & Evaluation System
-- COURSE: Database Management System (24CSE0209) | Chitkara University
-- ============================================================================

DROP DATABASE IF EXISTS quizmaster_db;
CREATE DATABASE quizmaster_db;
USE quizmaster_db;

-- 1. DDL: Normalized Tables (3NF) with Constraints
CREATE TABLE students (
    student_uid VARCHAR(20) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    department VARCHAR(50) DEFAULT 'CSE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE questions (
    question_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL DEFAULT 'Medium',
    prompt TEXT NOT NULL,
    opt_a VARCHAR(255) NOT NULL,
    opt_b VARCHAR(255) NOT NULL,
    opt_c VARCHAR(255) NOT NULL,
    opt_d VARCHAR(255) NOT NULL,
    correct_ans VARCHAR(255) NOT NULL,
    CONSTRAINT fk_question_category FOREIGN KEY (category_id)
        REFERENCES categories(category_id) ON DELETE CASCADE
);

CREATE TABLE evaluation_attempts (
    attempt_id INT AUTO_INCREMENT PRIMARY KEY,
    student_uid VARCHAR(20) NOT NULL,
    score INT NOT NULL CHECK (score >= 0),
    total_questions INT NOT NULL DEFAULT 10,
    accuracy_pct DECIMAL(5,2) NOT NULL,
    result_status VARCHAR(25) NOT NULL,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_attempt_student FOREIGN KEY (student_uid)
        REFERENCES students(student_uid) ON DELETE CASCADE
);

CREATE TABLE audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    student_uid VARCHAR(20),
    action_type VARCHAR(50),
    remarks VARCHAR(255),
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for Leaderboard Performance
CREATE INDEX idx_student_score ON evaluation_attempts(student_uid, score DESC);

-- 2. DML: Seed Data
INSERT INTO categories (category_name) VALUES
('HTML & CSS'), ('JavaScript ES6+'), ('React & State'), ('Web APIs & Async'), ('DBMS & SQL');

INSERT INTO students (student_uid, full_name) VALUES
('2510990871', 'Yashvi Arora'),
('2510990845', 'Charu Sharma'),
('2510990912', 'Rohan Verma');

INSERT INTO questions (category_id, difficulty, prompt, opt_a, opt_b, opt_c, opt_d, correct_ans) VALUES
(1, 'Easy', 'Which CSS layout module is designed for 1D layouts?', 'CSS Grid', 'Flexbox', 'Float', 'Table', 'Flexbox'),
(1, 'Medium', 'What does the rem CSS unit calculate relative to?', 'Parent font-size', 'Root (<html>) font-size', 'Viewport width', 'Screen DPI', 'Root (<html>) font-size'),
(2, 'Easy', 'Which ES6 keyword creates a block-scoped constant?', 'var', 'let', 'const', 'static', 'const'),
(2, 'Medium', 'What is the output of [...new Set([1, 2, 2, 3])]?', '[1, 2, 3]', '[1, 2, 2, 3]', 'Set(3)', 'undefined', '[1, 2, 3]'),
(3, 'Easy', 'What does JSX stand for in React?', 'JavaScript XML', 'JSON Style Extension', 'Java Syntax X', 'JavaScript Xerox', 'JavaScript XML'),
(3, 'Medium', 'Which React hook handles API side effects?', 'useState', 'useEffect', 'useMemo', 'useRef', 'useEffect'),
(3, 'Medium', 'Which React API prevents prop drilling across nested trees?', 'Context API', 'CSS Variables', 'SessionStorage', 'useRef', 'Context API'),
(4, 'Easy', 'Which function makes HTTP requests in modern JavaScript?', 'fetch()', 'httpRequest()', 'ajaxCall()', 'loadUrl()', 'fetch()'),
(4, 'Medium', 'Which technique delays API calls while typing until the user pauses?', 'Debouncing', 'Memoization', 'Code Splitting', 'Hydration', 'Debouncing'),
(5, 'Easy', 'Which normal form eliminates partial functional dependency?', '1NF', '2NF', '3NF', 'BCNF', '2NF'),
(5, 'Medium', 'Which SQL object automatically fires on INSERT/UPDATE/DELETE?', 'View', 'Cursor', 'Trigger', 'Index', 'Trigger'),
(5, 'Hard', 'Which property guarantees transaction durability after commit?', 'Atomicity', 'Consistency', 'Isolation', 'Durability', 'Durability');

INSERT INTO evaluation_attempts (student_uid, score, total_questions, accuracy_pct, result_status) VALUES
('2510990871', 9, 10, 90.00, 'PASSED'),
('2510990845', 8, 10, 80.00, 'PASSED'),
('2510990912', 4, 10, 40.00, 'NEEDS REVISION');

-- 3. VIEW: Candidate Leaderboard
CREATE OR REPLACE VIEW vw_candidate_leaderboard AS
SELECT
    s.student_uid AS UID,
    s.full_name AS Candidate_Name,
    COUNT(e.attempt_id) AS Total_Attempts,
    MAX(e.score) AS Best_Score,
    ROUND(AVG(e.accuracy_pct), 2) AS Avg_Accuracy
FROM students s
LEFT JOIN evaluation_attempts e ON s.student_uid = e.student_uid
GROUP BY s.student_uid, s.full_name
ORDER BY Best_Score DESC, Avg_Accuracy DESC;

-- 4. STORED FUNCTION: Grade Calculator
DELIMITER //
CREATE FUNCTION fn_get_grade(p_score INT, p_total INT)
RETURNS VARCHAR(20)
DETERMINISTIC
BEGIN
    DECLARE v_pct DECIMAL(5,2);
    SET v_pct = (p_score / p_total) * 100;
    IF v_pct >= 80 THEN RETURN 'Distinction (A+)';
    ELSEIF v_pct >= 60 THEN RETURN 'First Class (A)';
    ELSEIF v_pct >= 50 THEN RETURN 'Pass (B)';
    ELSE RETURN 'Needs Revision (F)';
    END IF;
END //
DELIMITER ;

-- 5. TRIGGER: Auto Audit Log
DELIMITER //
CREATE TRIGGER trg_after_attempt_insert
AFTER INSERT ON evaluation_attempts
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (student_uid, action_type, remarks)
    VALUES (NEW.student_uid, 'EVALUATION_SUBMITTED', CONCAT('Scored ', NEW.score, '/', NEW.total_questions, ' (', NEW.result_status, ')'));
END //
DELIMITER ;

-- 6. STORED PROCEDURE: ACID Transaction + Exception Handler
DELIMITER //
CREATE PROCEDURE sp_submit_quiz_attempt(
    IN p_uid VARCHAR(20), IN p_name VARCHAR(100), IN p_score INT, IN p_total INT
)
BEGIN
    DECLARE v_pct DECIMAL(5,2);
    DECLARE v_status VARCHAR(25);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Transaction Failed: Rolling back submission.';
    END;

    START TRANSACTION;
        INSERT IGNORE INTO students (student_uid, full_name) VALUES (p_uid, p_name);
        SET v_pct = (p_score / p_total) * 100;
        SET v_status = IF(v_pct >= 50, 'PASSED', 'NEEDS REVISION');
        INSERT INTO evaluation_attempts (student_uid, score, total_questions, accuracy_pct, result_status)
        VALUES (p_uid, p_score, p_total, v_pct, v_status);
    COMMIT;
END //
DELIMITER ;

-- 7. CURSOR: Merit List Report Generator
DELIMITER //
CREATE PROCEDURE sp_generate_merit_list()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_uid VARCHAR(20);
    DECLARE v_name VARCHAR(100);
    DECLARE v_score INT;
    DECLARE cur_merit CURSOR FOR
        SELECT s.student_uid, s.full_name, e.score
        FROM students s INNER JOIN evaluation_attempts e ON s.student_uid = e.student_uid
        WHERE e.score >= 8;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    CREATE TEMPORARY TABLE IF NOT EXISTS temp_merit_report (
        uid VARCHAR(20), candidate VARCHAR(100), merit_score INT, grade VARCHAR(20)
    );
    TRUNCATE TABLE temp_merit_report;

    OPEN cur_merit;
    read_loop: LOOP
        FETCH cur_merit INTO v_uid, v_name, v_score;
        IF done THEN LEAVE read_loop; END IF;
        INSERT INTO temp_merit_report VALUES (v_uid, v_name, v_score, fn_get_grade(v_score, 10));
    END LOOP;
    CLOSE cur_merit;

    SELECT * FROM temp_merit_report;
END //
DELIMITER ;

/**
 * QuizMaster Neo - Full-Stack MySQL + FEE-II Evaluation Suite
 * Connects directly to Node.js/Express + MySQL backend (http://localhost:5000/api)
 * with seamless automatic fallback to LocalStorage when backend is offline.
 */

const API_BASE = "http://localhost:5000/api";

const MASTER_QUESTIONS = [
  { id: 1, category: "HTML & CSS", difficulty: "Easy", question: "Which CSS layout module is primarily built for one-dimensional layouts?", options: ["CSS Grid", "Flexbox", "Float positioning", "Table layout"], answer: "Flexbox" },
  { id: 2, category: "HTML & CSS", difficulty: "Medium", question: "What does the 'rem' CSS unit calculate relative to?", options: ["Parent element font-size", "Root (<html>) font-size", "Viewport width", "Screen DPI"], answer: "Root (<html>) font-size" },
  { id: 3, category: "HTML & CSS", difficulty: "Easy", question: "Which HTML5 semantic element is most suitable for standalone, distributable content?", options: ["<article>", "<div>", "<section>", "<aside>"], answer: "<article>" },
  { id: 4, category: "JavaScript ES6+", difficulty: "Easy", question: "Which ES6 keyword declares a block-scoped variable that cannot be reassigned?", options: ["var", "let", "const", "static"], answer: "const" },
  { id: 5, category: "JavaScript ES6+", difficulty: "Medium", question: "What is the evaluated output of '[...new Set([1, 2, 2, 3, 3, 4])]'?", options: ["[1, 2, 3, 4]", "[1, 2, 2, 3, 3, 4]", "Set(4)", "undefined"], answer: "[1, 2, 3, 4]" },
  { id: 6, category: "JavaScript ES6+", difficulty: "Easy", question: "Which browser storage persists key-value data across browser restarts without expiry?", options: ["localStorage", "sessionStorage", "IndexedDB only", "Cookies only"], answer: "localStorage" },
  { id: 7, category: "React & State", difficulty: "Easy", question: "What does JSX stand for in the React ecosystem?", options: ["JavaScript XML", "JSON Style Extension", "Java Syntax X", "JavaScript Xerox"], answer: "JavaScript XML" },
  { id: 8, category: "React & State", difficulty: "Medium", question: "Which React hook is designed specifically to perform side effects like fetching data?", options: ["useState", "useMemo", "useEffect", "useCallback"], answer: "useEffect" },
  { id: 9, category: "React & State", difficulty: "Hard", question: "What happens when you pass an empty dependency array '[]' to useEffect?", options: ["Runs on every state update", "Runs only once when the component mounts", "Never executes", "Causes infinite re-renders"], answer: "Runs only once when the component mounts" },
  { id: 10, category: "React & State", difficulty: "Medium", question: "Which built-in React API prevents prop drilling across deeply nested component trees?", options: ["Context API", "CSS Variables", "SessionStorage", "useRef"], answer: "Context API" },
  { id: 11, category: "Web APIs & Async", difficulty: "Easy", question: "Which function is standard in modern JavaScript for making HTTP network calls?", options: ["fetch()", "httpRequest()", "ajaxCall()", "loadUrl()"], answer: "fetch()" },
  { id: 12, category: "Web APIs & Async", difficulty: "Medium", question: "What technique delays API calls while typing in a search input until the user pauses?", options: ["Debouncing", "Memoization", "Code Splitting", "Hydration"], answer: "Debouncing" },
  { id: 13, category: "DBMS & SQL", difficulty: "Easy", question: "Which normal form removes partial functional dependencies on a composite primary key?", options: ["1NF", "2NF", "3NF", "BCNF"], answer: "2NF" },
  { id: 14, category: "DBMS & SQL", difficulty: "Medium", question: "Which database object automatically executes in response to INSERT, UPDATE, or DELETE events?", options: ["Cursor", "View", "Trigger", "Sequence"], answer: "Trigger" },
  { id: 15, category: "DBMS & SQL", difficulty: "Medium", question: "Which SQL clause is used to filter grouped records after an aggregate function?", options: ["WHERE", "HAVING", "ORDER BY", "GROUP BY"], answer: "HAVING" },
  { id: 16, category: "DBMS & SQL", difficulty: "Hard", question: "Which ACID property ensures that committed transaction changes survive system crashes?", options: ["Atomicity", "Consistency", "Isolation", "Durability"], answer: "Durability" }
];

class SoundFX {
  constructor() { this.enabled = true; this.ctx = null; }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }
  playCorrect() {
    if (!this.enabled) return;
    try {
      this.init(); if (!this.ctx) return;
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.type = "sine"; const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.18);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now); osc.stop(now + 0.35);
    } catch (e) {}
  }
  playWrong() {
    if (!this.enabled) return;
    try {
      this.init(); if (!this.ctx) return;
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.type = "sawtooth"; const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(164.81, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now); osc.stop(now + 0.3);
    } catch (e) {}
  }
  playTick() {
    if (!this.enabled) return;
    try {
      this.init(); if (!this.ctx) return;
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.type = "triangle"; const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now); osc.stop(now + 0.04);
    } catch (e) {}
  }
}

class ConfettiEngine {
  constructor(canvas) {
    this.canvas = canvas; if (!this.canvas) return;
    this.ctx = canvas.getContext("2d"); this.particles = []; this.animationId = null;
    this.resize(); window.addEventListener("resize", () => this.resize());
  }
  resize() { if (this.canvas) { this.canvas.width = window.innerWidth; this.canvas.height = window.innerHeight; } }
  fire() {
    if (!this.canvas || !this.ctx) return;
    this.particles = [];
    const colors = ["#6366f1", "#ec4899", "#06b6d4", "#f59e0b", "#10b981", "#8b5cf6"];
    for (let i = 0; i < 80; i++) {
      this.particles.push({
        x: this.canvas.width / 2, y: this.canvas.height / 2, r: Math.random() * 6 + 4,
        dx: (Math.random() - 0.5) * 16, dy: (Math.random() - 0.7) * 18,
        color: colors[Math.floor(Math.random() * colors.length)], tilt: Math.random() * 10, tiltAngle: 0, tiltAngleInc: Math.random() * 0.1 + 0.05
      });
    }
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.render();
  }
  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    let alive = false;
    this.particles.forEach((p) => {
      p.x += p.dx; p.y += p.dy; p.dy += 0.35; p.tiltAngle += p.tiltAngleInc; p.tilt = Math.sin(p.tiltAngle) * 12;
      if (p.y < this.canvas.height) {
        alive = true; this.ctx.beginPath(); this.ctx.fillStyle = p.color;
        this.ctx.ellipse(p.x, p.y, p.r, p.r / 2, p.tilt, 0, Math.PI * 2); this.ctx.fill();
      }
    });
    if (alive) this.animationId = requestAnimationFrame(() => this.render());
    else this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

class QuizApp {
  constructor() {
    this.TARGET_COUNT = 10;
    this.allQuestions = this.loadQuestions();
    this.activeRound = [];
    this.userAnswers = [];
    this.debounceTimer = null;
    this.backendOnline = false;

    this.candidate = { name: "", roll: "" };
    this.currentIndex = 0;
    this.score = 0;
    this.timeLeft = 15;
    this.timerInterval = null;
    this.isAnswered = false;

    this.sfx = new SoundFX();
    this.confetti = new ConfettiEngine(document.getElementById("confettiCanvas"));

    this.cacheDOM();
    this.init();
  }

  cacheDOM() {
    this.dom = {
      dbStatusBadge: document.getElementById("dbStatusBadge"),
      startScreen: document.getElementById("startScreen"),
      quizScreen: document.getElementById("quizScreen"),
      resultScreen: document.getElementById("resultScreen"),
      bankScreen: document.getElementById("bankScreen"),
      leaderboardScreen: document.getElementById("leaderboardScreen"),
      dbmsScreen: document.getElementById("dbmsScreen"),

      navQuizTab: document.getElementById("navQuizTab"),
      navBankTab: document.getElementById("navBankTab"),
      navLeaderboardTab: document.getElementById("navLeaderboardTab"),
      navDbmsTab: document.getElementById("navDbmsTab"),
      brandHomeBtn: document.getElementById("brandHomeBtn"),

      studentName: document.getElementById("studentName"),
      studentRoll: document.getElementById("studentRoll"),
      nameError: document.getElementById("nameError"),
      rollError: document.getElementById("rollError"),
      poolCountLabel: document.getElementById("poolCountLabel"),

      activeCandidateName: document.getElementById("activeCandidateName"),
      activeCandidateRoll: document.getElementById("activeCandidateRoll"),

      scorecardName: document.getElementById("scorecardName"),
      scorecardRoll: document.getElementById("scorecardRoll"),
      scorecardDate: document.getElementById("scorecardDate"),
      scorecardBadge: document.getElementById("scorecardBadge"),

      categoryFilter: document.getElementById("categoryFilter"),
      difficultyFilter: document.getElementById("difficultyFilter"),

      startBtn: document.getElementById("startBtn"),
      fetchApiBtn: document.getElementById("fetchApiBtn"),
      apiSpinner: document.getElementById("apiSpinner"),
      nextBtn: document.getElementById("nextBtn"),
      quitBtn: document.getElementById("quitBtn"),
      restartBtn: document.getElementById("restartBtn"),
      homeBtn: document.getElementById("homeBtn"),
      printBtn: document.getElementById("printBtn"),
      clearDataBtn: document.getElementById("clearDataBtn"),
      themeBtn: document.getElementById("themeBtn"),
      soundToggleBtn: document.getElementById("soundToggleBtn"),

      questionCategoryBadge: document.getElementById("questionCategoryBadge"),
      difficultyBadge: document.getElementById("difficultyBadge"),
      questionNumber: document.getElementById("questionNumber"),
      questionText: document.getElementById("questionText"),
      optionsContainer: document.getElementById("options"),
      timerRing: document.getElementById("timerRing"),
      timerText: document.getElementById("timerText"),
      progressBar: document.getElementById("progressBar"),

      scoreText: document.getElementById("score"),
      percentageText: document.getElementById("percentage"),
      correctCount: document.getElementById("correctCount"),
      wrongCount: document.getElementById("wrongCount"),
      accuracyRate: document.getElementById("accuracyRate"),
      bestScore: document.getElementById("bestScore"),
      resultMessage: document.getElementById("resultMessage"),
      resultIcon: document.getElementById("resultIcon"),
      cleanReviewList: document.getElementById("cleanReviewList"),
      historyList: document.getElementById("historyList"),

      bankAddBtn: document.getElementById("bankAddBtn"),
      bankSearchInput: document.getElementById("bankSearchInput"),
      bankCategoryFilter: document.getElementById("bankCategoryFilter"),
      bankSortSelect: document.getElementById("bankSortSelect"),
      bankListContainer: document.getElementById("bankListContainer"),

      leaderboardTableBody: document.getElementById("leaderboardTableBody"),
      auditTableBody: document.getElementById("auditTableBody"),
      backFromLeaderboardBtn: document.getElementById("backFromLeaderboardBtn"),
      copySqlBtn: document.getElementById("copySqlBtn"),

      customModal: document.getElementById("customModal"),
      openModalBtn: document.getElementById("openModalBtn"),
      closeModalBtn: document.getElementById("closeModalBtn"),
      cancelModalBtn: document.getElementById("cancelModalBtn"),
      addQuestionForm: document.getElementById("addQuestionForm"),
      toastContainer: document.getElementById("toastContainer")
    };
  }

  async init() {
    this.seedInitialDbmsLogs();
    this.bindEvents();
    this.loadTheme();
    this.loadSavedCandidateInfo();
    await this.syncQuestionsFromMySQL();
    this.updatePoolBadge();
    this.renderHistory();
  }

  async syncQuestionsFromMySQL() {
    try {
      const res = await fetch(`${API_BASE}/questions`);
      if (res.ok) {
        const dbQuestions = await res.json();
        this.backendOnline = true;
        if (this.dom.dbStatusBadge) {
          this.dom.dbStatusBadge.textContent = "🟢 Connected to MySQL (quizmaster_db)";
          this.dom.dbStatusBadge.style.color = "var(--correct)";
        }
        if (dbQuestions.length > 0) {
          this.allQuestions = dbQuestions;
          this.saveQuestionsToStorage();
        }
      } else {
        throw new Error("Server error");
      }
    } catch (e) {
      this.backendOnline = false;
      if (this.dom.dbStatusBadge) {
        this.dom.dbStatusBadge.textContent = "🟠 Offline Mode (LocalStorage Sync)";
      }
    }
  }

  seedInitialDbmsLogs() {
    if (!localStorage.getItem("quizmaster_candidate_logs")) {
      const initialLogs = [
        { candidate: "Yashvi Arora", roll: "2510990871", score: 9, total: 10, percentage: 90, time: "10:15 AM" },
        { candidate: "Charu Sharma", roll: "2510990845", score: 8, total: 10, percentage: 80, time: "10:22 AM" }
      ];
      localStorage.setItem("quizmaster_candidate_logs", JSON.stringify(initialLogs));
    }
    if (!localStorage.getItem("quizmaster_audit_logs")) {
      const initialAudits = [
        { logId: 101, uid: "2510990871", action: "TRG_AFTER_ATTEMPT_INSERT", remarks: "Scored 9/10 (PASSED)", time: "10:15 AM" },
        { logId: 102, uid: "2510990845", action: "TRG_AFTER_ATTEMPT_INSERT", remarks: "Scored 8/10 (PASSED)", time: "10:22 AM" }
      ];
      localStorage.setItem("quizmaster_audit_logs", JSON.stringify(initialAudits));
    }
  }

  loadQuestions() {
    const saved = localStorage.getItem("quizmaster_all_questions_v2");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return [...MASTER_QUESTIONS];
  }

  saveQuestionsToStorage() {
    localStorage.setItem("quizmaster_all_questions_v2", JSON.stringify(this.allQuestions));
    this.updatePoolBadge();
  }

  updatePoolBadge() {
    if (this.dom.poolCountLabel) {
      this.dom.poolCountLabel.textContent = `${this.allQuestions.length} Pool Ready`;
    }
  }

  loadSavedCandidateInfo() {
    const savedName = localStorage.getItem("quizmaster_last_student_name");
    const savedRoll = localStorage.getItem("quizmaster_last_student_roll");
    if (savedName && this.dom.studentName) this.dom.studentName.value = savedName;
    if (savedRoll && this.dom.studentRoll) this.dom.studentRoll.value = savedRoll;
  }

  switchScreen(screenName) {
    clearInterval(this.timerInterval);
    [
      this.dom.startScreen,
      this.dom.quizScreen,
      this.dom.resultScreen,
      this.dom.bankScreen,
      this.dom.leaderboardScreen,
      this.dom.dbmsScreen
    ].forEach((s) => s && s.classList.add("hidden"));

    [
      this.dom.navQuizTab,
      this.dom.navBankTab,
      this.dom.navLeaderboardTab,
      this.dom.navDbmsTab
    ].forEach((t) => t && t.classList.remove("active"));

    if (screenName === "start") {
      this.dom.startScreen.classList.remove("hidden");
      this.dom.navQuizTab.classList.add("active");
    } else if (screenName === "quiz") {
      this.dom.quizScreen.classList.remove("hidden");
      this.dom.navQuizTab.classList.add("active");
    } else if (screenName === "result") {
      this.dom.resultScreen.classList.remove("hidden");
      this.dom.navQuizTab.classList.add("active");
    } else if (screenName === "bank") {
      this.dom.bankScreen.classList.remove("hidden");
      this.dom.navBankTab.classList.add("active");
      this.renderQuestionBank();
    } else if (screenName === "leaderboard") {
      this.dom.leaderboardScreen.classList.remove("hidden");
      this.dom.navLeaderboardTab.classList.add("active");
      this.renderLeaderboardAndAudits();
    } else if (screenName === "dbms") {
      this.dom.dbmsScreen.classList.remove("hidden");
      this.dom.navDbmsTab.classList.add("active");
    }
  }

  bindEvents() {
    this.dom.brandHomeBtn?.addEventListener("click", () => this.switchScreen("start"));
    this.dom.navQuizTab?.addEventListener("click", () => this.switchScreen("start"));
    this.dom.navBankTab?.addEventListener("click", () => this.switchScreen("bank"));
    this.dom.navLeaderboardTab?.addEventListener("click", () => this.switchScreen("leaderboard"));
    this.dom.navDbmsTab?.addEventListener("click", () => this.switchScreen("dbms"));
    this.dom.backFromLeaderboardBtn?.addEventListener("click", () => this.switchScreen("start"));

    this.dom.startBtn?.addEventListener("click", () => this.handleStartValidation());
    this.dom.nextBtn?.addEventListener("click", () => this.nextQuestion());
    this.dom.quitBtn?.addEventListener("click", () => this.switchScreen("start"));
    this.dom.restartBtn?.addEventListener("click", () => this.startQuiz());
    this.dom.homeBtn?.addEventListener("click", () => this.switchScreen("start"));
    this.dom.printBtn?.addEventListener("click", () => window.print());
    this.dom.clearDataBtn?.addEventListener("click", () => this.clearStorageData());
    this.dom.themeBtn?.addEventListener("click", () => this.toggleTheme());
    this.dom.soundToggleBtn?.addEventListener("click", () => this.toggleSound());
    this.dom.fetchApiBtn?.addEventListener("click", () => this.fetchTriviaQuestions());

    this.dom.bankAddBtn?.addEventListener("click", () => this.toggleModal(true));
    this.dom.bankSearchInput?.addEventListener("input", () => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => this.renderQuestionBank(), 250);
    });
    this.dom.bankCategoryFilter?.addEventListener("change", () => this.renderQuestionBank());
    this.dom.bankSortSelect?.addEventListener("change", () => this.renderQuestionBank());

    document.querySelectorAll(".dbms-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        document.querySelectorAll(".dbms-tab").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".dbms-panel").forEach((p) => p.classList.add("hidden"));
        tabBtn.classList.add("active");
        const target = document.getElementById(tabBtn.dataset.tab);
        if (target) target.classList.remove("hidden");
      });
    });

    this.dom.copySqlBtn?.addEventListener("click", () => {
      const sqlSample = `CALL sp_submit_quiz_attempt('2510990871', 'Yashvi Arora', 10, 10);
SELECT * FROM vw_candidate_leaderboard;
SELECT * FROM audit_logs;`;
      navigator.clipboard?.writeText(sqlSample);
      this.showToast("SQL Procedure & View queries copied!", "success");
    });

    this.dom.openModalBtn?.addEventListener("click", () => this.toggleModal(true));
    this.dom.closeModalBtn?.addEventListener("click", () => this.toggleModal(false));
    this.dom.cancelModalBtn?.addEventListener("click", () => this.toggleModal(false));
    this.dom.addQuestionForm?.addEventListener("submit", (e) => this.handleCustomQuestionSubmit(e));
  }

  handleStartValidation() {
    const nameVal = this.dom.studentName.value.trim();
    const rollVal = this.dom.studentRoll.value.trim();

    let isValid = true;
    this.dom.nameError.textContent = "";
    this.dom.rollError.textContent = "";

    if (nameVal.length < 3) {
      this.dom.nameError.textContent = "Please enter your valid full name (min 3 chars).";
      isValid = false;
    }
    if (rollVal.length < 3) {
      this.dom.rollError.textContent = "Please enter your Roll Number / UID.";
      isValid = false;
    }
    if (!isValid) return;

    this.candidate.name = nameVal;
    this.candidate.roll = rollVal;

    localStorage.setItem("quizmaster_last_student_name", nameVal);
    localStorage.setItem("quizmaster_last_student_roll", rollVal);

    this.startQuiz();
  }

  prepareQuestions() {
    const cat = this.dom.categoryFilter ? this.dom.categoryFilter.value : "All";
    const diff = this.dom.difficultyFilter ? this.dom.difficultyFilter.value : "All";

    let filtered = this.allQuestions.filter((q) => {
      const matchCat = cat === "All" || q.category === cat;
      const matchDiff = diff === "All" || q.difficulty.toLowerCase() === diff.toLowerCase();
      return matchCat && matchDiff;
    });

    let round = [...filtered].sort(() => Math.random() - 0.5);
    if (round.length < this.TARGET_COUNT) {
      const remaining = this.allQuestions
        .filter((q) => !round.some((existing) => existing.question === q.question))
        .sort(() => Math.random() - 0.5);
      round = [...round, ...remaining];
    }
    return round.slice(0, this.TARGET_COUNT);
  }

  startQuiz() {
    this.activeRound = this.prepareQuestions();
    this.userAnswers = [];
    this.currentIndex = 0;
    this.score = 0;

    this.dom.activeCandidateName.textContent = this.candidate.name || "Student";
    this.dom.activeCandidateRoll.textContent = this.candidate.roll || "N/A";

    this.switchScreen("quiz");
    this.renderQuestion();
  }

  renderQuestion() {
    clearInterval(this.timerInterval);
    this.isAnswered = false;
    this.dom.nextBtn.disabled = true;

    const current = this.activeRound[this.currentIndex];
    const totalCount = this.activeRound.length;

    this.dom.questionCategoryBadge.textContent = current.category || "General";
    this.dom.difficultyBadge.textContent = current.difficulty || "Standard";
    this.dom.questionNumber.textContent = `Question ${this.currentIndex + 1} of ${totalCount}`;
    this.dom.questionText.textContent = current.question;

    const progress = ((this.currentIndex + 1) / totalCount) * 100;
    this.dom.progressBar.style.width = `${progress}%`;

    this.dom.optionsContainer.innerHTML = "";
    const shuffledOpts = [...current.options].sort(() => Math.random() - 0.5);

    shuffledOpts.forEach((optText) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.type = "button";
      btn.textContent = optText;
      btn.addEventListener("click", () => this.handleOptionSelection(btn, optText));
      this.dom.optionsContainer.appendChild(btn);
    });

    this.startCircularTimer();
  }

  startCircularTimer() {
    this.timeLeft = 15;
    const totalTime = 15;
    const circumference = 2 * Math.PI * 18;

    this.dom.timerText.textContent = `${this.timeLeft}`;
    this.dom.timerRing.style.strokeDashoffset = "0";
    this.dom.timerRing.style.stroke = "var(--primary)";

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      this.dom.timerText.textContent = `${this.timeLeft}`;
      const offset = circumference - (this.timeLeft / totalTime) * circumference;
      this.dom.timerRing.style.strokeDashoffset = `${offset}`;

      if (this.timeLeft <= 3 && this.timeLeft > 0) {
        this.sfx.playTick();
        this.dom.timerRing.style.stroke = "var(--wrong)";
      }
      if (this.timeLeft <= 0) {
        clearInterval(this.timerInterval);
        this.sfx.playWrong();
        this.recordUserAnswer(null);
        this.highlightCorrectAnswer();
        this.dom.nextBtn.disabled = false;
        this.showToast("Time expired for this question!", "error");
      }
    }, 1000);
  }

  handleOptionSelection(selectedBtn, selectedText) {
    if (this.isAnswered) return;
    this.isAnswered = true;
    clearInterval(this.timerInterval);

    const current = this.activeRound[this.currentIndex];
    const isCorrect = selectedText === current.answer;
    this.recordUserAnswer(selectedText);

    if (isCorrect) {
      selectedBtn.classList.add("correct");
      this.score++;
      this.sfx.playCorrect();
    } else {
      selectedBtn.classList.add("wrong");
      this.sfx.playWrong();
    }

    this.highlightCorrectAnswer();
    this.dom.nextBtn.disabled = false;
  }

  recordUserAnswer(userChoice) {
    const current = this.activeRound[this.currentIndex];
    this.userAnswers.push({
      question: current.question,
      category: current.category,
      difficulty: current.difficulty,
      userChoice: userChoice || "Timed out / Skipped",
      correctAnswer: current.answer,
      isCorrect: userChoice === current.answer
    });
  }

  highlightCorrectAnswer() {
    const current = this.activeRound[this.currentIndex];
    this.dom.optionsContainer.querySelectorAll(".option-btn").forEach((b) => {
      b.disabled = true;
      if (b.textContent === current.answer) b.classList.add("correct");
    });
  }

  nextQuestion() {
    this.currentIndex++;
    if (this.currentIndex < this.activeRound.length) this.renderQuestion();
    else this.displayResults();
  }

  async displayResults() {
    clearInterval(this.timerInterval);
    this.switchScreen("result");

    const total = this.activeRound.length;
    const percentage = Math.round((this.score / total) * 100);
    const wrong = total - this.score;

    this.dom.scorecardName.textContent = this.candidate.name || "Student Candidate";
    this.dom.scorecardRoll.textContent = this.candidate.roll || "N/A";
    this.dom.scorecardDate.textContent = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

    const statusLabel = percentage >= 50 ? "PASSED" : "NEEDS REVISION";
    this.dom.scorecardBadge.textContent = percentage >= 50 ? "PASSED / PROFICIENT" : "NEEDS REVISION";
    this.dom.scorecardBadge.className = percentage >= 50 ? "profile-status" : "profile-status fail";

    this.dom.scoreText.textContent = `${this.score}/${total}`;
    this.dom.percentageText.textContent = `${percentage}%`;
    this.dom.correctCount.textContent = this.score;
    this.dom.wrongCount.textContent = wrong;
    this.dom.accuracyRate.textContent = `${percentage}%`;

    const oldBest = Number(localStorage.getItem("quizmaster_best_score")) || 0;
    const best = Math.max(oldBest, this.score);
    localStorage.setItem("quizmaster_best_score", best);
    this.dom.bestScore.textContent = `${best}/${total}`;

    if (percentage >= 70) {
      this.confetti?.fire();
      this.dom.resultIcon.textContent = "🏆";
      this.dom.resultMessage.textContent = "Outstanding Performance! High conceptual mastery demonstrated.";
    } else if (percentage >= 50) {
      this.dom.resultIcon.textContent = "👍";
      this.dom.resultMessage.textContent = "Good effort! Solid fundamentals verified. Review mistakes below.";
    } else {
      this.dom.resultIcon.textContent = "💡";
      this.dom.resultMessage.textContent = "Needs improvement. Check the detailed question breakdown below.";
    }

    const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    this.saveHistory({ candidate: this.candidate.name, roll: this.candidate.roll, score: this.score, total, percentage, time: timeNow });
    this.saveAuditLog({ logId: Math.floor(100 + Math.random() * 900), uid: this.candidate.roll, action: "TRG_AFTER_ATTEMPT_INSERT", remarks: `Scored ${this.score}/${total} (${statusLabel})`, time: timeNow });

    // Submit to MySQL via Stored Procedure (CALL sp_submit_quiz_attempt)
    try {
      const res = await fetch(`${API_BASE}/attempts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: this.candidate.roll,
          name: this.candidate.name,
          score: this.score,
          total: total
        })
      });
      if (res.ok) {
        this.showToast("Score committed to MySQL via Stored Procedure!", "success");
      }
    } catch (e) {}

    this.renderCleanReview();
  }

  renderCleanReview() {
    const container = this.dom.cleanReviewList;
    container.innerHTML = "";
    this.userAnswers.forEach((ans, idx) => {
      const card = document.createElement("div");
      card.className = `clean-review-card ${ans.isCorrect ? "correct-item" : "wrong-item"}`;
      card.innerHTML = `
        <div class="q-badge-row">
          <span class="q-index">Question ${idx + 1} • ${ans.category}</span>
          <span class="q-status-badge ${ans.isCorrect ? "pass" : "fail"}">${ans.isCorrect ? "✓ Correct (+1)" : "✕ Incorrect (0)"}</span>
        </div>
        <h4>${ans.question}</h4>
        <div class="comparison-grid">
          <div class="pill-box user-choice ${ans.isCorrect ? "good" : "bad"}">
            <span>Your Marked Answer</span><strong>${ans.userChoice}</strong>
          </div>
          <div class="pill-box correct-key">
            <span>Verified Correct Answer</span><strong>${ans.correctAnswer}</strong>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  }

  saveHistory(item) {
    let logs = [];
    try { logs = JSON.parse(localStorage.getItem("quizmaster_candidate_logs")) || []; } catch (e) {}
    logs.unshift(item);
    if (logs.length > 10) logs.pop();
    localStorage.setItem("quizmaster_candidate_logs", JSON.stringify(logs));
    this.renderHistory();
  }

  saveAuditLog(audit) {
    let audits = [];
    try { audits = JSON.parse(localStorage.getItem("quizmaster_audit_logs")) || []; } catch (e) {}
    audits.unshift(audit);
    if (audits.length > 15) audits.pop();
    localStorage.setItem("quizmaster_audit_logs", JSON.stringify(audits));
  }

  renderHistory() {
    let logs = [];
    try { logs = JSON.parse(localStorage.getItem("quizmaster_candidate_logs")) || []; } catch (e) {}
    const list = this.dom.historyList;
    list.innerHTML = "";
    if (logs.length === 0) {
      list.innerHTML = `<li class="empty-state">No recorded candidate evaluations yet.</li>`;
      return;
    }
    logs.slice(0, 5).forEach((log) => {
      const li = document.createElement("li");
      li.className = "history-item";
      li.innerHTML = `<span><strong>${log.candidate}</strong> (${log.roll}) - <em>${log.time}</em></span><span>Score: <strong>${log.score}/${log.total}</strong> (${log.percentage}%)</span>`;
      list.appendChild(li);
    });
  }

  renderQuestionBank() {
    const container = this.dom.bankListContainer;
    if (!container) return;

    const query = (this.dom.bankSearchInput?.value || "").trim().toLowerCase();
    const cat = this.dom.bankCategoryFilter?.value || "All";
    const sortBy = this.dom.bankSortSelect?.value || "newest";
    const diffRank = { Easy: 1, Medium: 2, Hard: 3 };

    let list = this.allQuestions.filter((q) => {
      const matchCat = cat === "All" || q.category === cat;
      const matchQuery = q.question.toLowerCase().includes(query) || q.answer.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    if (sortBy === "newest") list.sort((a, b) => (b.id || 0) - (a.id || 0));
    else if (sortBy === "oldest") list.sort((a, b) => (a.id || 0) - (b.id || 0));
    else if (sortBy === "difficulty") list.sort((a, b) => (diffRank[a.difficulty] || 2) - (diffRank[b.difficulty] || 2));

    container.innerHTML = "";
    if (list.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 20px;">No matching questions found.</p>`;
      return;
    }

    list.forEach((q) => {
      const row = document.createElement("div");
      row.className = "bank-item";
      row.innerHTML = `
        <div>
          <div style="display: flex; gap: 8px; margin-bottom: 6px;">
            <span class="cat-pill">${q.category}</span>
            <span class="diff-pill">${q.difficulty}</span>
          </div>
          <p style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">${q.question}</p>
          <small style="color: var(--correct); font-weight: 700;">✓ Correct Answer: ${q.answer}</small>
        </div>
        <button type="button" class="ghost-danger-btn" style="padding: 8px 12px;">Delete</button>
      `;
      row.querySelector("button").addEventListener("click", async () => {
        if (this.allQuestions.length <= 10) {
          this.showToast("Cannot delete below 10 minimum pool questions.", "error");
          return;
        }
        try {
          await fetch(`${API_BASE}/questions/${q.id}`, { method: "DELETE" });
        } catch (e) {}
        this.allQuestions = this.allQuestions.filter((item) => item.id !== q.id);
        this.saveQuestionsToStorage();
        this.renderQuestionBank();
        this.showToast("Question deleted from pool.", "info");
      });
      container.appendChild(row);
    });
  }

  async renderLeaderboardAndAudits() {
    const lbBody = this.dom.leaderboardTableBody;
    const audBody = this.dom.auditTableBody;

    try {
      const res = await fetch(`${API_BASE}/leaderboard`);
      if (res.ok) {
        const data = await res.json();
        if (lbBody && data.leaderboard) {
          lbBody.innerHTML = data.leaderboard
            .map((row, idx) => {
              const acc = Number(row.Avg_Accuracy || 0);
              return `
                <tr>
                  <td><strong>#${idx + 1}</strong></td>
                  <td>${row.UID}</td>
                  <td><strong>${row.Candidate_Name}</strong></td>
                  <td>${row.Best_Score ?? 0}/10</td>
                  <td>${acc}%</td>
                  <td><span class="q-status-badge ${acc >= 50 ? "pass" : "fail"}">${acc >= 50 ? "PASSED" : "NEEDS REVISION"}</span></td>
                </tr>`;
            })
            .join("");
        }
        if (audBody && data.auditLogs) {
          audBody.innerHTML = data.auditLogs
            .map((a) => `
              <tr>
                <td>#${a.log_id}</td>
                <td>${a.student_uid}</td>
                <td><code>${a.action_type}</code></td>
                <td>${a.remarks}</td>
                <td>${new Date(a.logged_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
              </tr>`)
            .join("");
        }
        return;
      }
    } catch (e) {}

    // LocalStorage Fallback
    let logs = [], audits = [];
    try {
      logs = JSON.parse(localStorage.getItem("quizmaster_candidate_logs")) || [];
      audits = JSON.parse(localStorage.getItem("quizmaster_audit_logs")) || [];
    } catch (e) {}

    if (lbBody) {
      const sorted = [...logs].sort((a, b) => b.score - a.score || b.percentage - a.percentage);
      lbBody.innerHTML = sorted
        .map((row, idx) => `
          <tr>
            <td><strong>#${idx + 1}</strong></td>
            <td>${row.roll}</td>
            <td><strong>${row.candidate}</strong></td>
            <td>${row.score}/${row.total}</td>
            <td>${row.percentage}%</td>
            <td><span class="q-status-badge ${row.percentage >= 50 ? "pass" : "fail"}">${row.percentage >= 50 ? "PASSED" : "NEEDS REVISION"}</span></td>
          </tr>`)
        .join("");
    }
    if (audBody) {
      audBody.innerHTML = audits
        .map((a) => `
          <tr>
            <td>#${a.logId}</td>
            <td>${a.uid}</td>
            <td><code>${a.action}</code></td>
            <td>${a.remarks}</td>
            <td>${a.time}</td>
          </tr>`)
        .join("");
    }
  }

  async fetchTriviaQuestions() {
    const { fetchApiBtn, apiSpinner } = this.dom;
    fetchApiBtn.disabled = true;
    apiSpinner.classList.remove("hidden");

    try {
      this.showToast("Fetching live tech questions from REST API...", "info");
      const res = await fetch("https://opentdb.com/api.php?amount=5&category=18&type=multiple");
      if (!res.ok) throw new Error("API request failed");
      const data = await res.json();

      if (data.results && data.results.length > 0) {
        const parser = new DOMParser();
        const incoming = data.results.map((q, idx) => {
          const decode = (str) => parser.parseFromString(str, "text/html").body.textContent;
          const cleanCorrect = decode(q.correct_answer);
          const cleanIncorrect = q.incorrect_answers.map(decode);
          return {
            id: Date.now() + idx,
            category: "Web APIs & Async",
            difficulty: q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1),
            question: decode(q.question),
            options: [...cleanIncorrect, cleanCorrect].sort(() => Math.random() - 0.5),
            answer: cleanCorrect
          };
        });

        this.allQuestions = [...incoming, ...this.allQuestions];
        this.saveQuestionsToStorage();
        this.showToast(`Imported ${incoming.length} online questions to pool!`, "success");
      }
    } catch (err) {
      this.showToast("Could not load external questions. Network offline.", "error");
    } finally {
      fetchApiBtn.disabled = false;
      apiSpinner.classList.add("hidden");
    }
  }

  async handleCustomQuestionSubmit(e) {
    e.preventDefault();
    const form = this.dom.addQuestionForm;
    const prompt = document.getElementById("newQuestion").value.trim();
    const category = document.getElementById("newCategory").value;
    const difficulty = document.getElementById("newDifficulty").value;

    const opt0 = document.getElementById("opt0").value.trim();
    const opt1 = document.getElementById("opt1").value.trim();
    const opt2 = document.getElementById("opt2").value.trim();
    const opt3 = document.getElementById("opt3").value.trim();
    const selectedCorrect = Number(form.querySelector('input[name="correctOpt"]:checked').value);
    const options = [opt0, opt1, opt2, opt3];

    if (prompt.length < 8) {
      this.showToast("Question prompt must have at least 8 characters.", "error");
      return;
    }
    if (options.some((o) => o.length === 0)) {
      this.showToast("Please provide all 4 option choices.", "error");
      return;
    }

    const newQuestion = {
      id: Date.now(),
      category,
      difficulty,
      question: prompt,
      options,
      answer: options[selectedCorrect]
    };

    try {
      const res = await fetch(`${API_BASE}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newQuestion)
      });
      if (res.ok) {
        const saved = await res.json();
        newQuestion.id = saved.id;
      }
    } catch (e) {}

    this.allQuestions.unshift(newQuestion);
    this.saveQuestionsToStorage();

    form.reset();
    this.toggleModal(false);
    this.renderQuestionBank();
    this.showToast("Question saved to MySQL & Active Pool!", "success");
  }

  toggleModal(isOpen) {
    if (isOpen) this.dom.customModal.classList.remove("hidden");
    else this.dom.customModal.classList.add("hidden");
  }

  toggleSound() {
    this.sfx.enabled = !this.sfx.enabled;
    this.dom.soundToggleBtn.textContent = this.sfx.enabled ? "🔊" : "🔇";
    this.showToast(this.sfx.enabled ? "Audio Feedback ON" : "Audio Feedback MUTED", "info");
  }

  toggleTheme() {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("quizmasterTheme", isDark ? "dark" : "light");
    this.dom.themeBtn.textContent = isDark ? "☀️" : "🌙";
  }

  loadTheme() {
    if (localStorage.getItem("quizmasterTheme") === "dark") {
      document.body.classList.add("dark");
      this.dom.themeBtn.textContent = "☀️";
    }
  }

  showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    this.dom.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  clearStorageData() {
    if (confirm("Reset local cache records?")) {
      localStorage.removeItem("quizmaster_all_questions_v2");
      localStorage.removeItem("quizmaster_candidate_logs");
      localStorage.removeItem("quizmaster_audit_logs");
      localStorage.removeItem("quizmaster_best_score");
      this.allQuestions = [...MASTER_QUESTIONS];
      this.seedInitialDbmsLogs();
      this.updatePoolBadge();
      this.switchScreen("start");
      this.renderHistory();
      this.showToast("Local cache reset.", "info");
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new QuizApp();
});

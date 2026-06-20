(() => {
  const LETTERS = ["A", "B", "C", "D"];

  // QUESTION_DATA est défini dans questions.js (chargé avant ce script)
  let QUESTION_BANK = QUESTION_DATA;
  let questionsLoaded = true;

  const KATEX_OPTIONS = {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "$", right: "$", display: false },
      { left: "\\(", right: "\\)", display: false },
      { left: "\\[", right: "\\]", display: true },
    ],
    throwOnError: false,
  };
  function renderMath(node) {
    if (node && window.renderMathInElement) {
      try { window.renderMathInElement(node, KATEX_OPTIONS); } catch (e) {}
    }
  }

  const state = {
    subject: "all",
    year: "all",
    count: 20,
    mode: "exam",
    quiz: [],
    page: 0,
    pageSelections: [],
    pageDone: [],
    answers: [],
    score: 0,
    maxScore: 0,
    timerSeconds: 0,
    timerHandle: null,
  };

  const el = {
    timer: document.getElementById("timer"),
    timerValue: document.getElementById("timer-value"),
    screenSetup: document.getElementById("screen-setup"),
    screenQuiz: document.getElementById("screen-quiz"),
    screenResults: document.getElementById("screen-results"),
    filterSubject: document.getElementById("filter-subject"),
    filterYear: document.getElementById("filter-year"),
    filterCount: document.getElementById("filter-count"),
    filterMode: document.getElementById("filter-mode"),
    matchCount: document.getElementById("match-count"),
    btnStart: document.getElementById("btn-start"),
    progressFill: document.getElementById("progress-fill"),
    pageIndex: document.getElementById("page-index"),
    pageTotal: document.getElementById("page-total"),
    pageRange: document.getElementById("page-range"),
    qTotal: document.getElementById("q-total"),
    runningScore: document.getElementById("running-score"),
    pageQuestions: document.getElementById("page-questions"),
    btnValidate: document.getElementById("btn-validate"),
    btnNext: document.getElementById("btn-next"),
    finalScore: document.getElementById("final-score"),
    finalMax: document.getElementById("final-max"),
    finalCorrect: document.getElementById("final-correct"),
    finalTotal: document.getElementById("final-total"),
    finalTimeRow: document.getElementById("final-time-row"),
    finalTime: document.getElementById("final-time"),
    finalAppraisal: document.getElementById("final-appraisal"),
    reviewList: document.getElementById("review-list"),
    btnRestart: document.getElementById("btn-restart"),
  };

  function matchingQuestions() {
    return QUESTION_BANK.filter(q => {
      const subjectOk = state.subject === "all" || q.subject === state.subject;
      const yearOk = state.year === "all" || String(q.year) === state.year;
      return subjectOk && yearOk;
    });
  }

  function refreshMatchCount() {
    const n = matchingQuestions().length;
    el.matchCount.textContent = n;
    el.btnStart.disabled = n === 0;
  }

  function wireChipGroup(container, onChange) {
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      [...container.children].forEach(c => c.classList.remove("active"));
      btn.classList.add("active");
      onChange(btn.dataset.value);
    });
  }

  wireChipGroup(el.filterSubject, (v) => { state.subject = v; refreshMatchCount(); });
  wireChipGroup(el.filterYear, (v) => { state.year = v; refreshMatchCount(); });
  wireChipGroup(el.filterCount, (v) => { state.count = v; });
  wireChipGroup(el.filterMode, (v) => { state.mode = v; });

  refreshMatchCount();

  el.btnStart.addEventListener("click", () => {
    const pool = shuffle(matchingQuestions());
    const n = state.count === "all" ? pool.length : Math.min(parseInt(state.count, 10), pool.length);
    state.quiz = pool.slice(0, n);
    state.page = 0;
    state.pageSelections = [];
    state.pageDone = [];
    state.answers = [];
    state.score = 0;
    state.maxScore = state.quiz.reduce((acc, q) => acc + q.points, 0);
    state.timerSeconds = 0;
    showScreen("quiz");
    renderPage();
    if (state.mode === "exam") {
      el.timer.classList.remove("hidden");
      startTimer();
    } else {
      el.timer.classList.add("hidden");
      stopTimer();
    }
  });

  function startTimer() {
    stopTimer();
    el.timerValue.textContent = formatTime(state.timerSeconds);
    state.timerHandle = setInterval(() => {
      state.timerSeconds++;
      el.timerValue.textContent = formatTime(state.timerSeconds);
    }, 1000);
  }
  function stopTimer() {
    if (state.timerHandle) { clearInterval(state.timerHandle); state.timerHandle = null; }
  }
  function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const s = (totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  const PAGE_SIZE = 10;
  function totalPages() { return Math.ceil(state.quiz.length / PAGE_SIZE) || 1; }

  function renderPage() {
    const start = state.page * PAGE_SIZE;
    const pageQuestions = state.quiz.slice(start, start + PAGE_SIZE);
    state.pageSelections = pageQuestions.map(() => null);
    state.pageDone = pageQuestions.map(() => false);
    el.pageIndex.textContent = state.page + 1;
    el.pageTotal.textContent = totalPages();
    el.pageRange.textContent = `${start + 1}–${start + pageQuestions.length}`;
    el.qTotal.textContent = state.quiz.length;
    el.runningScore.textContent = round1(state.score);
    el.progressFill.style.width = `${(start / state.quiz.length) * 100}%`;
    el.pageQuestions.innerHTML = "";
    pageQuestions.forEach((q, i) => el.pageQuestions.appendChild(buildQuestionCard(q, i, start)));
    el.btnValidate.classList.add("hidden");
    el.btnNext.classList.add("hidden");
    renderMath(el.pageQuestions);
  }

  function buildQuestionCard(q, i, start) {
    const card = document.createElement("div");
    card.className = "question-card";
    const meta = document.createElement("div");
    meta.className = "q-meta";
    meta.innerHTML = `
      <span class="badge">${escapeHtml(q.subject)}</span>
      <span class="badge badge-muted">${escapeHtml(`${q.year} — ${q.session}`)}</span>
      <span class="badge badge-accent">${escapeHtml(q.theme)}</span>
      <span class="q-number">Question ${start + i + 1}</span>
    `;
    card.appendChild(meta);
    const h2 = document.createElement("h2");
    h2.className = "q-text";
    h2.textContent = q.question;
    card.appendChild(h2);
    if (q.image) {
      const img = document.createElement("img");
      img.className = "q-figure";
      img.src = q.image;
      img.alt = "Figure";
      card.appendChild(img);
    }
    const opts = document.createElement("div");
    opts.className = "options";
    q.options.forEach((opt, oi) => {
      const div = document.createElement("div");
      div.className = "option";
      div.dataset.index = oi;
      div.innerHTML = `<span class="opt-letter">${LETTERS[oi] || (oi+1)}</span><span class="opt-text">${escapeHtml(opt)}</span>`;
      div.addEventListener("click", () => selectPageOption(i, oi, opts));
      opts.appendChild(div);
    });
    card.appendChild(opts);
    const btn = document.createElement("button");
    btn.className = "btn-primary btn-validate-q";
    btn.textContent = "Valider";
    btn.disabled = true;
    btn.addEventListener("click", () => validateQuestion(q, i, start, card));
    card.appendChild(btn);
    const feedback = document.createElement("div");
    feedback.className = "feedback hidden";
    card.appendChild(feedback);
    return card;
  }

  function selectPageOption(qi, oi, optsContainer) {
    if (state.pageDone[qi]) return;
    state.pageSelections[qi] = oi;
    [...optsContainer.children].forEach((opt, idx) => opt.classList.toggle("selected", idx === oi));
    const card = optsContainer.closest(".question-card");
    const btn = card && card.querySelector(".btn-validate-q");
    if (btn) btn.disabled = false;
  }

  function validateQuestion(q, i, start, card) {
    const selected = state.pageSelections[i];
    if (state.pageDone[i] || selected === null) return;
    state.pageDone[i] = true;
    const correct = selected === q.answer;
    if (correct) state.score += q.points;
    else state.score -= q.penalty;
    state.answers[start + i] = { question: q, selectedIndex: selected, correct };
    const optsContainer = card.querySelector(".options");
    [...optsContainer.children].forEach((opt, idx) => {
      opt.classList.add("disabled");
      if (idx === q.answer) opt.classList.add("correct");
      else if (idx === selected) opt.classList.add("incorrect");
    });
    card.querySelector(".btn-validate-q").classList.add("hidden");
    const feedback = card.querySelector(".feedback");
    feedback.classList.remove("hidden");
    feedback.classList.toggle("ok", correct);
    feedback.classList.toggle("ko", !correct);
    const verdictText = correct
      ? `✓ Correct ! (+${round1(q.points)} pt${q.points > 1 ? "s" : ""})`
      : `✗ Incorrect — la bonne réponse est ${LETTERS[q.answer]}. (-${round1(q.penalty)} pt${q.penalty !== 1 ? "s" : ""})`;
    feedback.innerHTML = `<div class="feedback-verdict">${escapeHtml(verdictText)}</div>` +
      (q.explanation
        ? `<div class="feedback-explanation"><strong>💡 Correction &amp; technique d'élimination :</strong><br>${escapeHtml(q.explanation).replace(/\n/g, "<br>")}</div>`
        : "");
    renderMath(feedback);
    el.runningScore.textContent = round1(state.score);
    if (state.pageDone.every(Boolean)) {
      el.btnNext.classList.remove("hidden");
      el.btnNext.textContent = (state.page === totalPages() - 1) ? "Voir les résultats →" : "Page suivante →";
    }
  }

  el.btnNext.addEventListener("click", () => {
    if (state.page < totalPages() - 1) {
      state.page++;
      renderPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      finishQuiz();
    }
  });

  function finishQuiz() {
    stopTimer();
    el.progressFill.style.width = `100%`;
    showScreen("results");
    renderResults();
  }

  function renderResults() {
    const correctCount = state.answers.filter(a => a.correct).length;
    const total = state.answers.length;
    const pct = state.maxScore > 0 ? (state.score / state.maxScore) * 100 : 0;
    el.finalScore.textContent = round1(state.score);
    el.finalMax.textContent = round1(state.maxScore);
    el.finalCorrect.textContent = correctCount;
    el.finalTotal.textContent = total;
    if (state.mode === "exam") {
      el.finalTimeRow.classList.remove("hidden");
      el.finalTime.textContent = formatTime(state.timerSeconds);
    } else {
      el.finalTimeRow.classList.add("hidden");
    }
    let appraisal;
    if (pct >= 80) appraisal = "Excellent niveau — tu es prêt(e) pour le concours ! 🏆";
    else if (pct >= 60) appraisal = "Bon niveau — continue à t'entraîner sur tes points faibles. 💪";
    else if (pct >= 40) appraisal = "Niveau correct — revois les thèmes ratés et refais une session. 📘";
    else appraisal = "Encore du travail — reprends les corrigés et réessaie. Persévère ! 🔁";
    el.finalAppraisal.textContent = appraisal;
    el.reviewList.innerHTML = "";
    state.answers.forEach((a, i) => {
      const q = a.question;
      const item = document.createElement("div");
      item.className = "review-item " + (a.correct ? "correct" : "incorrect");
      const yourAnswerText = a.selectedIndex !== null
        ? `${LETTERS[a.selectedIndex]} — ${q.options[a.selectedIndex]}`
        : "(aucune réponse)";
      const correctAnswerText = `${LETTERS[q.answer]} — ${q.options[q.answer]}`;
      item.innerHTML = `
        <div class="review-q">${i + 1}. ${escapeHtml(q.question)}</div>
        <div class="review-row"><span class="lbl">${q.subject} · ${q.year} · ${escapeHtml(q.theme)}</span></div>
        <div class="review-row your-answer ${a.correct ? "right" : "wrong"}">Ta réponse : ${escapeHtml(yourAnswerText)}</div>
        ${a.correct ? "" : `<div class="review-row correct-answer">Bonne réponse : ${escapeHtml(correctAnswerText)}</div>`}
        ${q.explanation ? `<div class="review-row explanation"><strong>💡 Technique d'élimination :</strong><br>${escapeHtml(q.explanation).replace(/\n/g, "<br>")}</div>` : ""}
      `;
      el.reviewList.appendChild(item);
    });
    renderMath(el.reviewList);
  }

  el.btnRestart.addEventListener("click", () => {
    showScreen("setup");
    el.timer.classList.add("hidden");
  });

  function showScreen(name) {
    el.screenSetup.classList.toggle("hidden", name !== "setup");
    el.screenQuiz.classList.toggle("hidden", name !== "quiz");
    el.screenResults.classList.toggle("hidden", name !== "results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
  function round1(n) { return Math.round(n * 10) / 10; }
  function shuffle(array) {
    const a = array.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
})();

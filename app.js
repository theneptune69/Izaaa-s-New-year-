/* ============================================================
   Happy New Year 2027, Izabelle — vanilla JS
   Every visit starts fresh: no saved answers, no stuck screens.
   ============================================================ */

(function () {
  "use strict";

  var TOTAL_PAGES = 7;

  /* ---------- fresh state on every visit ---------- */
  function clearOldState() {
    try {
      sessionStorage.clear();
      localStorage.removeItem("izaa-ny2027");
      localStorage.removeItem("izaa-ny2027-answers");
      localStorage.removeItem("izaa-ny2027-page");
      localStorage.clear();
    } catch (e) { /* storage blocked — fresh anyway since we keep no state */ }
  }

  /* ---------- page router ---------- */
  var pages = [];
  for (var p = 0; p < TOTAL_PAGES; p++) pages.push(document.getElementById("page-" + p));

  var currentPage = 0;

  function goTo(n) {
    if (n < 0 || n >= TOTAL_PAGES) n = 0;
    currentPage = n;
    for (var i = 0; i < pages.length; i++) {
      var page = pages[i];
      if (!page) continue;
      var active = i === n;
      page.classList.toggle("is-active", active);
      page.hidden = !active;
    }
    window.scrollTo(0, 0);
  }

  /* bfcache restore (mobile back/forward): force a clean reload */
  window.addEventListener("pageshow", function (ev) {
    if (ev.persisted) {
      window.location.reload();
      return;
    }
    /* even on a normal show, make sure exactly one page is active */
    goTo(currentPage);
  });

  /* generic navigation buttons */
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-goto]");
    if (btn) goTo(parseInt(btn.getAttribute("data-goto"), 10));
  });

  /* ---------- canvas sparkles ---------- */
  var canvas = document.getElementById("sparkle-canvas");
  var ctx = canvas.getContext("2d");
  var sparkles = [];
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resizeCanvas() {
    canvas.width = window.innerWidth * DPR;
    canvas.height = window.innerHeight * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function makeSparkle(burst, x, y) {
    var golds = ["#D9B866", "#C9A461", "#B08948", "#E3C88C"];
    return {
      x: burst ? x : Math.random() * window.innerWidth,
      y: burst ? y : Math.random() * window.innerHeight,
      r: burst ? 1.5 + Math.random() * 2.5 : 0.8 + Math.random() * 1.8,
      vy: burst ? -(1 + Math.random() * 2.5) : -(0.08 + Math.random() * 0.25),
      vx: burst ? (Math.random() - 0.5) * 2 : (Math.random() - 0.5) * 0.12,
      life: burst ? 60 + Math.random() * 40 : Infinity,
      age: 0,
      color: golds[(Math.random() * golds.length) | 0],
      star: Math.random() < 0.3
    };
  }

  function seedAmbient() {
    sparkles.length = 0;
    var count = window.innerWidth < 600 ? 22 : 38;
    for (var i = 0; i < count; i++) sparkles.push(makeSparkle(false));
  }

  function drawStar(x, y, r, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < 4; i++) {
      var a = (Math.PI / 2) * i;
      var a2 = a + Math.PI / 4;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a2) * r * 0.32, y + Math.sin(a2) * r * 0.32);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = sparkles.length - 1; i >= 0; i--) {
      var s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.age++;
      if (s.life !== Infinity && s.age > s.life) { sparkles.splice(i, 1); continue; }
      if (s.y < -12) { s.y = window.innerHeight + 12; s.x = Math.random() * window.innerWidth; }
      var tw = 0.5 + 0.5 * Math.sin(s.age * 0.08 + i);
      var alpha = s.life === Infinity ? 0.25 + tw * 0.45 : 1 - s.age / s.life;
      if (s.star) {
        drawStar(s.x, s.y, s.r * 2.2, s.color, Math.max(alpha, 0.05));
      } else {
        ctx.globalAlpha = Math.max(alpha, 0.05);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    /* keep ambient density */
    var target = window.innerWidth < 600 ? 22 : 38;
    if (!reduceMotion && sparkles.filter(function (s) { return s.life === Infinity; }).length < target) {
      sparkles.push(makeSparkle(false));
    }
    requestAnimationFrame(tick);
  }

  function burst(x, y, n) {
    if (reduceMotion) return;
    for (var i = 0; i < (n || 26); i++) sparkles.push(makeSparkle(true, x, y));
  }

  window.addEventListener("resize", function () {
    resizeCanvas();
    seedAmbient();
  });

  resizeCanvas();
  seedAmbient();
  if (!reduceMotion) requestAnimationFrame(tick);

  function burstFromElement(el) {
    var r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 30);
  }

  /* ---------- music player ---------- */
  var song = document.getElementById("song");
  var musicBtns = [document.getElementById("btn-music"), document.getElementById("btn-music-2")];
  var songMissing = false;

  song.addEventListener("error", function () {
    songMissing = true;
    updateMusicButtons(false);
    var hint = document.getElementById("player-hint");
    if (hint) hint.textContent = "add izaa-new-year.mp3 beside this page to enable the song";
  });

  function updateMusicButtons(playing) {
    musicBtns.forEach(function (b) {
      if (!b) return;
      b.setAttribute("aria-pressed", playing ? "true" : "false");
      var label = b.querySelector(".music-label");
      if (label) label.textContent = playing ? "Pause our song" : "Play our song";
    });
  }

  function toggleMusic() {
    if (songMissing) return;
    if (song.paused) {
      var p = song.play();
      if (p && p.catch) p.catch(function () { /* autoplay/file missing — stay graceful */ });
    } else {
      song.pause();
    }
  }

  song.addEventListener("play", function () { updateMusicButtons(true); });
  song.addEventListener("pause", function () { updateMusicButtons(false); });

  musicBtns.forEach(function (b) {
    if (b) b.addEventListener("click", toggleMusic);
  });

  /* ---------- page 0 → 1 ---------- */
  document.getElementById("btn-start").addEventListener("click", function () {
    burstFromElement(this);
    goTo(1);
  });

  /* ---------- page 1: wax seal ---------- */
  var waxSeal = document.getElementById("btn-wax-seal");

  waxSeal.addEventListener("click", function () {
    if (waxSeal.classList.contains("opening")) return;
    waxSeal.classList.add("opening");
    var rect = waxSeal.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 40);
    setTimeout(function () { goTo(2); }, 620);
  });

  /* ---------- page 2: gift boxes ---------- */
  var boxTargets = { 1: 3, 2: 4, 3: 5, 4: 6 };
  var unlocked = {};

  function markUnlocked(n) {
    unlocked[n] = true;
    var card = document.getElementById("box-" + n);
    if (card) {
      card.classList.add("unlocked");
      card.setAttribute("aria-expanded", "true");
      var state = card.querySelector(".box-state");
      if (state) state.innerHTML = "Unlocked &#10024;";
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll(".box-card"), function (card) {
    card.addEventListener("click", function () {
      var n = parseInt(card.getAttribute("data-unlock"), 10);
      goTo(boxTargets[n]);
    });
  });

  /* ---------- box 1: pocket-watch gate ---------- */
  var form1 = document.getElementById("form-1");
  var answer1 = document.getElementById("answer-1");

  function unlockBox1(answer) {
    var echo = document.getElementById("reward-1-echo");
    echo.textContent = answer
      ? "You said: \u201C" + answer + "\u201D \u2014 noted, sealed, and already planned."
      : "Consider it done \u2014 the very first thing, before anything else.";
    document.getElementById("gate-1").classList.add("hidden");
    document.getElementById("reward-1").classList.remove("hidden");
    markUnlocked(1);
    window.scrollTo(0, 0);
    var watch = document.querySelector("#reward-1 .watch-keepsake");
    if (watch) burstFromElement(watch);
  }

  Array.prototype.forEach.call(document.querySelectorAll("#gate-1 .choice"), function (c) {
    c.addEventListener("click", function () { unlockBox1(c.getAttribute("data-choice")); });
  });

  form1.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var val = answer1.value.trim();
    if (!val) { answer1.focus(); return; }
    unlockBox1(val.slice(0, 140));
  });

  /* ---------- box 2: owl-post gate + reason deck ---------- */
  var reasons = [
    "The way your voice turns a bad day into a good one, even through a phone speaker.",
    "You remember the tiny things I mention once \u2014 and bring them back like treasure.",
    "Falling asleep on call with you feels safer than any place I've ever been.",
    "You laugh at my worst jokes like I'm the funniest person alive.",
    "The way you say my name when you're sleepy.",
    "You make me want to be a better man, every single day.",
    "Even from far away, you never let me feel alone.",
    "Your good-morning texts are the first light of my day.",
    "You believe in my dreams louder than my doubts ever could.",
    "Somehow, you feel like home from a thousand miles away."
  ];

  var reasonIndex = 0;
  var reasonCard = document.getElementById("reason-card");

  function renderReason(animate) {
    var count = document.getElementById("reason-count");
    var text = document.getElementById("reason-text");
    var dots = document.getElementById("deck-dots");
    count.textContent = "Reason " + (reasonIndex + 1) + " of " + reasons.length;
    text.textContent = reasons[reasonIndex];
    dots.innerHTML = "";
    for (var i = 0; i < reasons.length; i++) {
      var dot = document.createElement("span");
      if (i === reasonIndex) dot.className = "on";
      dots.appendChild(dot);
    }
    if (animate) {
      reasonCard.classList.remove("flipping");
      void reasonCard.offsetWidth;
      reasonCard.classList.add("flipping");
    }
    var nextBtn = document.getElementById("btn-next-reason");
    nextBtn.textContent = reasonIndex === reasons.length - 1 ? "Start Over" : "Next Reason";
  }

  document.getElementById("btn-next-reason").addEventListener("click", function () {
    reasonIndex = (reasonIndex + 1) % reasons.length;
    renderReason(true);
  });

  Array.prototype.forEach.call(document.querySelectorAll("#gate-2 .choice"), function (c) {
    c.addEventListener("click", function () {
      var pick = c.getAttribute("data-choice");
      var lede = document.getElementById("deck-lede");
      if (pick === "you") lede.textContent = "Correct answer, sweet pup. Here's proof it's mutual \u2014 tap through every card.";
      else if (pick === "me") lede.textContent = "Wrong, and I'll fight you on it \u2014 but here's what I miss. Tap through every card.";
      else lede.textContent = "Fine, it's a tie \u2014 so here's a card for every mile. Tap through them all.";
      document.getElementById("gate-2").classList.add("hidden");
      document.getElementById("reward-2").classList.remove("hidden");
      markUnlocked(2);
      reasonIndex = 0;
      renderReason(false);
      window.scrollTo(0, 0);
    });
  });

  /* ---------- box 3: reflection quiz ---------- */
  var quiz = [
    {
      label: "Reflection 1 of 4",
      question: "What is one thing you're proud of surviving or achieving this past year?",
      choices: []
    },
    {
      label: "Reflection 2 of 4",
      question: "What's one habit or worry you want to leave behind in 2026?",
      choices: []
    },
    {
      label: "Reflection 3 of 4",
      question: "What's a dream or a place you want us to experience together first?",
      choices: []
    },
    {
      label: "Reflection 4 of 4",
      question: "And your ideal cozy date night with me?",
      choices: ["Wonderland tea party for two", "Harry Potter marathon & snacks", "Stargazing under one blanket"]
    }
  ];

  var quizAnswers = ["", "", "", ""];
  var quizStep = 0;

  var quizProgress = document.getElementById("quiz-progress");
  var quizStepLabel = document.getElementById("quiz-step-label");
  var quizQuestion = document.getElementById("quiz-question");
  var quizAnswerField = document.getElementById("quiz-answer");
  var quizChoicesWrap = document.getElementById("quiz-choices");
  var quizBackBtn = document.getElementById("btn-quiz-back");
  var quizNextBtn = document.getElementById("btn-quiz-next");

  function renderQuizStep() {
    var q = quiz[quizStep];
    quizProgress.innerHTML = "";
    for (var i = 0; i < quiz.length; i++) {
      var seg = document.createElement("span");
      if (i < quizStep) seg.className = "done";
      quizProgress.appendChild(seg);
    }
    quizStepLabel.textContent = q.label;
    quizQuestion.textContent = q.question;
    quizAnswerField.value = quizAnswers[quizStep];

    quizChoicesWrap.innerHTML = "";
    Array.prototype.forEach.call(q.choices, function (choice) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.textContent = choice;
      if (quizAnswers[quizStep] === choice) b.style.borderColor = "var(--teal)";
      b.addEventListener("click", function () {
        quizAnswers[quizStep] = choice;
        quizAnswerField.value = "";
        advanceQuiz();
      });
      quizChoicesWrap.appendChild(b);
    });

    quizBackBtn.hidden = quizStep === 0;
    quizNextBtn.textContent = quizStep === quiz.length - 1 ? "Reveal My Vibe" : "Next \u2192";
  }

  function advanceQuiz() {
    if (quizStep < quiz.length - 1) {
      quizStep++;
      renderQuizStep();
    } else {
      showVibe();
    }
  }

  document.getElementById("quiz-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var typed = quizAnswerField.value.trim();
    if (typed) quizAnswers[quizStep] = typed.slice(0, 300);
    if (!quizAnswers[quizStep]) {
      quizAnswerField.focus();
      return;
    }
    advanceQuiz();
  });

  quizBackBtn.addEventListener("click", function () {
    if (quizStep > 0) {
      quizStep--;
      renderQuizStep();
    }
  });

  quizAnswerField.addEventListener("input", function () {
    quizAnswers[quizStep] = quizAnswerField.value;
  });

  function fallback(v, s) {
    return v && v.trim() ? v.trim() : s;
  }

  function showVibe() {
    var list = document.getElementById("vibe-list");
    var items = [
      { h: "Proud of", t: fallback(quizAnswers[0], "Everything you carried this year \u2014 quietly, bravely, beautifully.") },
      { h: "Leaving in 2026", t: fallback(quizAnswers[1], "Every worry that ever made you feel small.") },
      { h: "First together-dream", t: fallback(quizAnswers[2], "Wherever we go, we go together.") },
      { h: "Cozy date night", t: fallback(quizAnswers[3], "Any night, as long as it's us.") }
    ];
    list.innerHTML = "";
    items.forEach(function (it) {
      var li = document.createElement("li");
      var b = document.createElement("strong");
      b.textContent = it.h;
      li.appendChild(b);
      li.appendChild(document.createTextNode(it.t));
      list.appendChild(li);
    });

    var epilogue = document.getElementById("vibe-epilogue");
    var cozy = (quizAnswers[3] || "").toLowerCase();
    if (cozy.indexOf("tea") > -1) epilogue.textContent = "A Wonderland tea party it is \u2014 two cups, no closing time, and me hoping the clock never strikes.";
    else if (cozy.indexOf("potter") > -1 || cozy.indexOf("movie") > -1 || cozy.indexOf("marathon") > -1) epilogue.textContent = "A Harry Potter marathon it is \u2014 you, me, one blanket, and every house elf jealous of our snacks.";
    else if (cozy.indexOf("star") > -1) epilogue.textContent = "Stargazing it is \u2014 I'll hold the blanket, you hold my hand, and we'll let the sky do the talking.";
    else epilogue.textContent = "Whatever your vibe is, 2027's version of me is already there, saving you the seat.";

    document.getElementById("quiz-wrap").classList.add("hidden");
    document.getElementById("vibe-result").classList.remove("hidden");
    markUnlocked(3);
    window.scrollTo(0, 0);
    burstFromElement(document.getElementById("vibe-result"));
  }

  /* ---------- box 4: resolutions & finale ---------- */
  var resolutions = [
    { title: "Honest communication", body: "We say what we feel, even when it's hard \u2014 no guessing games across the miles." },
    { title: "Protect each other's peace", body: "We guard each other's rest, hearts, and calm like they're our own." },
    { title: "Never sleep upset", body: "However late it gets, we make things right before the day ends." },
    { title: "Celebrate small wins", body: "Every little victory gets its confetti, even from far away." },
    { title: "Count down to closing the distance", body: "Every day in 2027 brings us one day closer to no more goodbyes at doors and screens." }
  ];

  var checkedResolutions = [];
  var resolutionList = document.getElementById("resolution-list");

  function renderResolutions() {
    resolutionList.innerHTML = "";
    resolutions.forEach(function (res, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "resolution-item" + (checkedResolutions.indexOf(i) > -1 ? " checked" : "");
      btn.setAttribute("aria-pressed", checkedResolutions.indexOf(i) > -1 ? "true" : "false");

      var check = document.createElement("span");
      check.className = "resolution-check";
      check.innerHTML = "&#10003;";
      check.setAttribute("aria-hidden", "true");

      var text = document.createElement("span");
      text.className = "resolution-text";
      var b = document.createElement("b");
      b.textContent = res.title;
      var span = document.createElement("span");
      span.textContent = res.body;
      text.appendChild(b);
      text.appendChild(span);

      btn.appendChild(check);
      btn.appendChild(text);

      btn.addEventListener("click", function () {
        if (checkedResolutions.indexOf(i) === -1) {
          checkedResolutions.push(i);
          renderResolutions();
          var r = btn.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + 20, 16);
          if (checkedResolutions.length === resolutions.length) {
            setTimeout(showFinale, 550);
          }
        }
      });

      resolutionList.appendChild(btn);
    });
  }

  function showFinale() {
    document.getElementById("finale").classList.remove("hidden");
    markUnlocked(4);
    window.scrollTo(0, 0);
    burst(window.innerWidth / 2, window.innerHeight * 0.4, 50);
    if (!songMissing && song.paused) {
      var p = song.play();
      if (p && p.catch) p.catch(function () { /* user can tap the button instead */ });
    }
  }

  document.getElementById("btn-replay").addEventListener("click", function () {
    resetEverything();
    goTo(0);
  });

  /* ---------- full clean reset ---------- */
  function resetEverything() {
    clearOldState();
    unlocked = {};
    Array.prototype.forEach.call(document.querySelectorAll(".box-card"), function (card) {
      card.classList.remove("unlocked");
      card.setAttribute("aria-expanded", "false");
      var state = card.querySelector(".box-state");
      if (state) state.innerHTML = "Locked &mdash; answer to open";
    });

    document.getElementById("gate-1").classList.remove("hidden");
    document.getElementById("reward-1").classList.add("hidden");
    answer1.value = "";

    document.getElementById("gate-2").classList.remove("hidden");
    document.getElementById("reward-2").classList.add("hidden");
    reasonIndex = 0;

    quizAnswers = ["", "", "", ""];
    quizStep = 0;
    document.getElementById("quiz-wrap").classList.remove("hidden");
    document.getElementById("vibe-result").classList.add("hidden");
    renderQuizStep();

    checkedResolutions = [];
    renderResolutions();
    document.getElementById("finale").classList.add("hidden");

    if (!song.paused) song.pause();
    try { song.currentTime = 0; } catch (e) { /* not loaded yet */ }

    var seal = document.getElementById("btn-wax-seal");
    seal.classList.remove("opening");
  }

  /* ---------- boot ---------- */
  clearOldState();
  goTo(0);
  renderQuizStep();
  renderResolutions();
})();

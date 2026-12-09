
/* =========================================================
   STUDYHUB — COMPLETE FRONTEND JAVASCRIPT
   Design: Neural Dimension (Experiment 02)
   ========================================================= */

"use strict";

/* ===================== 1. HELPERS ===================== */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

const wait = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function storageGet(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Storage unavailable:", error);
  }
}

/* ===================== 2. TOAST ===================== */

function showToast(message, type = "info") {
  let container = $("#toastContainer");

  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.style.cssText = `
      position:fixed;
      right:20px;
      bottom:20px;
      z-index:99999;
      display:grid;
      gap:10px;
      max-width:calc(100vw - 40px);
    `;
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");

  toast.textContent = message;
  toast.style.cssText = `
    padding:14px 18px;
    border-radius:12px;
    color:white;
    background:#171b35;
    border:1px solid rgba(130,120,255,.4);
    box-shadow:0 8px 30px rgba(0,0,0,.3);
    font-size:14px;
    animation:studyToastIn .3s ease;
  `;

  if (type === "success") {
    toast.style.borderColor = "#35d6a0";
  }

  if (type === "error") {
    toast.style.borderColor = "#ff6b78";
  }

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

const toastStyle = document.createElement("style");
toastStyle.textContent = `
@keyframes studyToastIn {
  from { opacity:0; transform:translateY(12px); }
  to { opacity:1; transform:translateY(0); }
}
`;
document.head.appendChild(toastStyle);

/* ===================== 3. PAGE LOADER ===================== */

window.addEventListener("load", async () => {
  await wait(500);

  const loader = $("#pageLoader");

  if (loader) {
    loader.classList.add("loaded");
    loader.style.opacity = "0";
    loader.style.pointerEvents = "none";

    setTimeout(() => loader.remove(), 700);
  }
});

/* ===================== 4. PARTICLE BACKGROUND ===================== */

function initParticles() {
  const canvas = $("#particles");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];

  const mouse = {
    x: null,
    y: null
  };

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(
      120,
      Math.max(35, Math.floor(width / 12))
    );

    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - .5) * .5,
      vy: (Math.random() - .5) * .5,
      radius: Math.random() * 1.8 + .5,
      alpha: Math.random() * .6 + .2
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!reducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
      }

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 110 && distance > 0) {
          const force = (110 - distance) / 110;
          p.x += (dx / distance) * force * 1.5;
          p.y += (dy / distance) * force * 1.5;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(190,205,255,${p.alpha})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const other = particles[j];
        const dx = p.x - other.x;
        const dy = p.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 90) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(other.x, other.y);
          ctx.strokeStyle =
            `rgba(120,130,255,${(1 - distance / 90) * .12})`;
          ctx.lineWidth = .6;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);

  window.addEventListener("mousemove", event => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  });

  window.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  resize();
  draw();
}

/* ===================== 5. CURSOR GLOW ===================== */

function initCursorGlow() {
  const glow = $(".cursor-glow");
  if (!glow) return;

  if (window.matchMedia("(pointer: coarse)").matches) {
    glow.style.display = "none";
    return;
  }

  window.addEventListener("mousemove", event => {
    glow.style.left = event.clientX + "px";
    glow.style.top = event.clientY + "px";
    glow.style.opacity = "1";
  });

  document.addEventListener("mouseleave", () => {
    glow.style.opacity = "0";
  });
}

/* ===================== 6. MOBILE NAVIGATION ===================== */

function initNavigation() {
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("active");

      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    $$("a", navLinks).forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const sections = $$("main section[id], section[id]");
  const links = $$("#navLinks a[href^='#']");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(link => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        }
      });
    }, {
      rootMargin: "-30% 0px -60% 0px"
    });

    sections.forEach(section => observer.observe(section));
  }

  $$('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = $(link.getAttribute("href"));

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });
}

/* ===================== 7. SCROLL REVEAL ===================== */

function initReveal() {
  const elements = $$(".reveal");

  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach(el => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: .12
  });

  elements.forEach(el => observer.observe(el));
}

/* ===================== 8. MODALS ===================== */

function openModal(content) {
  const overlay = $("#modalOverlay");
  const body = $("#modalBody");

  if (!overlay || !body) {
    showToast("Modal section HTML में उपलब्ध नहीं है।", "error");
    return;
  }

  body.innerHTML = content;
  overlay.classList.add("active");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const overlay = $("#modalOverlay");

  if (overlay) {
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
  }

  document.body.style.overflow = "";
}

function initModals() {
  $("#modalClose")?.addEventListener("click", closeModal);

  $("#modalOverlay")?.addEventListener("click", event => {
    if (event.target.id === "modalOverlay") closeModal();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeModal();
      closeExam();
      closeAI();
    }
  });
}

/* ===================== 9. LOGIN / SIGNUP DEMO ===================== */

function initAuthenticationUI() {
  $$("[data-open-login]").forEach(button => {
    button.addEventListener("click", () => {
      openModal(`
        <div class="auth-modal">
          <h2>Welcome Back</h2>
          <p>Login to your StudyHub account</p>

          <form id="loginForm">
            <label>Email Address</label>
            <input type="email" name="email"
              placeholder="Enter your email" required>

            <label>Password</label>
            <input type="password" name="password"
              placeholder="Enter your password" required>

            <button type="submit">Login</button>
          </form>

          <p>Authentication backend अभी connect नहीं है।</p>
        </div>
      `);

      $("#loginForm")?.addEventListener("submit", event => {
        event.preventDefault();
        showToast("Login के लिए Firebase Authentication connect करना होगा।");
      });
    });
  });

  $$("[data-open-signup]").forEach(button => {
    button.addEventListener("click", () => {
      openModal(`
        <div class="auth-modal">
          <h2>Create Account</h2>
          <p>Join StudyHub and start learning</p>

          <form id="signupForm">
            <label>Full Name</label>
            <input name="name" placeholder="Your name" required>

            <label>Email Address</label>
            <input type="email" name="email"
              placeholder="Your email" required>

            <label>Password</label>
            <input type="password" name="password"
              minlength="8" placeholder="Create password" required>

            <button type="submit">Create Account</button>
          </form>

          <p>Account creation के लिए backend अभी connect नहीं है।</p>
        </div>
      `);

      $("#signupForm")?.addEventListener("submit", event => {
        event.preventDefault();
        showToast("Signup के लिए Firebase Authentication connect करना होगा।");
      });
    });
  });
}

/* ===================== 10. COURSE EXPLORER ===================== */

function initCourseExplorer() {
  const courseSelect = $("#courseSelect");
  const branchSelect = $("#branchSelect");
  const semesterSelect = $("#semesterSelect");
  const exploreButton = $("#exploreCourse");
  const result = $("#explorerResult");

  if (!courseSelect || !branchSelect) return;

  const courses = {
    diploma: [
      "Computer Science",
      "Mechanical Engineering",
      "Civil Engineering",
      "Electrical Engineering",
      "Electronics Engineering"
    ],
    btech: [
      "Computer Science",
      "Information Technology",
      "Mechanical Engineering",
      "Civil Engineering",
      "Electrical Engineering"
    ],
    bca: [
      "Computer Applications"
    ],
    bsc: [
      "Mathematics",
      "Physics",
      "Chemistry",
      "Computer Science"
    ]
  };

  function updateBranches() {
    const selected = courseSelect.value;
    const branches = courses[selected] || [];

    branchSelect.innerHTML =
      '<option value="">Select Branch</option>';

    branches.forEach(branch => {
      const option = document.createElement("option");
      option.value = branch;
      option.textContent = branch;
      branchSelect.appendChild(option);
    });
  }

  courseSelect.addEventListener("change", updateBranches);

  if (semesterSelect) {
    semesterSelect.innerHTML =
      '<option value="">Select Semester</option>';

    for (let i = 1; i <= 8; i++) {
      const option = document.createElement("option");
      option.value = i;
      option.textContent = `Semester ${i}`;
      semesterSelect.appendChild(option);
    }
  }

  updateBranches();

  exploreButton?.addEventListener("click", () => {
    const course = courseSelect.value;
    const branch = branchSelect.value;
    const semester = semesterSelect?.value;

    if (!course || !branch || !semester) {
      showToast("Course, branch और semester चुनें।", "error");
      return;
    }

    if (result) {
      result.innerHTML = `
        <h3>${escapeHTML(branch)}</h3>
        <p>Course: ${escapeHTML(course)}</p>
        <p>Semester: ${escapeHTML(semester)}</p>
        <p>इस semester की verified study सामग्री जोड़ना अभी बाकी है।</p>
      `;

      result.classList.add("active");
    }
  });
}

/* ===================== 11. SUBJECT BUTTONS ===================== */

function initSubjects() {
  $$("[data-subject]").forEach(button => {
    button.addEventListener("click", () => {
      const subject = button.dataset.subject;

      openModal(`
        <h2>${escapeHTML(subject)}</h2>
        <p>इस subject के notes, syllabus और chapters यहाँ दिखेंगे।</p>
        <p>अभी वास्तविक study material connect करना बाकी है।</p>
      `);
    });
  });
}

/* ===================== 12. RESOURCE SEARCH & FILTER ===================== */

function initResources() {
  const search = $("#resourceSearch");
  const filter = $("#resourceFilter");
  const grid = $("#resourceGrid");

  if (!grid) return;

  const cards = $$("[data-category]", grid);

  function updateResources() {
    const query = (search?.value || "").toLowerCase().trim();
    const category = filter?.value || "all";

    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      const cardCategory = card.dataset.category;

      const matchesSearch = text.includes(query);
      const matchesCategory =
        category === "all" || category === cardCategory;

      card.hidden = !(matchesSearch && matchesCategory);
    });
  }

  search?.addEventListener("input", updateResources);
  filter?.addEventListener("change", updateResources);

  $$("[data-resource]", grid).forEach(button => {
    button.addEventListener("click", () => {
      const resource = button.dataset.resource;

      showToast(
        `${resource}: वास्तविक resource link अभी जोड़ना बाकी है।`
      );
    });
  });
}

/* ===================== 13. PRACTICE QUESTIONS ===================== */

const practiceQuestions = [
  {
    question: "HTML का पूरा नाम क्या है?",
    options: [
      "Hyper Text Markup Language",
      "High Text Machine Language",
      "Hyper Tool Multi Language",
      "Home Text Markup Language"
    ],
    answer: 0,
    explanation: "HTML का पूरा नाम Hyper Text Markup Language है।"
  },
  {
    question: "CSS का मुख्य उपयोग क्या है?",
    options: [
      "Database बनाना",
      "Website को style करना",
      "Server चलाना",
      "Operating system बनाना"
    ],
    answer: 1,
    explanation: "CSS website के रंग, layout और design को नियंत्रित करता है।"
  },
  {
    question: "JavaScript का उपयोग किसलिए होता है?",
    options: [
      "केवल image बनाने के लिए",
      "केवल typing के लिए",
      "Website में interactivity के लिए",
      "केवल database के लिए"
    ],
    answer: 2,
    explanation: "JavaScript website को interactive बनाता है।"
  },
  {
    question: "CPU का पूरा नाम क्या है?",
    options: [
      "Central Processing Unit",
      "Computer Personal Unit",
      "Central Program Utility",
      "Control Processing User"
    ],
    answer: 0,
    explanation: "CPU का पूरा नाम Central Processing Unit है।"
  },
  {
    question: "कंप्यूटर में RAM किस प्रकार की memory है?",
    options: [
      "Permanent",
      "Volatile",
      "Optical",
      "External"
    ],
    answer: 1,
    explanation: "RAM volatile memory होती है।"
  },
  {
    question: "URL का पूरा नाम क्या है?",
    options: [
      "Uniform Resource Locator",
      "Universal Record Link",
      "Unified Resource Language",
      "User Reference Location"
    ],
    answer: 0,
    explanation: "URL का पूरा नाम Uniform Resource Locator है।"
  },
  {
    question: "HTML में link बनाने के लिए कौन-सा tag है?",
    options: [
      "<link>",
      "<a>",
      "<href>",
      "<url>"
    ],
    answer: 1,
    explanation: "Anchor tag <a> का उपयोग hyperlink बनाने के लिए होता है।"
  },
  {
    question: "Binary number system में कौन-से digits होते हैं?",
    options: [
      "1 और 2",
      "0 और 1",
      "0 से 9",
      "A और B"
    ],
    answer: 1,
    explanation: "Binary number system में केवल 0 और 1 होते हैं।"
  }
];

function initPractice() {
  const container = $(".question-card");
  if (!container) return;

  let current = 0;
  let score = 0;
  let answered = false;

  function renderQuestion() {
    const question = practiceQuestions[current];
    answered = false;

    const heading = $("h3", container);
    const options = $(".answer-options", container);
    const counter = $("#questionCounter");
    const feedback = $("#answerFeedback");

    if (heading) {
      heading.textContent = question.question;
    }

    if (counter) {
      counter.textContent =
        `Question ${current + 1} / ${practiceQuestions.length}`;
    }

    if (feedback) feedback.textContent = "";

    if (options) {
      options.innerHTML = question.options.map((option, index) => `
        <button class="answer-option" type="button"
          data-practice-answer="${index}">
          ${escapeHTML(option)}
        </button>
      `).join("");

      $$("[data-practice-answer]", options).forEach(button => {
        button.addEventListener("click", () => {
          if (answered) return;

          answered = true;

          const selected = Number(button.dataset.practiceAnswer);
          const correct = selected === question.answer;

          if (correct) score++;

          $$("[data-practice-answer]", options).forEach(option => {
            option.disabled = true;

            const value = Number(option.dataset.practiceAnswer);

            if (value === question.answer) {
              option.classList.add("correct");
            } else if (value === selected) {
              option.classList.add("incorrect");
            }
          });

          if (feedback) {
            feedback.textContent = correct
              ? "Correct! " + question.explanation
              : "Incorrect. " + question.explanation;
          }
        });
      });
    }
  }

  $("#nextQuestion")?.addEventListener("click", () => {
    if (!answered) {
      showToast("पहले answer चुनें।");
      return;
    }

    current++;

    if (current >= practiceQuestions.length) {
      openModal(`
        <h2>Practice Completed!</h2>
        <h3>Your Score: ${score}/${practiceQuestions.length}</h3>
        <button id="restartPractice">Try Again</button>
      `);

      $("#restartPractice")?.addEventListener("click", () => {
        closeModal();
        current = 0;
        score = 0;
        renderQuestion();
      });

      return;
    }

    renderQuestion();
  });

  renderQuestion();
}

/* ===================== 14. QUICK ANSWER BUTTONS ===================== */

function initQuickAnswers() {
  $$("[data-answer]").forEach(button => {
    button.addEventListener("click", () => {
      const feedback = $("#answerFeedback");

      const correct = button.dataset.correct === "true" ||
        button.dataset.answer === "correct";

      if (feedback) {
        feedback.textContent = correct
          ? "Correct answer!"
          : "Try again!";
      }

      button.classList.add(correct ? "correct" : "incorrect");
    });
  });
}

/* ===================== 15. EXAM SYSTEM ===================== */

const examQuestions = [
  {
    q: "HTML का पूरा नाम क्या है?",
    o: [
      "Hyper Text Markup Language",
      "High Text Machine Language",
      "Hyper Tool Multi Language",
      "Home Text Markup Language"
    ],
    a: 0
  },
  {
    q: "CSS किसके लिए उपयोग होता है?",
    o: [
      "Styling",
      "Database",
      "Hardware",
      "Networking"
    ],
    a: 0
  },
  {
    q: "JavaScript किस प्रकार की भाषा है?",
    o: [
      "Programming Language",
      "Markup Language",
      "Database",
      "Operating System"
    ],
    a: 0
  },
  {
    q: "CPU का पूरा नाम क्या है?",
    o: [
      "Central Processing Unit",
      "Computer Personal Unit",
      "Central Program Utility",
      "Control Processing User"
    ],
    a: 0
  },
  {
    q: "RAM किस प्रकार की memory है?",
    o: [
      "Volatile",
      "Permanent",
      "Optical",
      "External"
    ],
    a: 0
  }
];

let examTimerInterval = null;

function closeExam() {
  const overlay = $("#examOverlay");

  if (overlay) {
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
  }

  clearInterval(examTimerInterval);
  document.body.style.overflow = "";
}

function startExam(duration = 5) {
  const overlay = $("#examOverlay");
  const body = $("#examBody");

  if (!overlay || !body) {
    showToast("Exam HTML section नहीं मिला।", "error");
    return;
  }

  clearInterval(examTimerInterval);

  let current = 0;
  let remaining = duration * 60;
  let answers = {};

  function render() {
    const question = examQuestions[current];

    body.innerHTML = `
      <div class="exam-header">
        <h2>StudyHub Examination</h2>
        <p id="examTimer">Time: ${formatTime(remaining)}</p>
      </div>

      <div class="exam-question">
        <p>Question ${current + 1} of ${examQuestions.length}</p>
        <h3>${escapeHTML(question.q)}</h3>

        <div class="exam-options">
          ${question.o.map((option, index) => `
            <label class="answer-option">
              <input type="radio" name="examAnswer"
                value="${index}"
                ${answers[current] === index ? "checked" : ""}>
              ${escapeHTML(option)}
            </label>
          `).join("")}
        </div>

        <div class="exam-navigation">
          <button id="previousExam"
            ${current === 0 ? "disabled" : ""}>
            Previous
          </button>

          <button id="nextExam">
            ${current === examQuestions.length - 1
              ? "Submit Exam"
              : "Next"}
          </button>
        </div>
      </div>
    `;

    $$('input[name="examAnswer"]', body).forEach(input => {
      input.addEventListener("change", () => {
        answers[current] = Number(input.value);
      });
    });

    $("#previousExam")?.addEventListener("click", () => {
      if (current > 0) {
        current--;
        render();
      }
    });

    $("#nextExam")?.addEventListener("click", () => {
      if (current === examQuestions.length - 1) {
        finishExam();
      } else {
        current++;
        render();
      }
    });
  }

  function finishExam() {
    clearInterval(examTimerInterval);

    let score = 0;

    examQuestions.forEach((question, index) => {
      if (answers[index] === question.a) score++;
    });

    const percentage = Math.round(
      (score / examQuestions.length) * 100
    );

    const history = storageGet("studyhub_exam_history", []);

    history.push({
      score,
      total: examQuestions.length,
      percentage,
      date: new Date().toISOString()
    });

    storageSet("studyhub_exam_history", history);

    body.innerHTML = `
      <div class="exam-result">
        <h2>Exam Completed!</h2>
        <h3>${score} / ${examQuestions.length}</h3>
        <p>Your Result: ${percentage}%</p>
        <button id="closeExamResult">Close</button>
      </div>
    `;

    updateDashboard();

    $("#closeExamResult")?.addEventListener("click", closeExam);
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  overlay.classList.add("active");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  render();

  examTimerInterval = setInterval(() => {
    remaining--;

    const timer = $("#examTimer");

    if (timer) {
      timer.textContent = "Time: " + formatTime(remaining);
    }

    if (remaining <= 0) {
      finishExam();
    }
  }, 1000);
}

function initExam() {
  $$("[data-exam]").forEach(button => {
    button.addEventListener("click", () => {
      const type = button.dataset.exam;
      startExam(type === "full" ? 15 : 5);
    });
  });

  $("#examClose")?.addEventListener("click", closeExam);

  $("#examOverlay")?.addEventListener("click", event => {
    if (event.target.id === "examOverlay") closeExam();
  });
}

/* ===================== 16. DASHBOARD ===================== */

function updateDashboard() {
  const history = storageGet("studyhub_exam_history", []);

  const totalExams = history.length;

  const average = totalExams
    ? Math.round(
        history.reduce((sum, item) => sum + item.percentage, 0) /
        totalExams
      )
    : 0;

  const examsElement = $("#dashboardExams");
  const averageElement = $("#dashboardAverage");

  if (examsElement) examsElement.textContent = totalExams;
  if (averageElement) averageElement.textContent = average + "%";
}

/* ===================== 17. STUDY PLANNER ===================== */

function initPlanner() {
  const input = $("#taskInput");
  const date = $("#taskDate");
  const time = $("#taskTime");
  const addButton = $("#addTask");
  const list = $("#plannerList");

  if (!list) return;

  let tasks = storageGet("studyhub_tasks", []);

  function save() {
    storageSet("studyhub_tasks", tasks);
  }

  function render() {
    if (!tasks.length) {
      list.innerHTML = "<p>No tasks yet. Add your first study task.</p>";
      return;
    }

    list.innerHTML = tasks.map((task, index) => `
      <div class="planner-task ${task.done ? "completed" : ""}">
        <label>
          <input type="checkbox" data-task-done="${index}"
            ${task.done ? "checked" : ""}>
          <span>${escapeHTML(task.title)}</span>
        </label>

        <small>
          ${escapeHTML(task.date || "")}
          ${escapeHTML(task.time || "")}
        </small>

        <button type="button" data-task-delete="${index}">
          Delete
        </button>
      </div>
    `).join("");

    $$("[data-task-done]", list).forEach(button => {
      button.addEventListener("change", () => {
        const index = Number(button.dataset.taskDone);
        tasks[index].done = button.checked;
        save();
        render();
      });
    });

    $$("[data-task-delete]", list).forEach(button => {
      button.addEventListener("click", () => {
        tasks.splice(Number(button.dataset.taskDelete), 1);
        save();
        render();
      });
    });
  }

  addButton?.addEventListener("click", () => {
    const title = input?.value.trim();

    if (!title) {
      showToast("पहले task लिखें।", "error");
      return;
    }

    tasks.push({
      title,
      date: date?.value || "",
      time: time?.value || "",
      done: false
    });

    save();
    render();

    input.value = "";

    if (date) date.value = "";
    if (time) time.value = "";

    showToast("Task added successfully!", "success");
  });

  render();
}

/* ===================== 18. LEADERBOARD DEMO ===================== */

function initLeaderboard() {
  const list = $("#leaderboardList");
  const filter = $("#leaderboardFilter");

  if (!list) return;

  const students = [
    { name: "Student A", points: 950 },
    { name: "Student B", points: 870 },
    { name: "Student C", points: 790 },
    { name: "Student D", points: 720 },
    { name: "Student E", points: 650 }
  ];

  function render() {
    const sorted = [...students].sort(
      (a, b) => b.points - a.points
    );

    list.innerHTML = sorted.map((student, index) => `
      <div class="leaderboard-item">
        <span>${index + 1}</span>
        <strong>${escapeHTML(student.name)}</strong>
        <span>${student.points} XP</span>
      </div>
    `).join("");
  }

  filter?.addEventListener("change", render);

  render();
}

/* ===================== 19. AI ASSISTANT UI ===================== */

function closeAI() {
  const overlay = $("#aiOverlay");

  if (overlay) {
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
  }

  document.body.style.overflow = "";
}

function initAI() {
  const openButton = $("#openAI");
  const overlay = $("#aiOverlay");
  const body = $("#aiBody");

  openButton?.addEventListener("click", () => {
    if (!overlay || !body) {
      showToast("AI section HTML में उपलब्ध नहीं है।", "error");
      return;
    }

    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    body.innerHTML = `
      <div class="ai-chat">
        <h2>StudyHub AI Assistant</h2>
        <p>Ask questions about your studies.</p>

        <div id="aiMessages">
          <p class="ai-message">
            Hello! मैं StudyHub का demo assistant हूँ।
          </p>
        </div>

        <form id="aiForm">
          <input id="aiInput"
            placeholder="Type your question..."
            required>
          <button type="submit">Send</button>
        </form>

        <p>Real AI answers के लिए AI API और secure backend जोड़ना होगा।</p>
      </div>
    `;

    $("#aiForm")?.addEventListener("submit", event => {
      event.preventDefault();

      const input = $("#aiInput");
      const messages = $("#aiMessages");
      const question = input?.value.trim();

      if (!question || !messages) return;

      const userMessage = document.createElement("p");
      userMessage.className = "user-message";
      userMessage.textContent = question;

      messages.appendChild(userMessage);

      const reply = document.createElement("p");
      reply.className = "ai-message";
      reply.textContent =
        "अभी AI API connect नहीं है। इसे वास्तविक जवाब देने के लिए backend integration की जरूरत है।";

      messages.appendChild(reply);

      input.value = "";
      messages.scrollTop = messages.scrollHeight;
    });
  });

  $("#aiClose")?.addEventListener("click", closeAI);

  overlay?.addEventListener("click", event => {
    if (event.target.id === "aiOverlay") closeAI();
  });
}

/* ===================== 20. PREMIUM UI ===================== */

function initPremium() {
  $("#premiumButton")?.addEventListener("click", () => {
    $("#premium")?.scrollIntoView({
      behavior: "smooth"
    });
  });

  $$("[data-plan]").forEach(button => {
    button.addEventListener("click", () => {
      const plan = button.dataset.plan;

      openModal(`
        <h2>StudyHub ${escapeHTML(plan)} Plan</h2>
        <p>Payment gateway अभी connect नहीं है।</p>
        <p>किसी भी payment के बाद access तभी unlock होना चाहिए जब server payment verify करे।</p>
      `);
    });
  });
}

/* ===================== 21. CONTACT ===================== */

function initContact() {
  $("#contactButton")?.addEventListener("click", () => {
    const contact = $("#contact");

    if (contact) {
      contact.scrollIntoView({
        behavior: "smooth"
      });
    } else {
      showToast("Contact section नहीं मिला।");
    }
  });
}

/* ===================== 22. FAQ ===================== */

function initFAQ() {
  $$(".faq-item").forEach(item => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;

      $$(".faq-item").forEach(other => {
        if (other !== item) other.open = false;
      });
    });
  });
}

/* ===================== 23. CARD TILT EFFECT ===================== */

function initCardEffects() {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  $$(".feature-card, .resource-card, .arena-card").forEach(card => {
    card.addEventListener("mousemove", event => {
      const rect = card.getBoundingClientRect();

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const rotateY = ((x / rect.width) - .5) * 5;
      const rotateX = ((.5 - y / rect.height)) * 5;

      card.style.transform =
        `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* ===================== 24. COUNTER ANIMATION ===================== */

function initCounters() {
  const counters = $$("[data-count]");

  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      const target = Number(element.dataset.count);

      if (!Number.isFinite(target)) return;

      const duration = 1200;
      const start = performance.now();

      function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        element.textContent = Math.round(target * eased);

        if (progress < 1) {
          requestAnimationFrame(update);
        }
      }

      requestAnimationFrame(update);
      observer.unobserve(element);
    });
  });

  counters.forEach(counter => observer.observe(counter));
}

/* ===================== 25. ONLINE / OFFLINE ===================== */

function initConnectionStatus() {
  window.addEventListener("online", () => {
    showToast("You are back online!", "success");
  });

  window.addEventListener("offline", () => {
    showToast("Internet connection lost.", "error");
  });
}

/* ===================== 26. CURRENT YEAR ===================== */

function initCurrentYear() {
  const year = $("#currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  $$("[data-current-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
  });
}

/* ===================== 27. INITIALIZE EVERYTHING ===================== */

function initStudyHub() {
  initParticles();
  initCursorGlow();
  initNavigation();
  initReveal();

  initModals();
  initAuthenticationUI();

  initCourseExplorer();
  initSubjects();
  initResources();

  initPractice();
  initQuickAnswers();
  initExam();

  updateDashboard();
  initPlanner();
  initLeaderboard();

  initAI();
  initPremium();
  initContact();

  initFAQ();
  initCardEffects();
  initCounters();
  initConnectionStatus();
  initCurrentYear();

  console.log("StudyHub initialized successfully.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStudyHub);
} else {
  initStudyHub();
}

function initReveal() {
  const staticTextBlocks = $$(".section-heading, .hero-content, .contact-content");

  // Text sections stay still
  staticTextBlocks.forEach(element => {
    element.classList.remove("reveal", "visible");
  });

  // Add reveal to visual blocks automatically
  const visualSelectors = [
    ".hero-visual",
    ".feature-card",
    ".subject-card",
    ".resource-card",
    ".arena-card",
    ".exam-card",
    ".analysis-card",
    ".update-card",
    ".course-explorer",
    ".chapter-library",
    ".resource-toolbar",
    ".question-card",
    ".planner-card",
    ".doubt-card",
    ".leaderboard-card",
    ".faq-list",
    ".announcement-bar"
  ];

  visualSelectors.forEach(selector => {
    $$(selector).forEach(element => {
      // Don't animate elements inside hidden overlays
      if (
        element.closest(
          "#modalOverlay, #examOverlay, #aiOverlay"
        )
      ) return;

      element.classList.add("reveal");
    });
  });

  const elements = $$(".reveal");

  // Respect reduced-motion preference
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    elements.forEach(element => {
      element.classList.add("visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -45px 0px"
    }
  );

  elements.forEach(element => {
    observer.observe(element);
  });
}

/* =========================================
   STUDYHUB — NEURAL DIMENSION EFFECT ENGINE
========================================= */

(function initNeuralDimension() {
  function startEffects() {
    if (window.studyHubNeuralEffectsStarted) return;
    window.studyHubNeuralEffectsStarted = true;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    /* 1. INTERACTIVE PARTICLE UNIVERSE */
    if (!reduceMotion) {
      const canvas = document.createElement("canvas");
      canvas.id = "neuralParticles";
      canvas.setAttribute("aria-hidden", "true");
      document.body.prepend(canvas);

      const ctx = canvas.getContext("2d");

      if (ctx) {
        let width = 0;
        let height = 0;
        let particles = [];
        const mouse = { x: -1000, y: -1000 };
        const particleCount = window.innerWidth < 700 ? 38 : 75;

        function resizeCanvas() {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          width = window.innerWidth;
          height = window.innerHeight;

          canvas.width = width * dpr;
          canvas.height = height * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          particles = Array.from(
            { length: particleCount },
            () => ({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: (Math.random() - .5) * .35,
              vy: (Math.random() - .5) * .35,
              radius: Math.random() * 1.7 + .5
            })
          );
        }

        window.addEventListener("resize", resizeCanvas);
        window.addEventListener("pointermove", event => {
          mouse.x = event.clientX;
          mouse.y = event.clientY;
        }, { passive: true });

        window.addEventListener("pointerleave", () => {
          mouse.x = -1000;
          mouse.y = -1000;
        });

        resizeCanvas();

        function drawParticles() {
          ctx.clearRect(0, 0, width, height);

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const distance = Math.hypot(dx, dy);

            // Gentle attraction near the pointer
            if (distance < 145 && distance > 1) {
              p.vx += (dx / distance) * .012;
              p.vy += (dy / distance) * .012;
            }

            p.vx *= .985;
            p.vy *= .985;

            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            p.x = Math.max(0, Math.min(width, p.x));
            p.y = Math.max(0, Math.min(height, p.y));

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(220,235,255,.75)";
            ctx.fill();

            // Connect nearby particles
            for (let j = i + 1; j < particles.length; j++) {
              const other = particles[j];
              const lineX = p.x - other.x;
              const lineY = p.y - other.y;
              const lineDistance = Math.hypot(lineX, lineY);

              if (lineDistance < 95) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(other.x, other.y);
                ctx.strokeStyle =
                  `rgba(105,130,255,${(1 - lineDistance / 95) * .18})`;
                ctx.lineWidth = .7;
                ctx.stroke();
              }
            }
          }

          requestAnimationFrame(drawParticles);
        }

        drawParticles();
      }
    }

    /* 2. DASHBOARD CHART REVEAL */
    const dashboardPanels = document.querySelectorAll(
      ".dashboard-panel"
    );

    if ("IntersectionObserver" in window) {
      const chartObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("chart-active");
            chartObserver.unobserve(entry.target);
          }
        });
      }, { threshold: .25 });

      dashboardPanels.forEach(panel => {
        if (panel.querySelector(".mini-bars")) {
          chartObserver.observe(panel);
        }
      });
    } else {
      dashboardPanels.forEach(panel => {
        panel.classList.add("chart-active");
      });
    }

    /* 3. LEARNING PROGRESS RING */
    const firstPanel = document.querySelector(
      "#dashboard .dashboard-panel"
    );

    if (
      firstPanel &&
      !firstPanel.querySelector(".study-progress-wrap")
    ) {
      const progress = document.createElement("div");
      progress.className = "study-progress-wrap";

      progress.innerHTML = `
        <div class="study-progress-ring">
          <strong>0%</strong>
        </div>
        <div class="study-progress-copy">
          <h4>Learning Journey</h4>
          <p>आपकी learning progress का visual preview।</p>
        </div>
      `;

      firstPanel.appendChild(progress);

      const ring = progress.querySelector(".study-progress-ring");
      const number = ring.querySelector("strong");

      // Demo value only; replace with real saved progress later.
      const demoProgress = 68;

      function animateProgress() {
        let current = 0;
        const duration = 1400;
        const start = performance.now();

        function update(now) {
          const elapsed = Math.min((now - start) / duration, 1);
          current = Math.round(demoProgress * elapsed);

          ring.style.background = `
            conic-gradient(
              #27d9ff ${current * 3.6}deg,
              rgba(255,255,255,.09) ${current * 3.6}deg
            )
          `;

          number.textContent = current + "%";

          if (elapsed < 1) {
            requestAnimationFrame(update);
          }
        }

        requestAnimationFrame(update);
      }

      if ("IntersectionObserver" in window) {
        const progressObserver = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            animateProgress();
            progressObserver.disconnect();
          }
        }, { threshold: .3 });

        progressObserver.observe(progress);
      } else {
        animateProgress();
      }
    }

    /* 4. BOOK EXTRA MOTION */
    const book = document.querySelector(".hero-book");

    if (book && !reduceMotion) {
      book.addEventListener("pointermove", event => {
        const rect = book.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;

        book.style.setProperty(
          "--book-tilt-x",
          `${-y * 7}deg`
        );

        book.style.setProperty(
          "--book-tilt-y",
          `${x * 9}deg`
        );
      });

      book.addEventListener("pointerleave", () => {
        book.style.setProperty("--book-tilt-x", "0deg");
        book.style.setProperty("--book-tilt-y", "0deg");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startEffects, {
      once: true
    });
  } else {
    startEffects();
  }
})();

// =================================
// STUDYHUB - PERFORMANCE HELPERS
// =================================

(() => {
  // Images को जरूरत पड़ने पर load करना
  document.querySelectorAll("img").forEach((img) => {
    if (!img.hasAttribute("loading")) {
      img.loading = "lazy";
    }

    if (!img.hasAttribute("decoding")) {
      img.decoding = "async";
    }
  });

  // Tab छिपने पर animations रोकना
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      document.body.classList.add("tab-inactive");
    } else {
      document.body.classList.remove("tab-inactive");
    }
  });

  // Browser को बड़े sections optimize करने देना
  if ("requestIdleCallback" in window) {
    requestIdleCallback(() => {
      document.documentElement.classList.add("performance-ready");
    });
  } else {
    setTimeout(() => {
      document.documentElement.classList.add("performance-ready");
    }, 200);
  }
})();

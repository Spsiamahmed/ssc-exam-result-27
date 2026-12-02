// SSC Exam Result 27 — Main JavaScript File
// Vanilla JS. GUIDE ONLY: this site never shows a result. The check form
// redirects visitors to the official portals and builds the SMS text —
// it never fetches, calculates or displays any result.

// ==============================================
// THEME (dark mode) — same pattern as the SSC GPA Calculator sibling site
// ==============================================
const STORAGE_KEYS = { theme: "sscresult27_theme" };

function setTheme(theme) {
  const htmlElement = document.documentElement;
  const sunIcon = document.getElementById("sun-icon");
  const moonIcon = document.getElementById("moon-icon");
  if (theme === "dark") {
    htmlElement.classList.add("dark");
    if (sunIcon) sunIcon.style.display = "block";
    if (moonIcon) moonIcon.style.display = "none";
  } else {
    htmlElement.classList.remove("dark");
    if (sunIcon) sunIcon.style.display = "none";
    if (moonIcon) moonIcon.style.display = "block";
  }
  try { localStorage.setItem(STORAGE_KEYS.theme, theme); } catch (e) { /* private mode */ }
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) themeColorMeta.content = theme === "dark" ? "#1f2937" : "#2563EB";
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEYS.theme); } catch (e) { /* ignore */ }
  if (saved === "dark" || saved === "light") { setTheme(saved); return; }
  setTheme(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains("dark");
  setTheme(isDark ? "light" : "dark");
}

// ==============================================
// TOAST
// ==============================================
function showToast(message, type) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const colors = {
    success: "bg-green-500", error: "bg-red-500", info: "bg-blue-500",
  };
  const toast = document.createElement("div");
  toast.className = (colors[type] || colors.info) +
    " text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium max-w-xs";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 3500);
}

function copyText(text, okMsg) {
  function done() { showToast(okMsg || "Copied to clipboard", "success"); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text); done(); });
  } else { fallbackCopy(text); done(); }
}
function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); } catch (e) { /* ignore */ }
  document.body.removeChild(ta);
}

// ==============================================
// SMS CHECKER — builds the SMS text only; never fetches a result
// ==============================================
function smsTextFor(boardSelect, roll, year) {
  const opt = boardSelect.options[boardSelect.selectedIndex];
  const code = opt ? opt.getAttribute("data-code") : "";
  const word = opt ? opt.getAttribute("data-sms") : "SSC";
  const cleanRoll = (roll || "").replace(/\D/g, "");
  const r = cleanRoll || "123456";
  return word + " " + code + " " + r + " " + (year || "2027");
}

function initSmsCheckers() {
  document.querySelectorAll(".sms-checker").forEach(function (box) {
    const boardSel = box.querySelector(".sms-board");
    const rollInput = box.querySelector(".sms-roll");
    const yearSel = box.querySelector(".sms-year");
    const output = box.querySelector(".sms-output");
    const copyBtn = box.querySelector(".sms-copy");
    const openLink = box.querySelector(".sms-open");
    if (!boardSel || !output) return;
    function update() {
      const text = smsTextFor(boardSel, rollInput ? rollInput.value : "", yearSel ? yearSel.value : "2027");
      output.textContent = text;
      if (openLink) openLink.href = "sms:16222?body=" + encodeURIComponent(text);
    }
    [boardSel, rollInput, yearSel].forEach(function (el) {
      if (el) el.addEventListener("input", update);
      if (el) el.addEventListener("change", update);
    });
    if (copyBtn) copyBtn.addEventListener("click", function () {
      copyText(output.textContent, "SMS text copied — paste it in your messaging app and send to 16222");
    });
    update();
  });
}

// ==============================================
// RESULT-CHECK FORM — redirect only, never shows a result
// ==============================================
function boardNameFrom(select) {
  const opt = select.options[select.selectedIndex];
  if (!opt) return "";
  return opt.textContent.replace(/ \([A-Z]+\)$/, "");
}

function initCheckForms() {
  document.querySelectorAll(".check-form").forEach(function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      const id = form.id;
      const course = document.getElementById(id + "-course");
      const exam = document.getElementById(id + "-exam");
      const year = document.getElementById(id + "-year");
      const board = document.getElementById(id + "-board");
      const roll = document.getElementById(id + "-roll");
      const resultBox = document.getElementById(id + "-result");
      if (!course || !exam || !year || !board || !roll || !resultBox) return;

      const rollVal = roll.value.replace(/\D/g, "");
      if (!course.value || !exam.value || !year.value || !board.value) {
        showToast("Please fill in course type, exam type, year and board.", "error");
        return;
      }
      if (!rollVal || rollVal.length < 4) {
        showToast("Please enter your roll number (numbers only).", "error");
        roll.focus();
        return;
      }

      const smsText = smsTextFor(board, rollVal, year.value);
      const boardName = boardNameFrom(board);
      const is2027 = year.value === "2027";
      const dateNote = is2027
        ? '<p class="text-sm text-gray-700 dark:text-gray-300 mb-4"><strong>Heads up:</strong> the SSC Result 2027 is expected on <strong>10 June 2027 at 12:00 PM</strong> — this is a provisional date. The portals and the SMS service will work once the education boards publish the results.</p>'
        : '<p class="text-sm text-gray-700 dark:text-gray-300 mb-4">The SSC Result 2026 was published on 10 August 2026 — you can check it on the official portals right now.</p>';

      resultBox.innerHTML =
        '<div class="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-200 dark:border-blue-700/50 text-left">' +
        '<h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Check your result on the official website</h3>' +
        '<p class="text-sm text-gray-700 dark:text-gray-300 mb-4">This website is a guide only — <strong>it does not show results</strong>. Your result is published by the education boards. Please use one of the official portals below and enter your roll and registration numbers there.</p>' +
        dateNote +
        '<p class="text-sm text-gray-600 dark:text-gray-400 mb-3">Your details: <strong class="text-gray-900 dark:text-white">' +
        course.value + ' &middot; ' + exam.value + ' &middot; ' + year.value + ' &middot; ' + boardName + ' Board &middot; Roll ' + rollVal +
        '</strong><br>Keep your registration number ready — you need it for the full marksheet.</p>' +
        '<div class="flex flex-col sm:flex-row gap-3 mb-4">' +
        '<a href="https://eboardresults.com" target="_blank" rel="noopener noreferrer" class="flex-1 text-center px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white rounded-xl font-semibold transition-all duration-300 btn-animate shadow-lg">eboardresults.com — with marksheet</a>' +
        '<a href="https://educationboardresults.gov.bd" target="_blank" rel="noopener noreferrer" class="flex-1 text-center px-6 py-3 bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 text-white rounded-xl font-semibold transition-all duration-300 btn-animate shadow-lg">educationboardresults.gov.bd</a>' +
        '</div>' +
        '<div class="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-600">' +
        '<div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Or check by SMS — send this message to <strong class="text-gray-900 dark:text-white">16222</strong>:</div>' +
        '<div class="sms-preview text-lg font-bold text-primary-600 dark:text-primary-400 break-words">' + smsText + '</div>' +
        '<div class="text-xs text-gray-500 dark:text-gray-400 mt-1">About Tk 2.50 per SMS. Your GPA comes back by reply.</div>' +
        '<div class="flex flex-wrap gap-3 mt-3">' +
        '<button type="button" class="check-copy px-5 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg text-sm font-semibold btn-animate" data-sms="' + smsText + '">Copy SMS</button>' +
        '<a class="px-5 py-2 bg-gradient-to-r from-green-500 to-green-700 text-white rounded-lg text-sm font-semibold btn-animate" href="sms:16222?body=' + encodeURIComponent(smsText) + '">Open SMS App</a>' +
        '<button type="button" class="check-again px-5 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-semibold transition-all">Check another result</button>' +
        '</div></div></div>';

      const copyBtn = resultBox.querySelector(".check-copy");
      if (copyBtn) copyBtn.addEventListener("click", function () {
        copyText(copyBtn.getAttribute("data-sms"), "SMS text copied — paste it in your messaging app and send to 16222");
      });
      const againBtn = resultBox.querySelector(".check-again");
      if (againBtn) againBtn.addEventListener("click", function () {
        resultBox.innerHTML = "";
        form.reset();
        roll.focus();
      });
      resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
}

// ==============================================
// REVIEW FORM — thank-you only; stores nothing server-side
// ==============================================
function initReviewForm() {
  const form = document.getElementById("review-form");
  if (!form) return;
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    const name = document.getElementById("review-name");
    const comment = document.getElementById("review-comment");
    if (!name || !name.value.trim() || !comment || !comment.value.trim()) {
      showToast("Please enter your name and comment.", "error");
      return;
    }
    const thanks = document.getElementById("review-thanks");
    if (thanks) {
      thanks.textContent = "Thank you, " + name.value.trim() + "! Your feedback has been noted. (Reviews are not published automatically — this form stores nothing on a server.)";
      thanks.classList.remove("hidden");
    }
    form.reset();
    showToast("Thank you for your feedback!", "success");
  });
}

// ==============================================
// INIT
// ==============================================
document.addEventListener("DOMContentLoaded", function () {
  initTheme();
  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) toggleBtn.addEventListener("click", toggleTheme);
  initSmsCheckers();
  initCheckForms();
  initReviewForm();
  if ("performance" in window) {
    window.addEventListener("load", function () {
      const perfData = performance.getEntriesByType("navigation")[0];
      if (perfData) console.log("Page Load Time:", perfData.loadEventEnd - perfData.loadEventStart, "ms");
    });
  }
});

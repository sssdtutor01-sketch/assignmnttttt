/* TeacherPoint dynamic keyboard / autocomplete search */
(function () {
  "use strict";

  const DATA = (window.TP_DATA) || { subjects: [], skills: [], languages: [] };
  const MAX_RESULTS = 50;

  // Build a flat index once: [{ text, lower, cat }]
  const INDEX = [];
  const addCat = (arr, cat) => arr.forEach(t => INDEX.push({ text: t, lower: t.toLowerCase(), cat }));
  addCat(DATA.subjects, "subjects");
  addCat(DATA.skills, "skills");
  addCat(DATA.languages, "languages");

  // ---- Elements ----
  const $ = id => document.getElementById(id);
  const input = $("searchInput");
  const box = $("suggestions");
  const clearBtn = $("clearBtn");
  const hint = $("resultHint");
  const chipsEl = $("chips");
  const tabsEl = $("tpTabs");

  let activeCat = "all";
  let activeIndex = -1;   // keyboard-highlighted suggestion
  let current = [];       // current rendered suggestions
  const selected = new Set();

  // ---- Animated stat counters ----
  function animateCount(el, target) {
    const dur = 900, start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.floor(p * target).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(tick);
  }
  animateCount($("statSubjects"), DATA.subjects.length);
  animateCount($("statSkills"), DATA.skills.length);
  animateCount($("statLanguages"), DATA.languages.length);
  $("totalCount").textContent =
    (DATA.subjects.length + DATA.skills.length + DATA.languages.length).toLocaleString();

  // ---- Search ----
  function search(qRaw) {
    const q = qRaw.trim().toLowerCase();
    if (!q) return { list: [], total: 0 };

    const starts = [];
    const contains = [];
    for (let i = 0; i < INDEX.length; i++) {
      const item = INDEX[i];
      if (activeCat !== "all" && item.cat !== activeCat) continue;
      const pos = item.lower.indexOf(q);
      if (pos === 0) starts.push(item);
      else if (pos > 0) contains.push(item);
      // early exit once we clearly have plenty (keeps it snappy)
      if (starts.length >= MAX_RESULTS && contains.length >= MAX_RESULTS) break;
    }
    const total = starts.length + contains.length;
    const list = starts.concat(contains).slice(0, MAX_RESULTS);
    return { list, total };
  }

  function highlight(text, q) {
    const lower = text.toLowerCase();
    const pos = lower.indexOf(q);
    if (pos < 0) return escapeHtml(text);
    return escapeHtml(text.slice(0, pos)) +
      "<mark>" + escapeHtml(text.slice(pos, pos + q.length)) + "</mark>" +
      escapeHtml(text.slice(pos + q.length));
  }
  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function render(qRaw) {
    const q = qRaw.trim().toLowerCase();
    activeIndex = -1;
    if (!q) {
      box.classList.remove("show");
      box.innerHTML = "";
      current = [];
      hint.textContent = "Start typing to see live suggestions…";
      return;
    }
    const { list, total } = search(qRaw);
    current = list;

    if (list.length === 0) {
      box.innerHTML = `<li class="empty-row">No matches for “${escapeHtml(qRaw)}” 😕</li>`;
      box.classList.add("show");
      hint.textContent = "0 results";
      return;
    }

    let html = list.map((item, i) =>
      `<li role="option" data-i="${i}">
        <span class="badge ${item.cat}">${item.cat[0].toUpperCase()}</span>
        <span class="txt">${highlight(item.text, q)}</span>
      </li>`).join("");

    if (total > list.length) {
      html += `<li class="more-row">+${(total - list.length).toLocaleString()} more results — keep typing to narrow down</li>`;
    }
    box.innerHTML = html;
    box.classList.add("show");
    hint.textContent = `${total.toLocaleString()} result${total === 1 ? "" : "s"} found`;
  }

  function choose(i) {
    const item = current[i];
    if (!item) return;
    selected.add(item.text);
    renderChips();
    input.value = "";
    clearBtn.hidden = true;
    render("");
    input.focus();
  }

  function renderChips() {
    chipsEl.innerHTML = [...selected].map(t =>
      `<span class="chip">${escapeHtml(t)} <button data-chip="${escapeHtml(t)}">✕</button></span>`).join("");
  }

  // ---- Events ----
  let debounce;
  input.addEventListener("input", () => {
    clearBtn.hidden = !input.value;
    clearTimeout(debounce);
    debounce = setTimeout(() => render(input.value), 70);
  });

  input.addEventListener("keydown", (e) => {
    const items = box.querySelectorAll("li[data-i]");
    if (!box.classList.contains("show") || items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = Math.min(activeIndex + 1, items.length - 1);
      updateActive(items);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = Math.max(activeIndex - 1, 0);
      updateActive(items);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(activeIndex >= 0 ? activeIndex : 0);
    } else if (e.key === "Escape") {
      box.classList.remove("show");
    }
  });

  function updateActive(items) {
    items.forEach(el => el.classList.remove("active"));
    const el = items[activeIndex];
    if (el) { el.classList.add("active"); el.scrollIntoView({ block: "nearest" }); }
  }

  box.addEventListener("click", (e) => {
    const li = e.target.closest("li[data-i]");
    if (li) choose(Number(li.dataset.i));
  });

  clearBtn.addEventListener("click", () => {
    input.value = "";
    clearBtn.hidden = true;
    render("");
    input.focus();
  });

  chipsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-chip]");
    if (btn) { selected.delete(btn.dataset.chip); renderChips(); }
  });

  tabsEl.addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (!tab) return;
    tabsEl.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    activeCat = tab.dataset.cat;
    render(input.value);
  });

  // Close dropdown on outside click
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".tp-search")) box.classList.remove("show");
  });
})();

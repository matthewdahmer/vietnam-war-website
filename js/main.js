/* ============================================================
   Vietnam History Capstone — Main JS
   Handles: completion tracking via localStorage, progress bar
   ============================================================ */

const STORAGE_KEY = 'vietnam-history-progress';

// Ordered list of all lesson IDs (matches data-lesson-id attributes)
const ALL_LESSONS = [
  'america-before-the-war',
  'vietnam-before-the-war',
  'the-cold-war',
  'war-breaks-out',
  'the-combatants',
  'us-withdrawal',
  'antiwar-protests',
  'civil-rights-black-power',
  'further-activism',
  'postwar-vietnam',
  'legacy-of-the-war'
];

/* ── Load/Save ─────────────────────────────────────────────── */
function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch { return {}; }
}

function saveProgress(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getCompleted() {
  const data = loadProgress();
  return new Set(Object.keys(data).filter(k => data[k]));
}

/* ── Progress bar (courses.html) ──────────────────────────── */
function updateProgressBar() {
  const bar = document.getElementById('progress-bar');
  const label = document.getElementById('progress-label');
  if (!bar && !label) return;

  const completed = getCompleted();
  const count = ALL_LESSONS.filter(id => completed.has(id)).length;
  const total = ALL_LESSONS.length;
  const pct = Math.round((count / total) * 100);

  if (bar) bar.style.width = pct + '%';
  if (label) label.textContent = `${count} of ${total} lessons completed`;
}

/* ── Render checkboxes on courses.html ────────────────────── */
function renderCourseChecks() {
  const completed = getCompleted();
  document.querySelectorAll('.lesson-check[data-lesson-id]').forEach(el => {
    const id = el.dataset.lessonId;
    if (completed.has(id)) el.classList.add('done');
    else el.classList.remove('done');
    el.querySelector('svg').style.display = completed.has(id) ? 'block' : 'none';
  });
}

/* ── Handle checkbox click (courses.html) ─────────────────── */
function bindCourseChecks() {
  document.querySelectorAll('.lesson-check[data-lesson-id]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const id = el.dataset.lessonId;
      const data = loadProgress();
      data[id] = !data[id];
      saveProgress(data);
      renderCourseChecks();
      updateProgressBar();
    });
  });
}

/* ── Render sidebar dots on lesson pages ──────────────────── */
function renderSidebarDots() {
  const completed = getCompleted();
  document.querySelectorAll('.sidebar-dot[data-lesson-id]').forEach(el => {
    const id = el.dataset.lessonId;
    if (completed.has(id)) el.classList.add('done');
    else el.classList.remove('done');
  });
}

/* ── Mark current lesson complete button ──────────────────── */
function bindMarkComplete() {
  const btn = document.getElementById('btn-mark-complete');
  if (!btn) return;
  const lessonId = btn.dataset.lessonId;

  function syncBtn() {
    const completed = getCompleted();
    if (completed.has(lessonId)) {
      btn.textContent = '✓ Completed';
      btn.classList.add('btn-accent');
      btn.classList.remove('btn-outline-accent');
    } else {
      btn.textContent = 'Mark Complete';
      btn.classList.remove('btn-accent');
      btn.classList.add('btn-outline-accent');
    }
  }

  syncBtn();
  btn.addEventListener('click', () => {
    const data = loadProgress();
    data[lessonId] = !data[lessonId];
    saveProgress(data);
    syncBtn();
    renderSidebarDots();
  });
}

/* ── Init ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  updateProgressBar();
  renderCourseChecks();
  bindCourseChecks();
  renderSidebarDots();
  bindMarkComplete();
});

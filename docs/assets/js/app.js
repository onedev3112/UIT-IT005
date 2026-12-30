/* ==========================================================================
   app.js — App bootstrap, Router, Dashboard, Theme, Lightbox, KaTeX & PWA SW
   ========================================================================== */

(function (window) {
  'use strict';

  const THEME_KEY = 'it005_uit_theme_v1';
  let courseData = null;
  let questionsData = null;
  let slidesData = null;
  let progress = null;
  let currentTab = 'dashboard';

  function getProgress() {
    if (!progress) progress = window.IT005Sync.loadProgress();
    return progress;
  }

  function replaceProgress(nextProgress) {
    progress = nextProgress;
    renderDashboard();
    if (courseData) {
      window.IT005Lessons.renderList();
      window.IT005Lessons.renderDetail();
      window.IT005Quiz.render();
    }
  }

  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch (_) {
      // Ignore transient KaTeX issues
    }
  }

  function toast(msg) {
    const host = document.getElementById('toastHost');
    if (!host) return;
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = msg;
    host.appendChild(node);
    setTimeout(() => {
      node.style.opacity = '0';
      node.style.transition = 'opacity 0.25s';
      setTimeout(() => node.remove(), 260);
    }, 2800);
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function switchTab(tab) {
    if (currentTab === 'visuals' && tab !== 'visuals' && window.IT005Visuals) {
      window.IT005Visuals.onTabLeave();
    }
    currentTab = tab;
    document.querySelectorAll('.view-section').forEach((sec) => sec.classList.remove('active'));
    const target = document.getElementById('view-' + tab);
    if (target) target.classList.add('active');

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (tab === 'dashboard') renderDashboard();
    if (tab === 'lessons') window.IT005Lessons.renderDetail();
    if (tab === 'visuals' && window.IT005Visuals) window.IT005Visuals.render();
    if (tab === 'slides' && window.IT005Slides) window.IT005Slides.onTabActivate();
    if (tab === 'quiz') window.IT005Quiz.render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openSlide(deckId, pageNum) {
    switchTab('slides');
    if (window.IT005Slides) window.IT005Slides.openDeck(deckId, pageNum || 1);
  }

  function openSim(simId) {
    switchTab('visuals');
    if (window.IT005Visuals) window.IT005Visuals.openSim(simId);
  }

  function goToPractice(opts) {
    switchTab('quiz');
    window.IT005Quiz.openPractice(opts);
  }

  function openLightbox(src, caption) {
    const modal = document.getElementById('imgModal');
    const img = document.getElementById('lightboxImg');
    const cap = document.getElementById('lightboxCaption');
    img.src = src;
    cap.textContent = caption || '';
    modal.hidden = false;
  }

  function renderDashboard() {
    const host = document.getElementById('view-dashboard');
    if (!host || !courseData || !questionsData) return;
    const p = getProgress();

    const totalLessons = courseData.lessons.length;
    const watchedCount = Object.keys(p.watchedLessons).filter((id) =>
      courseData.lessons.some((l) => l.id === id)
    ).length;

    const allQs = questionsData.questions;
    const attemptedIds = Object.keys(p.questionStats).filter((id) => p.questionStats[id] && p.questionStats[id].attempts > 0);
    const correctIds = attemptedIds.filter((id) => p.questionStats[id].lastCorrect === true);
    const wrongIds = attemptedIds.filter((id) => p.questionStats[id].lastCorrect === false);
    const accuracy = attemptedIds.length ? Math.round((correctIds.length / attemptedIds.length) * 100) : 0;

    const lastLesson = courseData.lessons.find((l) => l.id === p.lastLessonId) || courseData.lessons[0];

    const chapterCardsHtml = courseData.chapters
      .map((ch) => {
        const chLessons = courseData.lessons.filter((l) => l.chapterId === ch.id);
        const chWatched = chLessons.filter((l) => p.watchedLessons[l.id]).length;
        const chQs = allQs.filter((q) => q.chapterId === ch.id);
        const chCorrect = chQs.filter((q) => p.questionStats[q.id] && p.questionStats[q.id].lastCorrect).length;
        const pct = chLessons.length ? Math.round((chWatched / chLessons.length) * 100) : 0;

        return `
          <div class="card chapter-card" style="--ch-color:${ch.color};">
            <div>
              <h3>${escapeHtml(ch.title)}</h3>
              <p>${escapeHtml(ch.description)}</p>
              <div class="chapter-meta">
                <span class="badge badge-primary">${escapeHtml(ch.scopeTag)}</span>
                <span class="badge">${escapeHtml(ch.weight)}</span>
              </div>
              <div style="margin-top:10px;font-size:0.82rem;color:var(--text-subtle);display:flex;justify-content:space-between;">
                <span>Bài giảng: <strong>${chWatched}/${chLessons.length}</strong></span>
                <span>Đúng: <strong>${chCorrect}/${chQs.length}</strong> câu</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${ch.color};"></div></div>
            </div>
            <div class="chapter-actions">
              <button type="button" class="btn btn-sm btn-soft" data-go-lesson-ch="${ch.id}">🎬 Học ${ch.short}</button>
              <button type="button" class="btn btn-sm btn-primary" data-go-quiz-ch="${ch.id}">📝 Luyện ${ch.short}</button>
            </div>
          </div>
        `;
      })
      .join('');

    const historyHtml = p.examHistory.length
      ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Thời gian</th><th>Điểm (10)</th><th>Số câu đúng</th><th>Thời lượng</th></tr>
            </thead>
            <tbody>
              ${p.examHistory
                .slice(0, 8)
                .map((ex) => {
                  const dt = new Date(ex.timestamp).toLocaleString('vi-VN');
                  const dur = `${Math.floor((ex.durationSec || 0) / 60)}p ${(ex.durationSec || 0) % 60}s`;
                  return `<tr><td>${escapeHtml(dt)}</td><td><strong>${ex.score10}</strong></td><td>${ex.score}/${ex.total}</td><td>${dur}</td></tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `
      : `<div class="empty-card" style="padding:20px 10px;">Chưa có lượt thi thử nào. Bấm <strong>Thi thử 40 câu / 75 phút</strong> để đánh giá năng lực!</div>`;

    host.innerHTML = `
      <div class="card hero-banner">
        <div>
          <h1>Ôn thi Cuối kỳ IT005 — Nhập môn Mạng máy tính</h1>
          <p>${escapeHtml(courseData.meta.examFormat.note)}</p>
        </div>
        <div class="hero-actions">
          <button type="button" class="btn btn-primary" id="btnContinueLearn">
            ▶ Học tiếp: Bài ${lastLesson.order}
          </button>
          <button type="button" class="btn btn-soft" id="btnQuickVisuals">
            🔬 Mô phỏng động (8)
          </button>
          <button type="button" class="btn btn-soft" id="btnQuickSlides">
            📑 Xem Slide PDF (12)
          </button>
          <button type="button" class="btn btn-danger" id="btnReviewWrong" ${wrongIds.length ? '' : 'disabled'}>
            🔁 Ôn câu sai (${wrongIds.length})
          </button>
          <button type="button" class="btn btn-soft" id="btnQuickExam">
            ⏱️ Thi thử 40 câu
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="card kpi-card">
          <span class="kpi-label">Bài giảng đã xem</span>
          <span class="kpi-value">${watchedCount} / ${totalLessons}</span>
          <span class="kpi-sub">${Math.round((watchedCount / totalLessons) * 100)}% lộ trình video</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Câu hỏi đã làm</span>
          <span class="kpi-value">${attemptedIds.length} / ${allQs.length}</span>
          <span class="kpi-sub">Ngân hàng 4 dạng chuẩn UIT</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Đúng / Sai hiện tại</span>
          <span class="kpi-value"><span style="color:var(--success);">${correctIds.length}</span> / <span style="color:var(--danger);">${wrongIds.length}</span></span>
          <span class="kpi-sub">Dựa theo lần làm gần nhất</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Độ chính xác</span>
          <span class="kpi-value">${accuracy}%</span>
          <span class="kpi-sub">${p.examHistory.length} lượt thi thử đã lưu</span>
        </div>
      </div>

      <h2 class="section-title">📚 Tiến độ theo từng Chương (Phạm vi thi Cuối kỳ)</h2>
      <div class="chapter-grid">${chapterCardsHtml}</div>

      <div class="dash-two-col">
        <div class="card">
          <h2 class="section-title">📈 Lịch sử thi thử gần đây</h2>
          ${historyHtml}
        </div>

        <div class="card">
          <h2 class="section-title">🎯 Giới hạn thi chính thức (đã loại phần không thi)</h2>
          <strong style="font-size:0.86rem;color:var(--success);">✅ Trong phạm vi thi:</strong>
          <ul class="scope-list">
            ${courseData.meta.scopeSummary.included.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
          <strong style="display:block;margin-top:10px;font-size:0.86rem;color:var(--danger);">🚫 Đã loại khỏi câu hỏi &amp; đề ôn:</strong>
          <ul class="scope-list">
            ${courseData.meta.scopeSummary.excluded.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;

    host.querySelector('#btnContinueLearn').addEventListener('click', () => {
      switchTab('lessons');
      window.IT005Lessons.openLesson(lastLesson.id, 'all');
    });
    host.querySelector('#btnQuickVisuals').addEventListener('click', () => switchTab('visuals'));
    host.querySelector('#btnQuickSlides').addEventListener('click', () => switchTab('slides'));
    host.querySelector('#btnReviewWrong').addEventListener('click', () => {
      goToPractice({ chapter: 'all', type: 'all', source: 'all', onlyWrong: true });
    });
    host.querySelector('#btnQuickExam').addEventListener('click', () => {
      switchTab('quiz');
      window.IT005Quiz.startExamMode();
    });

    host.querySelectorAll('[data-go-lesson-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab('lessons');
        window.IT005Lessons.openChapter(btn.dataset.goLessonCh);
      });
    });
    host.querySelectorAll('[data-go-quiz-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        goToPractice({ chapter: btn.dataset.goQuizCh, type: 'all', source: 'all', onlyWrong: false });
      });
    });
  }

  function wireGlobalUI() {
    document.getElementById('brandHomeBtn').addEventListener('click', () => switchTab('dashboard'));
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Sync Modal
    const syncModal = document.getElementById('syncModal');
    const syncBody = document.getElementById('syncModalBody');
    const openSync = () => {
      window.IT005Sync.renderSyncModal(syncBody);
      syncModal.hidden = false;
    };
    document.getElementById('openSyncBtn').addEventListener('click', openSync);
    const mobSync = document.getElementById('mobileSyncBtn');
    if (mobSync) mobSync.addEventListener('click', openSync);
    document.getElementById('closeSyncBtn').addEventListener('click', () => { syncModal.hidden = true; });
    syncModal.addEventListener('click', (e) => { if (e.target === syncModal) syncModal.hidden = true; });

    // Lightbox Modal
    const imgModal = document.getElementById('imgModal');
    document.getElementById('closeImgBtn').addEventListener('click', () => { imgModal.hidden = true; });
    imgModal.addEventListener('click', (e) => { if (e.target === imgModal) imgModal.hidden = true; });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        syncModal.hidden = true;
        imgModal.hidden = true;
      }
    });
  }

  function registerSW() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }
  }

  async function clearCacheAndReload() {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch (_) {}
    location.reload();
  }

  async function bootstrap() {
    registerSW();
    try {
      initTheme();
      wireGlobalUI();
      progress = window.IT005Sync.loadProgress();

      const [cRes, qRes, sRes] = await Promise.all([
        fetch('./data/course.json'),
        fetch('./data/questions.json'),
        fetch('./data/slides.json')
      ]);
      if (!cRes.ok || !qRes.ok || !sRes.ok) throw new Error('HTTP ' + cRes.status + '/' + qRes.status + '/' + sRes.status);
      courseData = await cRes.json();
      questionsData = await qRes.json();
      slidesData = await sRes.json();

      window.IT005Lessons.init(courseData);
      if (window.IT005Slides) window.IT005Slides.init(courseData, slidesData);
      if (window.IT005Visuals) window.IT005Visuals.init(courseData);
      window.IT005Quiz.init(courseData, questionsData);
      renderDashboard();
      switchTab('dashboard');

      // Optional silent Gist auto-sync on load if configured
      const gcfg = window.IT005Sync.loadGistConfig();
      if (gcfg.autoSync && gcfg.token && gcfg.gistId) {
        window.IT005Sync.syncWithGist({ silent: true }).catch(() => {});
      }
    } catch (err) {
      const loading = document.getElementById('view-loading');
      if (loading) {
        loading.innerHTML = `<div class="card empty-card"><h3>Không tải được dữ liệu ứng dụng</h3><p>${escapeHtml(err.message || String(err))}</p><p><button type="button" class="btn btn-primary btn-sm" id="btnForceResetCache">🔄 Xóa cache cũ &amp; Tải lại</button></p></div>`;
        const btn = document.getElementById('btnForceResetCache');
        if (btn) btn.addEventListener('click', clearCacheAndReload);
      }
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  window.IT005App = {
    getProgress,
    replaceProgress,
    renderMath,
    renderDashboard,
    switchTab,
    openSlide,
    openSim,
    goToPractice,
    openLightbox,
    toast
  };

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);

/* ==========================================================================
   slides.js — In-App PDF.js Slide Viewer (Desktop + Mobile Canvas Renderer)
   Supports chapter filter, 12 canonical IT005 PDFs, section bookmarks,
   HiDPI canvas zoom, touch swipe, keyboard navigation, and direct lesson links.
   ========================================================================== */

(function (window) {
  'use strict';

  const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';

  let slidesData = null;
  let courseData = null;
  let activeChapter = 'all';
  let activeDeckId = 'T1';
  let currentPage = 1;
  let totalPages = 1;
  let zoomMode = 'fit'; // 'fit' | number (0.75..2.2)
  let pdfDocCache = {}; // { deckId: PDFDocumentProxy }
  let currentRenderTask = null;
  let activeLoadingTask = null;
  let renderSeq = 0;
  let initialized = false;
  let touchStartX = 0;

  function init(course, slides) {
    courseData = course;
    slidesData = slides;
    if (slides && slides.decks && slides.decks.length) {
      activeDeckId = slides.decks[0].id;
    }

    if (!initialized) {
      initialized = true;
      document.addEventListener('keydown', (e) => {
        const sec = document.getElementById('view-slides');
        if (!sec || !sec.classList.contains('active')) return;
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
          e.preventDefault();
          goPage(currentPage + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          goPage(currentPage - 1);
        }
      });

      let resizeTimer = null;
      window.addEventListener('resize', () => {
        const sec = document.getElementById('view-slides');
        if (!sec || !sec.classList.contains('active') || zoomMode !== 'fit') return;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => renderCurrentPage(), 180);
      });
    }

    renderShell();
  }

  function getDeck(id) {
    if (!slidesData || !slidesData.decks) return null;
    return slidesData.decks.find((d) => d.id === id) || slidesData.decks[0];
  }

  function openDeck(deckId, pageNum) {
    const deck = getDeck(deckId);
    if (!deck) return;
    activeDeckId = deck.id;
    activeChapter = 'all';
    currentPage = Math.max(1, Math.min(deck.pages || 999, Number(pageNum) || 1));
    renderShell();
    loadAndRenderDeck(deck, currentPage);
  }

  function onTabActivate() {
    const deck = getDeck(activeDeckId);
    if (!deck) return;
    if (!document.getElementById('slideCanvas')) {
      renderShell();
    }
    loadAndRenderDeck(deck, currentPage);
  }

  function renderShell() {
    const host = document.getElementById('view-slides');
    if (!host || !slidesData || !courseData) return;

    const deck = getDeck(activeDeckId);
    const filteredDecks = slidesData.decks.filter(
      (d) => activeChapter === 'all' || d.chapterId === activeChapter
    );

    const chapterChips = [{ id: 'all', label: `Tất cả (${slidesData.decks.length})` }]
      .concat(courseData.chapters.map((c) => ({ id: c.id, label: c.short })))
      .map(
        (c) =>
          `<button type="button" class="chip ${activeChapter === c.id ? 'active' : ''}" data-sch="${c.id}">${c.label}</button>`
      )
      .join('');

    const deckListHtml = filteredDecks
      .map((d) => {
        const ch = courseData.chapters.find((c) => c.id === d.chapterId);
        const isAct = d.id === activeDeckId;
        return `
          <button type="button" class="lesson-item ${isAct ? 'active' : ''}" data-deck="${d.id}">
            <div class="lesson-item-top">
              <span><strong>${escapeHtml(d.code)}</strong> · ${ch ? ch.short : ''}</span>
              <span>${d.pages} tr. · ${d.sizeMB} MB</span>
            </div>
            <div class="lesson-item-title">${escapeHtml(d.shortTitle)}</div>
          </button>
        `;
      })
      .join('');

    const bookmarksHtml = (deck.bookmarks || [])
      .map(
        (b) =>
          `<button type="button" class="chip slide-bm-btn ${currentPage === b.page ? 'active' : ''}" data-bm-page="${b.page}">🔖 ${escapeHtml(b.label)} <small>(tr.${b.page})</small></button>`
      )
      .join('');

    host.innerHTML = `
      <div class="slides-layout">
        <aside class="slides-sidebar card" aria-label="Danh sách bộ slide">
          <div class="sidebar-head">
            <h2>📑 Thư viện Slide PDF (${slidesData.decks.length} bộ)</h2>
            <p class="slide-side-note">Bám đúng mã nguồn trích dẫn trong bài giảng &amp; đề thi.</p>
            <div class="chip-row" id="slideChapterChips">${chapterChips}</div>
          </div>
          <div class="lesson-list" id="slideDeckList">${deckListHtml}</div>
        </aside>

        <section class="slide-viewer-col">
          <div class="card slide-viewer-card" id="slideViewerCard">
            <div class="slide-header">
              <div>
                <div class="q-badges">
                  <span class="badge badge-primary">${escapeHtml(deck.code)}</span>
                  <span class="badge">${deck.pages} trang · ${deck.sizeMB} MB</span>
                </div>
                <h1 class="slide-title">${escapeHtml(deck.title)}</h1>
                <p class="slide-scope-note">${escapeHtml(deck.scopeNote)}</p>
              </div>
              <div class="slide-top-actions">
                <a class="btn btn-sm btn-soft" href="${deck.file}" target="_blank" rel="noopener noreferrer">↗ Mở PDF gốc</a>
                <a class="btn btn-sm" href="${deck.file}" download>⬇ Tải về</a>
              </div>
            </div>

            ${
              bookmarksHtml
                ? `<div class="slide-bookmarks" id="slideBookmarks">
                    <span class="bm-label">Nhảy nhanh mục trọng tâm:</span>
                    ${bookmarksHtml}
                  </div>`
                : ''
            }

            <div class="slide-toolbar">
              <div class="slide-nav-group">
                <button type="button" class="btn btn-sm" id="btnSlidePrev">← Trước</button>
                <div class="slide-page-box">
                  <span>Trang</span>
                  <input type="number" id="slidePageInput" min="1" max="${deck.pages}" value="${currentPage}" aria-label="Số trang slide" />
                  <span id="slidePageTotal">/ ${deck.pages}</span>
                </div>
                <button type="button" class="btn btn-sm btn-primary" id="btnSlideNext">Sau →</button>
              </div>

              <div class="slide-zoom-group">
                <button type="button" class="btn btn-sm" id="btnZoomOut" title="Thu nhỏ">−</button>
                <button type="button" class="btn btn-sm" id="btnZoomFit" title="Vừa khung">Vừa khung</button>
                <button type="button" class="btn btn-sm" id="btnZoomIn" title="Phóng to">+</button>
                <button type="button" class="btn btn-sm" id="btnSlideFs" title="Toàn màn hình">⛶</button>
              </div>
            </div>

            <div class="slide-stage" id="slideStage">
              <div class="slide-loading" id="slideLoading">
                <div class="spinner" aria-hidden="true"></div>
                <p id="slideLoadingText">Đang tải slide ${escapeHtml(deck.code)}...</p>
              </div>
              <canvas id="slideCanvas" class="slide-canvas"></canvas>
              <div class="slide-error" id="slideError" hidden></div>
            </div>

            <div class="slide-hint">
              💡 Mẹo: Trên máy tính dùng phím <code>←</code> / <code>→</code> để chuyển trang nhanh; trên điện thoại vuốt trái/phải ngay trên slide.
            </div>
          </div>
        </section>
      </div>
    `;

    // Wire chapter filter chips
    host.querySelectorAll('#slideChapterChips [data-sch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChapter = btn.dataset.sch;
        renderShell();
        loadAndRenderDeck(getDeck(activeDeckId), currentPage);
      });
    });

    // Wire deck switcher
    host.querySelectorAll('#slideDeckList [data-deck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextDeck = getDeck(btn.dataset.deck);
        if (!nextDeck) return;
        activeDeckId = nextDeck.id;
        currentPage = 1;
        renderShell();
        loadAndRenderDeck(nextDeck, 1);
        if (window.innerWidth <= 960) {
          const card = document.getElementById('slideViewerCard');
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Wire bookmarks
    host.querySelectorAll('[data-bm-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        goPage(Number(btn.dataset.bmPage));
      });
    });

    // Wire pagination & zoom
    host.querySelector('#btnSlidePrev').addEventListener('click', () => goPage(currentPage - 1));
    host.querySelector('#btnSlideNext').addEventListener('click', () => goPage(currentPage + 1));

    const pageInput = host.querySelector('#slidePageInput');
    pageInput.addEventListener('change', () => goPage(Number(pageInput.value)));
    pageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        goPage(Number(pageInput.value));
      }
    });

    host.querySelector('#btnZoomOut').addEventListener('click', () => {
      const base = zoomMode === 'fit' ? 1.0 : zoomMode;
      zoomMode = Math.max(0.6, +(base - 0.2).toFixed(2));
      renderCurrentPage();
    });
    host.querySelector('#btnZoomIn').addEventListener('click', () => {
      const base = zoomMode === 'fit' ? 1.0 : zoomMode;
      zoomMode = Math.min(2.2, +(base + 0.2).toFixed(2));
      renderCurrentPage();
    });
    host.querySelector('#btnZoomFit').addEventListener('click', () => {
      zoomMode = 'fit';
      renderCurrentPage();
    });

    host.querySelector('#btnSlideFs').addEventListener('click', () => {
      const card = document.getElementById('slideViewerCard');
      if (!card) return;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (card.requestFullscreen) {
        card.requestFullscreen().catch(() => {});
      }
    });

    // Touch swipe on mobile stage
    const stage = host.querySelector('#slideStage');
    stage.addEventListener('touchstart', (e) => {
      if (e.changedTouches && e.changedTouches.length) {
        touchStartX = e.changedTouches[0].clientX;
      }
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 55) {
        if (dx < 0) goPage(currentPage + 1);
        else goPage(currentPage - 1);
      }
    }, { passive: true });
  }

  function updateControls() {
    const input = document.getElementById('slidePageInput');
    const totalEl = document.getElementById('slidePageTotal');
    const prevBtn = document.getElementById('btnSlidePrev');
    const nextBtn = document.getElementById('btnSlideNext');
    if (input) {
      input.value = currentPage;
      input.max = totalPages;
    }
    if (totalEl) totalEl.textContent = `/ ${totalPages}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;

    document.querySelectorAll('#slideBookmarks [data-bm-page]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.bmPage) === currentPage);
    });
  }

  function goPage(num) {
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(1, Math.min(totalPages, Math.floor(num)));
    if (clamped === currentPage && pdfDocCache[activeDeckId]) {
      updateControls();
      return;
    }
    currentPage = clamped;
    updateControls();
    renderCurrentPage();
  }

  async function loadAndRenderDeck(deck, pageNum) {
    const seq = ++renderSeq;
    const loadingEl = document.getElementById('slideLoading');
    const loadingTxt = document.getElementById('slideLoadingText');
    const errEl = document.getElementById('slideError');
    const canvas = document.getElementById('slideCanvas');

    if (errEl) errEl.hidden = true;
    if (loadingEl) loadingEl.hidden = false;
    if (canvas) canvas.style.opacity = '0.35';

    // Check PDF.js availability
    if (!window.pdfjsLib) {
      if (loadingEl) loadingEl.hidden = true;
      if (errEl) {
        errEl.hidden = false;
        errEl.innerHTML = `
          <p>Không tải được thư viện PDF.js (có thể do đang ngoại tuyến lần đầu).</p>
          <a class="btn btn-primary btn-sm" href="${deck.file}" target="_blank" rel="noopener noreferrer">↗ Mở trực tiếp file PDF (${escapeHtml(deck.code)})</a>
        `;
      }
      return;
    }

    if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    }

    try {
      let pdfDoc = pdfDocCache[deck.id];
      if (!pdfDoc) {
        if (activeLoadingTask) {
          try { activeLoadingTask.destroy(); } catch (_) {}
          activeLoadingTask = null;
        }
        if (loadingTxt) loadingTxt.textContent = `Đang tải ${deck.code} (${deck.sizeMB} MB)...`;
        const task = window.pdfjsLib.getDocument({
          url: deck.file,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
          cMapPacked: true
        });
        activeLoadingTask = task;
        task.onProgress = (p) => {
          if (seq !== renderSeq) return;
          if (p.total && loadingTxt) {
            const pct = Math.min(100, Math.round((p.loaded / p.total) * 100));
            loadingTxt.textContent = `Đang tải ${deck.code}... ${pct}%`;
          }
        };
        pdfDoc = await task.promise;
        if (activeLoadingTask === task) activeLoadingTask = null;
        pdfDocCache[deck.id] = pdfDoc;
      }

      if (seq !== renderSeq) return;
      totalPages = pdfDoc.numPages;
      currentPage = Math.max(1, Math.min(totalPages, pageNum || 1));
      updateControls();
      await renderCurrentPage();
    } catch (err) {
      if (seq !== renderSeq) return;
      if (loadingEl) loadingEl.hidden = true;
      if (errEl) {
        errEl.hidden = false;
        errEl.innerHTML = `
          <p>Không thể hiển thị slide trong khung (${escapeHtml(err.message || 'Lỗi tải PDF')}).</p>
          <a class="btn btn-primary btn-sm" href="${deck.file}" target="_blank" rel="noopener noreferrer">↗ Mở file PDF trực tiếp</a>
        `;
      }
    }
  }

  async function renderCurrentPage() {
    const pdfDoc = pdfDocCache[activeDeckId];
    const canvas = document.getElementById('slideCanvas');
    const stage = document.getElementById('slideStage');
    const loadingEl = document.getElementById('slideLoading');
    if (!pdfDoc || !canvas || !stage) return;

    if (currentRenderTask) {
      try { currentRenderTask.cancel(); } catch (_) {}
      currentRenderTask = null;
    }

    try {
      const page = await pdfDoc.getPage(currentPage);
      const baseViewport = page.getViewport({ scale: 1 });
      const stageWidth = Math.max(260, stage.clientWidth - 20);
      const fitScale = stageWidth / baseViewport.width;
      const scale = zoomMode === 'fit' ? Math.min(fitScale, 1.8) : fitScale * zoomMode;
      const viewport = page.getViewport({ scale });

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = Math.floor(viewport.width) + 'px';
      canvas.style.height = Math.floor(viewport.height) + 'px';

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      currentRenderTask = page.render({ canvasContext: ctx, viewport });
      await currentRenderTask.promise;
      currentRenderTask = null;

      if (loadingEl) loadingEl.hidden = true;
      canvas.style.opacity = '1';
      updateControls();
    } catch (err) {
      if (err && err.name === 'RenderingCancelledException') return;
      if (loadingEl) loadingEl.hidden = true;
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  window.IT005Slides = {
    init,
    openDeck,
    onTabActivate
  };
})(window);

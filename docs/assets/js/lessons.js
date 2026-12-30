/* ==========================================================================
   lessons.js — Video embed (youtube-nocookie), Vietnamese-safe search
                (never loses focus), structured lesson notes & progress
   ========================================================================== */

(function (window) {
  'use strict';

  let courseData = null;
  let activeLessonId = 'L01';
  let activeChapterFilter = 'all';
  let searchQuery = '';
  let initialized = false;

  const LESSON_LINKS = {
    L01: { slide: { deckId: 'T1', page: 46, label: 'Slide T1 tr.46' }, sim: { id: 'ch1-transfer', label: 'Mô phỏng Truyền file & Store-and-Forward' } },
    L02: { slide: { deckId: 'T2', page: 4, label: 'Slide T2 tr.4' }, sim: { id: 'ch2-http-dns', label: 'Mô phỏng HTTP & DNS' } },
    L03: { slide: { deckId: 'T2', page: 19, label: 'Slide T2 tr.19' }, sim: { id: 'ch2-http-dns', label: 'Mô phỏng HTTP Non-Persistent vs Persistent' } },
    L04: { slide: { deckId: 'T2', page: 46, label: 'Slide T2 tr.46' }, sim: { id: 'ch2-http-dns', label: 'Mô phỏng DNS Iterative vs Recursive' } },
    L05: { slide: { deckId: 'T3', page: 8, label: 'Slide T3 tr.8' }, sim: { id: 'ch3-gbn-sr', label: 'Mô phỏng Go-Back-N vs Selective Repeat' } },
    L06: { slide: { deckId: 'T3', page: 75, label: 'Slide T3 tr.75' }, sim: { id: 'ch3-tcp-reno', label: 'Mô phỏng TCP Handshake & TCP Reno' } },
    L07: { slide: { deckId: 'T4', page: 5, label: 'Slide T4 tr.5' }, sim: { id: 'ch4-frag-nat', label: 'Mô phỏng Phân mảnh IPv4 & NAT' } },
    L08: { slide: { deckId: 'LMS4_SUBNET', page: 1, label: 'Slide LMS4 Subnet' }, sim: { id: 'ch4-frag-nat', label: 'Mô phỏng Phân mảnh IPv4' } },
    L09: { slide: { deckId: 'T4', page: 59, label: 'Slide T4 tr.59' }, sim: { id: 'ch4-frag-nat', label: 'Mô phỏng Chuyển đổi NAT (LAN↔WAN)' } },
    L10: { slide: { deckId: 'T4', page: 91, label: 'Slide T4 tr.91' }, sim: { id: 'ch4-dijkstra', label: 'Mô phỏng Thuật toán Dijkstra từng bước' } },
    L11: { slide: { deckId: 'T5', page: 12, label: 'Slide T5 tr.12' }, sim: { id: 'ch5-csma', label: 'Mô phỏng CSMA/CD vs CSMA/CA' } },
    L12: { slide: { deckId: 'T5', page: 44, label: 'Slide T5 tr.44' }, sim: { id: 'ch5-mac-ip-switch', label: 'Mô phỏng Truy vết MAC/IP & Switch tự học' } },
    L13: { slide: { deckId: 'T4', page: 54, label: 'Xem Thư viện Slide' }, sim: { id: 'ch5-mac-ip-switch', label: 'Mở Phòng Mô phỏng (8 quy trình)' } }
  };

  function foldVi(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function init(course) {
    courseData = course;
    const progress = window.IT005App.getProgress();
    if (progress.lastLessonId && course.lessons.some((l) => l.id === progress.lastLessonId)) {
      activeLessonId = progress.lastLessonId;
    } else if (course.lessons.length) {
      activeLessonId = course.lessons[0].id;
    }

    if (!initialized) {
      initialized = true;
      const searchInput = document.getElementById('lessonSearchInput');
      if (searchInput) {
        // Only update the list container — NEVER replace or re-render the input itself!
        searchInput.addEventListener('input', (e) => {
          searchQuery = e.target.value || '';
          renderList();
        });
      }
      renderChapterChips();
    }

    renderList();
    renderDetail();
  }

  function openLesson(lessonId, chapterFilter) {
    if (chapterFilter) {
      activeChapterFilter = chapterFilter;
      renderChapterChips();
    }
    if (lessonId && courseData && courseData.lessons.some((l) => l.id === lessonId)) {
      activeLessonId = lessonId;
      const prog = window.IT005App.getProgress();
      prog.lastLessonId = activeLessonId;
      window.IT005Sync.saveProgress(prog, true);
    }
    renderList();
    renderDetail();
  }

  function openChapter(chapterId) {
    activeChapterFilter = chapterId || 'all';
    renderChapterChips();
    const first = courseData.lessons.find((l) => chapterId === 'all' || l.chapterId === chapterId);
    if (first) {
      activeLessonId = first.id;
      const prog = window.IT005App.getProgress();
      prog.lastLessonId = activeLessonId;
      window.IT005Sync.saveProgress(prog, true);
    }
    renderList();
    renderDetail();
  }

  function renderChapterChips() {
    const host = document.getElementById('lessonChapterFilter');
    if (!host || !courseData) return;
    const items = [{ id: 'all', label: 'Tất cả (13)' }].concat(
      courseData.chapters.map((c) => ({ id: c.id, label: c.short }))
    );
    host.innerHTML = items
      .map(
        (it) =>
          `<button type="button" class="chip ${activeChapterFilter === it.id ? 'active' : ''}" data-ch="${it.id}">${it.label}</button>`
      )
      .join('');
    host.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChapterFilter = btn.dataset.ch;
        renderChapterChips();
        renderList();
      });
    });
  }

  function matchesSearch(lesson, q) {
    if (!q.trim()) return true;
    const needle = foldVi(q.trim());
    const blob = [
      lesson.title,
      lesson.videoTitle,
      lesson.bigPicture,
      ...(lesson.corePoints || []),
      ...(lesson.traps || []),
      ...(lesson.sources || []),
      ...(lesson.formulas || []).map((f) => f.name + ' ' + f.note)
    ].join(' ');
    return foldVi(blob).includes(needle);
  }

  function renderList() {
    const listHost = document.getElementById('lessonList');
    if (!listHost || !courseData) return;
    const prog = window.IT005App.getProgress();

    const filtered = courseData.lessons.filter((l) => {
      const chOk = activeChapterFilter === 'all' || l.chapterId === activeChapterFilter;
      return chOk && matchesSearch(l, searchQuery);
    });

    if (!filtered.length) {
      listHost.innerHTML = `<div class="empty-card" style="padding:18px 8px;">Không tìm thấy bài phù hợp với "<strong>${escapeHtml(searchQuery)}</strong>".</div>`;
      return;
    }

    listHost.innerHTML = filtered
      .map((l) => {
        const watched = Boolean(prog.watchedLessons[l.id]);
        const ch = courseData.chapters.find((c) => c.id === l.chapterId);
        const isActive = l.id === activeLessonId;
        return `
          <button type="button" class="lesson-item ${isActive ? 'active' : ''}" data-lesson="${l.id}">
            <div class="lesson-item-top">
              <span><strong>${ch ? ch.short : ''}</strong> · Bài ${l.order} · ${l.duration}</span>
              <span>${watched ? '✅ Đã xem' : '○ Chưa xem'}</span>
            </div>
            <div class="lesson-item-title">${escapeHtml(l.title)}</div>
          </button>
        `;
      })
      .join('');

    listHost.querySelectorAll('.lesson-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLesson(btn.dataset.lesson);
        if (window.innerWidth <= 960) {
          const detail = document.getElementById('lessonDetail');
          if (detail) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function renderDetail() {
    const host = document.getElementById('lessonDetail');
    if (!host || !courseData) return;
    const lesson = courseData.lessons.find((l) => l.id === activeLessonId) || courseData.lessons[0];
    if (!lesson) return;

    const prog = window.IT005App.getProgress();
    const watched = Boolean(prog.watchedLessons[lesson.id]);
    const ch = courseData.chapters.find((c) => c.id === lesson.chapterId);
    const idx = courseData.lessons.findIndex((l) => l.id === lesson.id);
    const prevLesson = idx > 0 ? courseData.lessons[idx - 1] : null;
    const nextLesson = idx < courseData.lessons.length - 1 ? courseData.lessons[idx + 1] : null;

    const embedUrl = `https://www.youtube-nocookie.com/embed/${lesson.videoId}?rel=0`;
    const watchUrl = `https://www.youtube.com/watch?v=${lesson.videoId}&list=PLR_lAgRntVcPuIvmWH2ygocb0zJJTkA-n`;
    const lLink = LESSON_LINKS[lesson.id] || null;

    const priorityBadge =
      lesson.priority === 'TRỌNG TÂM CK'
        ? '<span class="badge badge-danger">🔥 TRỌNG TÂM CK</span>'
        : `<span class="badge badge-primary">${escapeHtml(lesson.priority)}</span>`;

    const formulasHtml = (lesson.formulas || [])
      .map(
        (f) => `
          <div class="formula-item">
            <div class="f-name">${escapeHtml(f.name)}</div>
            <div class="f-expr">${f.expr}</div>
            <div class="f-note">${f.note}</div>
          </div>
        `
      )
      .join('');

    const imagesHtml = (lesson.images || [])
      .map(
        (im) => `
          <figure class="lesson-img-card" data-zoom-src="${im.src}" data-zoom-cap="${escapeAttr(im.caption)}">
            <img src="${im.src}" alt="${escapeAttr(im.caption)}" loading="lazy" />
            <figcaption>🔍 Bấm để phóng to — ${escapeHtml(im.caption)}</figcaption>
          </figure>
        `
      )
      .join('');

    host.innerHTML = `
      <div class="card">
        <div class="lesson-header-bar">
          <div>
            <div class="q-badges">
              <span class="badge">${ch ? escapeHtml(ch.title) : ''}</span>
              ${priorityBadge}
              <span class="badge">⏱ ${escapeHtml(lesson.duration)}</span>
            </div>
            <h1>${escapeHtml(lesson.title)}</h1>
          </div>
          <div class="hero-actions">
            <button type="button" class="btn ${watched ? 'btn-success' : 'btn-primary'}" id="btnToggleWatched">
              ${watched ? '✅ Đã học xong bài này' : '☑️ Đánh dấu đã xem'}
            </button>
            ${
              lLink
                ? `<button type="button" class="btn btn-soft" id="btnOpenLessonSlide">📑 ${escapeHtml(lLink.slide.label)}</button>
                   <button type="button" class="btn btn-soft" id="btnOpenLessonSim">🔬 Mô phỏng</button>`
                : ''
            }
            <button type="button" class="btn btn-soft" id="btnPracticeChapter">
              📝 Luyện đề ${ch ? ch.short : ''}
            </button>
          </div>
        </div>

        <div class="lesson-block">
          <div class="video-wrapper">
            <iframe
              src="${embedUrl}"
              title="${escapeAttr(lesson.videoTitle)}"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            ></iframe>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.84rem;color:var(--text-subtle);">
            <span>🎬 Video gốc: <strong>${escapeHtml(lesson.videoTitle)}</strong></span>
            <a href="${watchUrl}" target="_blank" rel="noopener noreferrer">Mở trực tiếp trên YouTube ↗</a>
          </div>
        </div>

        <div class="lesson-block">
          <h3>🌍 Bức tranh lớn (Hiểu nhanh cho người mới)</h3>
          <div class="callout">${lesson.bigPicture}</div>
        </div>

        <div class="lesson-block">
          <h3>📌 Kiến thức cốt lõi (Tiếng Việt &amp; thuật ngữ chuẩn)</h3>
          <ul class="core-list">
            ${(lesson.corePoints || []).map((pt) => `<li>${pt}</li>`).join('')}
          </ul>
          ${imagesHtml}
        </div>

        ${
          formulasHtml
            ? `<div class="lesson-block">
                <h3>🧮 Công thức &amp; Quy tắc tính chuẩn</h3>
                <div class="formula-list">${formulasHtml}</div>
              </div>`
            : ''
        }

        <div class="lesson-block">
          <h3>⚠️ Bẫy đề thi &amp; Lưu ý lỗi slide/đề gốc</h3>
          <div class="callout callout-warn">
            <ul class="core-list" style="margin:0;">
              ${(lesson.traps || []).map((t) => `<li>${t}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="lesson-block">
          <h3>📚 Trích dẫn nguồn &amp; số trang PDF (tính từ 1)</h3>
          <ul class="scope-list">
            ${(lesson.sources || []).map((s) => `<li><code>${escapeHtml(s)}</code></li>`).join('')}
          </ul>
        </div>

        <div class="q-nav-footer">
          <button type="button" class="btn btn-sm" id="btnPrevLesson" ${prevLesson ? '' : 'disabled'}>
            ← ${prevLesson ? 'Bài ' + prevLesson.order : 'Đầu danh sách'}
          </button>
          <button type="button" class="btn btn-sm btn-primary" id="btnNextLesson" ${nextLesson ? '' : 'disabled'}>
            ${nextLesson ? 'Tiếp: Bài ' + nextLesson.order + ' →' : 'Đã hết 13 bài'}
          </button>
        </div>
      </div>
    `;

    host.querySelector('#btnToggleWatched').addEventListener('click', () => {
      const p = window.IT005App.getProgress();
      if (p.watchedLessons[lesson.id]) {
        delete p.watchedLessons[lesson.id];
        window.IT005App.toast('Đã bỏ đánh dấu đã xem.');
      } else {
        p.watchedLessons[lesson.id] = Date.now();
        window.IT005App.toast('Tuyệt vời! Đã đánh dấu hoàn thành Bài ' + lesson.order);
      }
      p.lastLessonId = lesson.id;
      window.IT005Sync.saveProgress(p, true);
      renderList();
      renderDetail();
      window.IT005App.renderDashboard();
    });

    host.querySelector('#btnPracticeChapter').addEventListener('click', () => {
      window.IT005App.goToPractice({ chapter: lesson.chapterId });
    });

    if (lLink) {
      const btnSl = host.querySelector('#btnOpenLessonSlide');
      if (btnSl) btnSl.addEventListener('click', () => window.IT005App.openSlide(lLink.slide.deckId, lLink.slide.page));
      const btnSm = host.querySelector('#btnOpenLessonSim');
      if (btnSm) btnSm.addEventListener('click', () => window.IT005App.openSim(lLink.sim.id));
    }

    if (prevLesson) {
      host.querySelector('#btnPrevLesson').addEventListener('click', () => {
        openLesson(prevLesson.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    if (nextLesson) {
      host.querySelector('#btnNextLesson').addEventListener('click', () => {
        openLesson(nextLesson.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    host.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => {
        window.IT005App.openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap || '');
      });
    });

    window.IT005App.renderMath(host);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function escapeAttr(s) {
    return escapeHtml(s);
  }

  window.IT005Lessons = {
    init,
    openLesson,
    openChapter,
    renderList,
    renderDetail
  };
})(window);

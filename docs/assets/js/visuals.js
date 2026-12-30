/* ==========================================================================
   visuals.js — Interactive Visual Process Lab Controller
   Unifies all 8 Ch1-Ch5 simulations with Play/Pause, Step controls, speed,
   live Packet/Header Inspector, and direct jumps to matching Slides & Quizzes.
   ========================================================================== */

(function (window) {
  'use strict';

  const ORDER = [
    'ch1-transfer',
    'ch2-http-dns',
    'ch3-gbn-sr',
    'ch3-tcp-reno',
    'ch4-frag-nat',
    'ch4-dijkstra',
    'ch5-mac-ip-switch',
    'ch5-csma'
  ];

  let courseData = null;
  let activeChapter = 'all';
  let activeSimId = 'ch1-transfer';
  let simStates = {}; // { simId: clonedState }
  let stepIdx = 0;
  let playTimer = null;
  let speedMs = 1900;

  function init(course) {
    courseData = course;
    render();
  }

  function getSim(id) {
    const map = window.IT005VisualSims || {};
    return map[id] || map[ORDER[0]];
  }

  function getSimState(sim) {
    if (!simStates[sim.id]) {
      simStates[sim.id] = JSON.parse(JSON.stringify(sim.defaultState || {}));
    }
    return simStates[sim.id];
  }

  function stopAutoPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  }

  function openSim(simId) {
    stopAutoPlay();
    const sim = getSim(simId);
    if (!sim) return;
    activeSimId = sim.id;
    activeChapter = 'all';
    stepIdx = 0;
    render();
  }

  function onTabLeave() {
    stopAutoPlay();
  }

  function toggleAutoPlay() {
    const sim = getSim(activeSimId);
    const st = getSimState(sim);
    const steps = sim.getSteps(st);
    if (steps.length <= 1) return;

    if (playTimer) {
      stopAutoPlay();
      renderStageOnly();
      return;
    }
    if (stepIdx >= steps.length - 1) {
      stepIdx = 0;
      renderStageOnly();
    }
    playTimer = setInterval(() => {
      const curSim = getSim(activeSimId);
      const curSteps = curSim.getSteps(getSimState(curSim));
      if (stepIdx < curSteps.length - 1) {
        stepIdx++;
        renderStageOnly();
      } else {
        stopAutoPlay();
        renderStageOnly();
      }
    }, speedMs);
    renderStageOnly();
  }

  function render() {
    const host = document.getElementById('view-visuals');
    if (!host || !courseData) return;
    const simsMap = window.IT005VisualSims || {};
    const allSims = ORDER.map((id) => simsMap[id]).filter(Boolean);
    const filtered = allSims.filter((s) => activeChapter === 'all' || s.chapterId === activeChapter);

    const chipsHtml = [{ id: 'all', label: `Tất cả (${allSims.length})` }]
      .concat(courseData.chapters.map((c) => ({ id: c.id, label: c.short })))
      .map(
        (c) =>
          `<button type="button" class="chip ${activeChapter === c.id ? 'active' : ''}" data-vch="${c.id}">${c.label}</button>`
      )
      .join('');

    const listHtml = filtered
      .map((s) => {
        const isAct = s.id === activeSimId;
        return `
          <button type="button" class="lesson-item ${isAct ? 'active' : ''}" data-sim="${s.id}">
            <div class="lesson-item-top">
              <span><strong>${escapeHtml(s.short)}</strong> · Mô phỏng động</span>
              <span>${isAct ? '▶ Đang mở' : 'Xem →'}</span>
            </div>
            <div class="lesson-item-title">${escapeHtml(s.title)}</div>
          </button>
        `;
      })
      .join('');

    host.innerHTML = `
      <div class="visuals-layout">
        <aside class="visuals-sidebar card" aria-label="Danh sách mô phỏng trực quan">
          <div class="sidebar-head">
            <h2>🔬 Mô phỏng trực quan (${allSims.length} quy trình)</h2>
            <p class="slide-side-note">Chạy từng bước để hiểu rõ luồng gói tin thay vì nhìn hình tĩnh trong slide.</p>
            <div class="chip-row" id="visChapterChips">${chipsHtml}</div>
          </div>
          <div class="lesson-list" id="visList">${listHtml}</div>
        </aside>

        <section class="visual-stage-col" id="visualStageCol"></section>
      </div>
    `;

    host.querySelectorAll('#visChapterChips [data-vch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChapter = btn.dataset.vch;
        render();
      });
    });

    host.querySelectorAll('#visList [data-sim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoPlay();
        activeSimId = btn.dataset.sim;
        stepIdx = 0;
        render();
        if (window.innerWidth <= 960) {
          const stEl = document.getElementById('visualStageCol');
          if (stEl) stEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    renderStageOnly();
  }

  function renderStageOnly() {
    const col = document.getElementById('visualStageCol');
    if (!col) return;
    const sim = getSim(activeSimId);
    if (!sim) return;
    const st = getSimState(sim);
    const steps = sim.getSteps(st);
    if (stepIdx >= steps.length) stepIdx = Math.max(0, steps.length - 1);
    const cur = steps[stepIdx];

    const inspHtml = cur.inspector
      ? `<div class="sim-inspector">
          ${Object.entries(cur.inspector)
            .map(
              ([k, v]) => `
                <div class="insp-cell">
                  <span class="insp-k">${escapeHtml(k)}</span>
                  <span class="insp-v">${escapeHtml(v)}</span>
                </div>
              `
            )
            .join('')}
        </div>`
      : '';

    const extraHtml = sim.renderExtra ? sim.renderExtra(cur, st) : '';
    const isMultiStep = steps.length > 1;

    col.innerHTML = `
      <div class="card sim-card">
        <div class="sim-header">
          <div>
            <div class="q-badges">
              <span class="badge badge-primary">${escapeHtml(sim.short)} · Mô phỏng tương tác</span>
              ${isMultiStep ? `<span class="badge">Bước ${stepIdx + 1} / ${steps.length}</span>` : '<span class="badge badge-success">Chế độ tương tác trực tiếp</span>'}
            </div>
            <h1 class="slide-title">${escapeHtml(sim.title)}</h1>
            <p class="slide-scope-note">${escapeHtml(sim.subtitle)}</p>
          </div>
          <div class="slide-top-actions">
            ${
              sim.slideRef
                ? `<button type="button" class="btn btn-sm btn-soft" id="btnSimOpenSlide">📑 Xem Slide (${sim.slideRef.deckId} tr.${sim.slideRef.page})</button>`
                : ''
            }
            <button type="button" class="btn btn-sm btn-primary" id="btnSimPractice">📝 Luyện ${escapeHtml(sim.short)}</button>
          </div>
        </div>

        ${sim.renderControls ? sim.renderControls(st) : ''}

        ${
          isMultiStep
            ? `<div class="sim-playback-bar">
                <div class="sim-play-group">
                  <button type="button" class="btn btn-sm" id="btnSimFirst" ${stepIdx === 0 ? 'disabled' : ''}>⏮ Đầu</button>
                  <button type="button" class="btn btn-sm" id="btnSimPrev" ${stepIdx === 0 ? 'disabled' : ''}>◀ Trước</button>
                  <button type="button" class="btn btn-sm btn-primary" id="btnSimPlay">${playTimer ? '⏸ Tạm dừng' : '▶ Chạy tự động'}</button>
                  <button type="button" class="btn btn-sm" id="btnSimNext" ${stepIdx >= steps.length - 1 ? 'disabled' : ''}>Tiếp ▶</button>
                </div>
                <div class="sim-speed-group">
                  <label for="simSpeedSel">Tốc độ:</label>
                  <select id="simSpeedSel">
                    <option value="2800" ${speedMs === 2800 ? 'selected' : ''}>Chậm (0.7×)</option>
                    <option value="1900" ${speedMs === 1900 ? 'selected' : ''}>Vừa (1×)</option>
                    <option value="1000" ${speedMs === 1000 ? 'selected' : ''}>Nhanh (2×)</option>
                  </select>
                </div>
              </div>`
            : ''
        }

        <div class="sim-canvas-wrap">
          ${sim.renderSVG(cur, st)}
        </div>

        <div class="sim-narration">
          <h3>${escapeHtml(cur.title)}</h3>
          <p>${cur.desc}</p>
        </div>

        ${inspHtml}
        ${extraHtml}
      </div>
    `;

    // Wire mode / preset setters
    col.querySelectorAll('[data-sim-set]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoPlay();
        const [k, v] = btn.dataset.simSet.split(':');
        st[k] = v;
        stepIdx = 0;
        renderStageOnly();
      });
    });

    // Wire interactive action buttons (e.g. TCP Reno +1 RTT, 3 Dup ACKs, Timeout)
    col.querySelectorAll('[data-sim-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (sim.onAction) {
          sim.onAction(st, btn.dataset.simAction);
          renderStageOnly();
        }
      });
    });

    if (isMultiStep) {
      col.querySelector('#btnSimFirst').addEventListener('click', () => { stopAutoPlay(); stepIdx = 0; renderStageOnly(); });
      col.querySelector('#btnSimPrev').addEventListener('click', () => { stopAutoPlay(); stepIdx = Math.max(0, stepIdx - 1); renderStageOnly(); });
      col.querySelector('#btnSimNext').addEventListener('click', () => { stopAutoPlay(); stepIdx = Math.min(steps.length - 1, stepIdx + 1); renderStageOnly(); });
      col.querySelector('#btnSimPlay').addEventListener('click', toggleAutoPlay);
      col.querySelector('#simSpeedSel').addEventListener('change', (e) => {
        speedMs = Number(e.target.value) || 1900;
        if (playTimer) {
          stopAutoPlay();
          toggleAutoPlay();
        }
      });
    }

    const slideBtn = col.querySelector('#btnSimOpenSlide');
    if (slideBtn && sim.slideRef) {
      slideBtn.addEventListener('click', () => {
        window.IT005App.openSlide(sim.slideRef.deckId, sim.slideRef.page);
      });
    }
    const pracBtn = col.querySelector('#btnSimPractice');
    if (pracBtn) {
      pracBtn.addEventListener('click', () => {
        window.IT005App.goToPractice({ chapter: sim.chapterId, type: 'all', source: 'all', onlyWrong: false });
      });
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  window.IT005Visuals = {
    init,
    openSim,
    onTabLeave,
    render
  };
})(window);

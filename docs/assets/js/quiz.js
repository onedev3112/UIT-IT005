/* ==========================================================================
   quiz.js — 4 Question Types (MCQ, True/False, Fill-in, Calc/Essay),
             Practice Mode (filters + wrong-only) & UIT 40q/75m Exam Simulator
   ========================================================================== */

(function (window) {
  'use strict';

  let courseData = null;
  let allQuestions = [];
  let mode = 'practice'; // 'practice' | 'exam'

  // Practice state
  const pState = {
    chapter: 'all',
    type: 'all',
    source: 'all',
    onlyWrong: false,
    pool: [],
    idx: 0,
    submitted: {}, // { qid: { userVal, isCorrect, selfGrade? } }
    scratch: {}    // { qid: text }
  };

  // Exam state (UIT 40 questions / 75 minutes)
  const eState = {
    active: false,
    finished: false,
    questions: [],
    idx: 0,
    answers: {}, // { qid: selectedIndex }
    secondsLeft: 75 * 60,
    startedAt: 0,
    timerId: null,
    lastResult: null
  };

  function init(course, qBank) {
    courseData = course;
    allQuestions = qBank.questions || [];
    rebuildPracticePool(false);
    render();
  }

  function openPractice(opts = {}) {
    mode = 'practice';
    if (opts.chapter !== undefined) pState.chapter = opts.chapter;
    if (opts.type !== undefined) pState.type = opts.type;
    if (opts.source !== undefined) pState.source = opts.source;
    if (opts.onlyWrong !== undefined) pState.onlyWrong = Boolean(opts.onlyWrong);
    rebuildPracticePool(false);
    render();
  }

  function startExamMode() {
    mode = 'exam';
    render();
  }

  // Smart normalizer for Fill-in & Calc answers (case, accents, hyphens, comma/dot)
  function normalizeAnswer(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/,/g, '.')
      .replace(/[-_]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function checkTextAnswer(q, userInput) {
    const uNorm = normalizeAnswer(userInput);
    if (!uNorm) return false;
    const uCompact = uNorm.replace(/\s+/g, '');
    const list = [q.expectedAnswer, ...(q.acceptedAnswers || [])];
    return list.some((acc) => {
      const aNorm = normalizeAnswer(acc);
      if (uNorm === aNorm) return true;
      if (uCompact === aNorm.replace(/\s+/g, '')) return true;
      // Numeric tolerance if both are pure numbers (e.g., 13 vs 13.0)
      const un = Number(uNorm.replace(/[^\d.-]/g, ''));
      const an = Number(aNorm.replace(/[^\d.-]/g, ''));
      if (!Number.isNaN(un) && !Number.isNaN(an) && /^-?\d+(\.\d+)?$/.test(uCompact) && /^-?\d+(\.\d+)?$/.test(aNorm.replace(/\s+/g, ''))) {
        return Math.abs(un - an) < 1e-6;
      }
      return false;
    });
  }

  function getWrongIds() {
    const prog = window.IT005App.getProgress();
    return Object.keys(prog.questionStats).filter(
      (qid) => prog.questionStats[qid] && prog.questionStats[qid].lastCorrect === false
    );
  }

  function recordAttempt(qid, isCorrect, selfGrade) {
    const prog = window.IT005App.getProgress();
    const prev = prog.questionStats[qid] || { attempts: 0, correctCount: 0, lastCorrect: false, updatedAt: 0 };
    prog.questionStats[qid] = {
      attempts: prev.attempts + 1,
      correctCount: prev.correctCount + (isCorrect ? 1 : 0),
      lastCorrect: Boolean(isCorrect),
      updatedAt: Date.now(),
      selfGrade: selfGrade !== undefined ? selfGrade : prev.selfGrade
    };
    window.IT005Sync.saveProgress(prog, true);
    window.IT005App.renderDashboard();
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function rebuildPracticePool(doShuffle) {
    const wrongSet = new Set(getWrongIds());
    let list = allQuestions.filter((q) => {
      if (pState.chapter !== 'all' && q.chapterId !== pState.chapter) return false;
      if (pState.type !== 'all' && q.type !== pState.type) return false;
      if (pState.source !== 'all' && q.sourceKind !== pState.source) return false;
      if (pState.onlyWrong && !wrongSet.has(q.id)) return false;
      return true;
    });
    if (doShuffle) {
      list = shuffleArray(list);
    }
    pState.pool = list;
    pState.idx = 0;
  }

  function typeLabel(t) {
    return (
      {
        mcq: 'Trắc nghiệm A–D',
        tf: 'Đúng / Sai',
        fill: 'Điền từ / Số ngắn',
        calc: 'Tự luận / Tính toán'
      }[t] || t
    );
  }

  function renderTableHtml(tbl) {
    if (!tbl || !tbl.headers) return '';
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr>${tbl.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${tbl.rows.map((r) => `<tr>${r.map((cell) => `<td class="mono">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function render() {
    const host = document.getElementById('view-quiz');
    if (!host || !courseData) return;

    const wrongCount = getWrongIds().length;
    host.innerHTML = `
      <div class="quiz-mode-bar">
        <div class="segmented" role="tablist">
          <button type="button" class="seg-btn ${mode === 'practice' ? 'active' : ''}" id="segPractice">
            🎯 Luyện tập (${allQuestions.length} câu · 4 dạng)
          </button>
          <button type="button" class="seg-btn ${mode === 'exam' ? 'active' : ''}" id="segExam">
            ⏱️ Thi thử chuẩn UIT (40 câu / 75 phút)
          </button>
        </div>
        <div class="q-badges">
          <span class="badge badge-danger">Câu đang sai: ${wrongCount}</span>
        </div>
      </div>
      <div id="quizBody"></div>
    `;

    host.querySelector('#segPractice').addEventListener('click', () => {
      mode = 'practice';
      render();
    });
    host.querySelector('#segExam').addEventListener('click', () => {
      mode = 'exam';
      render();
    });

    const body = host.querySelector('#quizBody');
    if (mode === 'practice') {
      renderPractice(body);
    } else {
      renderExam(body);
    }
    window.IT005App.renderMath(body);
  }

  /* ==================== PRACTICE MODE ==================== */
  function renderPractice(body) {
    const wrongCount = getWrongIds().length;
    const chOpts = [
      `<option value="all" ${pState.chapter === 'all' ? 'selected' : ''}>Tất cả các chương</option>`,
      ...courseData.chapters.map(
        (c) => `<option value="${c.id}" ${pState.chapter === c.id ? 'selected' : ''}>${escapeHtml(c.short + ' — ' + c.title.replace(/^Chương \d+:\s*/, ''))}</option>`
      )
    ].join('');

    body.innerHTML = `
      <div class="card">
        <div class="filter-grid">
          <div class="filter-field">
            <label for="fChapter">Chương</label>
            <select id="fChapter">${chOpts}</select>
          </div>
          <div class="filter-field">
            <label for="fType">Dạng câu hỏi</label>
            <select id="fType">
              <option value="all" ${pState.type === 'all' ? 'selected' : ''}>Tất cả 4 dạng</option>
              <option value="mcq" ${pState.type === 'mcq' ? 'selected' : ''}>Trắc nghiệm A–D</option>
              <option value="tf" ${pState.type === 'tf' ? 'selected' : ''}>Đúng / Sai</option>
              <option value="fill" ${pState.type === 'fill' ? 'selected' : ''}>Điền từ / Số ngắn</option>
              <option value="calc" ${pState.type === 'calc' ? 'selected' : ''}>Tự luận / Tính toán</option>
            </select>
          </div>
          <div class="filter-field">
            <label for="fSource">Nguồn câu hỏi</label>
            <select id="fSource">
              <option value="all" ${pState.source === 'all' ? 'selected' : ''}>Tất cả nguồn</option>
              <option value="real" ${pState.source === 'real' ? 'selected' : ''}>Đề thi cuối kỳ UIT</option>
              <option value="custom" ${pState.source === 'custom' ? 'selected' : ''}>Tự soạn bổ trợ</option>
            </select>
          </div>
          <div class="filter-field" style="display:flex;align-items:flex-end;">
            <button type="button" class="btn btn-soft" id="btnShufflePool" style="width:100%;">🔀 Trộn ngẫu nhiên</button>
          </div>
        </div>

        <div class="filter-actions">
          <label class="toggle-check">
            <input type="checkbox" id="chkOnlyWrong" ${pState.onlyWrong ? 'checked' : ''} />
            <span>Chỉ ôn các câu từng làm sai (${wrongCount})</span>
          </label>
          <span class="badge badge-primary">Đang lọc: ${pState.pool.length} câu</span>
        </div>
      </div>
      <div id="practiceCardHost"></div>
    `;

    body.querySelector('#fChapter').addEventListener('change', (e) => {
      pState.chapter = e.target.value;
      rebuildPracticePool(false);
      renderPractice(body);
      window.IT005App.renderMath(body);
    });
    body.querySelector('#fType').addEventListener('change', (e) => {
      pState.type = e.target.value;
      rebuildPracticePool(false);
      renderPractice(body);
      window.IT005App.renderMath(body);
    });
    body.querySelector('#fSource').addEventListener('change', (e) => {
      pState.source = e.target.value;
      rebuildPracticePool(false);
      renderPractice(body);
      window.IT005App.renderMath(body);
    });
    body.querySelector('#chkOnlyWrong').addEventListener('change', (e) => {
      pState.onlyWrong = e.target.checked;
      rebuildPracticePool(false);
      renderPractice(body);
      window.IT005App.renderMath(body);
    });
    body.querySelector('#btnShufflePool').addEventListener('click', () => {
      pState.submitted = {};
      rebuildPracticePool(true);
      renderPractice(body);
      window.IT005App.renderMath(body);
      window.IT005App.toast('Đã trộn ngẫu nhiên ' + pState.pool.length + ' câu!');
    });

    renderPracticeQuestion(body.querySelector('#practiceCardHost'));
  }

  function renderPracticeQuestion(host) {
    if (!pState.pool.length) {
      host.innerHTML = `
        <div class="card empty-card question-card">
          <p><strong>Không có câu hỏi nào khớp bộ lọc hiện tại.</strong></p>
          <p style="font-size:0.88rem;">${pState.onlyWrong ? 'Bạn chưa có câu sai nào trong bộ lọc này — rất tốt!' : 'Hãy nới lỏng điều kiện lọc ở trên.'}</p>
        </div>
      `;
      return;
    }

    const q = pState.pool[pState.idx];
    const sub = pState.submitted[q.id];
    const ch = courseData.chapters.find((c) => c.id === q.chapterId);
    const srcBadge =
      q.sourceKind === 'real'
        ? `<span class="badge badge-warning">📄 Đề thật: ${escapeHtml(q.sourceRef)}</span>`
        : `<span class="badge badge-primary">✨ Tự soạn: ${escapeHtml(q.sourceRef)}</span>`;

    let interactionHtml = '';
    if (q.type === 'mcq') {
      const letters = ['A', 'B', 'C', 'D'];
      interactionHtml = `
        <div class="options-list">
          ${q.options
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (sub) {
                if (idx === q.answer) cls += ' correct';
                else if (idx === sub.userVal && idx !== q.answer) cls += ' wrong';
              }
              return `
                <button type="button" class="${cls}" data-opt="${idx}" ${sub ? 'disabled' : ''}>
                  <span class="opt-letter">${letters[idx]}</span>
                  <span class="opt-text">${opt}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (q.type === 'tf') {
      const vals = [
        { val: true, label: 'ĐÚNG (True)', ico: '✓' },
        { val: false, label: 'SAI (False)', ico: '✕' }
      ];
      interactionHtml = `
        <div class="tf-grid">
          ${vals
            .map((item) => {
              let cls = 'option-btn';
              if (sub) {
                if (item.val === q.answer) cls += ' correct';
                else if (item.val === sub.userVal && item.val !== q.answer) cls += ' wrong';
              }
              return `
                <button type="button" class="${cls}" data-tf="${item.val}" ${sub ? 'disabled' : ''}>
                  <span class="opt-letter">${item.ico}</span>
                  <span class="opt-text"><strong>${item.label}</strong></span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (q.type === 'fill') {
      interactionHtml = `
        <div class="fill-box">
          <div class="fill-row">
            <input type="text" id="fillAnswerInput" placeholder="${escapeAttr(q.placeholder || 'Nhập câu trả lời...')}" value="${sub ? escapeAttr(sub.userVal) : ''}" ${sub ? 'disabled' : ''} autocomplete="off" />
            <button type="button" class="btn btn-primary" id="btnCheckFill" ${sub ? 'disabled' : ''}>Kiểm tra</button>
          </div>
          <small style="color:var(--text-subtle);">Mẹo: không phân biệt chữ hoa/thường, dấu phẩy/chấm hoặc dấu gạch nối.</small>
        </div>
      `;
    } else if (q.type === 'calc') {
      interactionHtml = `
        <div class="calc-box">
          <label for="calcScratchInput" style="font-size:0.84rem;font-weight:700;color:var(--text-subtle);">✍️ Khung nháp / Trình bày các bước giải của bạn (tự do):</label>
          <textarea id="calcScratchInput" class="scratchpad" placeholder="Ghi công thức, đổi đơn vị, các bước tính trung gian...">${escapeHtml(pState.scratch[q.id] || '')}</textarea>
          <label for="calcAnswerInput" style="font-size:0.84rem;font-weight:700;color:var(--text-subtle);">🎯 Kết quả chốt để chấm tự động${q.unit ? ' (' + escapeHtml(q.unit) + ')' : ''}:</label>
          <div class="fill-row">
            <input type="text" id="calcAnswerInput" placeholder="${escapeAttr(q.placeholder || 'Nhập kết quả cuối...')}" value="${sub ? escapeAttr(sub.userVal) : ''}" ${sub ? 'disabled' : ''} autocomplete="off" />
            <button type="button" class="btn btn-primary" id="btnCheckCalc" ${sub ? 'disabled' : ''}>Chấm &amp; Xem lời giải</button>
          </div>
        </div>
      `;
    }

    let feedbackHtml = '';
    if (sub) {
      const verdict = sub.isCorrect
        ? '✅ Chính xác!'
        : `❌ Chưa đúng.${q.expectedAnswer ? ' Đáp án chuẩn: <code>' + escapeHtml(q.expectedAnswer) + '</code>' : ''}`;
      const stepsHtml = Array.isArray(q.steps)
        ? `<ol class="core-list" style="margin:8px 0 0;">${q.steps.map((s) => `<li>${s}</li>`).join('')}</ol>`
        : `<p style="margin:6px 0 0;">${q.explanation || ''}</p>`;

      const selfGradeHtml =
        q.type === 'calc'
          ? `<div class="self-grade-bar">
              <span style="font-size:0.84rem;font-weight:700;">Tự chấm phần trình bày bước giải của bạn:</span>
              <button type="button" class="btn btn-sm ${sub.selfGrade === true ? 'btn-success' : ''}" id="btnSelfOk">👍 Trình bày Đúng</button>
              <button type="button" class="btn btn-sm ${sub.selfGrade === false ? 'btn-danger' : ''}" id="btnSelfBad">👎 Còn thiếu/Sai bước</button>
            </div>`
          : '';

      feedbackHtml = `
        <div class="explanation-box ${sub.isCorrect ? 'is-correct' : 'is-wrong'}">
          <strong>${verdict}</strong>
          ${stepsHtml}
          ${selfGradeHtml}
        </div>
      `;
    }

    host.innerHTML = `
      <div class="card question-card">
        <div class="q-meta">
          <div class="q-badges">
            <span class="badge badge-primary">Câu ${pState.idx + 1} / ${pState.pool.length}</span>
            <span class="badge">${ch ? ch.short : ''} · ${escapeHtml(q.topic)}</span>
            <span class="badge">${typeLabel(q.type)}</span>
            ${srcBadge}
          </div>
          <span class="badge">${escapeHtml(q.id)}</span>
        </div>

        <p class="q-prompt">${q.prompt}</p>
        ${
          q.image
            ? `<div class="q-diagram" data-zoom-src="${q.image}" data-zoom-cap="${escapeAttr(q.topic)}"><img src="${q.image}" alt="${escapeAttr(q.topic)}" loading="lazy" /><div style="font-size:0.78rem;color:#475569;margin-top:4px;">🔍 Bấm vào hình để phóng to</div></div>`
            : ''
        }
        ${renderTableHtml(q.table)}
        ${interactionHtml}
        ${feedbackHtml}

        <div class="q-nav-footer">
          <button type="button" class="btn btn-sm" id="btnPrevQ" ${pState.idx > 0 ? '' : 'disabled'}>← Câu trước</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${sub ? '<button type="button" class="btn btn-sm" id="btnRetryQ">↺ Làm lại câu này</button>' : ''}
            <button type="button" class="btn btn-sm btn-primary" id="btnNextQ" ${pState.idx < pState.pool.length - 1 ? '' : 'disabled'}>Câu tiếp →</button>
          </div>
        </div>
      </div>
    `;

    // Wire events
    host.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => window.IT005App.openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap || ''));
    });

    if (q.type === 'mcq' && !sub) {
      host.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = Number(btn.dataset.opt);
          const ok = val === q.answer;
          pState.submitted[q.id] = { userVal: val, isCorrect: ok };
          recordAttempt(q.id, ok);
          renderPracticeQuestion(host);
          window.IT005App.renderMath(host);
        });
      });
    } else if (q.type === 'tf' && !sub) {
      host.querySelectorAll('[data-tf]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.tf === 'true';
          const ok = val === q.answer;
          pState.submitted[q.id] = { userVal: val, isCorrect: ok };
          recordAttempt(q.id, ok);
          renderPracticeQuestion(host);
          window.IT005App.renderMath(host);
        });
      });
    } else if (q.type === 'fill' && !sub) {
      const inp = host.querySelector('#fillAnswerInput');
      const submitFill = () => {
        const val = inp.value.trim();
        if (!val) {
          window.IT005App.toast('Hãy nhập câu trả lời trước khi kiểm tra.');
          inp.focus();
          return;
        }
        const ok = checkTextAnswer(q, val);
        pState.submitted[q.id] = { userVal: val, isCorrect: ok };
        recordAttempt(q.id, ok);
        renderPracticeQuestion(host);
        window.IT005App.renderMath(host);
      };
      host.querySelector('#btnCheckFill').addEventListener('click', submitFill);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitFill(); });
    } else if (q.type === 'calc') {
      const scratch = host.querySelector('#calcScratchInput');
      scratch.addEventListener('input', (e) => { pState.scratch[q.id] = e.target.value; });
      if (!sub) {
        const inp = host.querySelector('#calcAnswerInput');
        const submitCalc = () => {
          const val = inp.value.trim();
          if (!val) {
            window.IT005App.toast('Nhập kết quả cuối cùng để chấm tự động.');
            inp.focus();
            return;
          }
          const ok = checkTextAnswer(q, val);
          pState.submitted[q.id] = { userVal: val, isCorrect: ok, selfGrade: null };
          recordAttempt(q.id, ok);
          renderPracticeQuestion(host);
          window.IT005App.renderMath(host);
        };
        host.querySelector('#btnCheckCalc').addEventListener('click', submitCalc);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitCalc(); });
      }
    }

    if (sub && q.type === 'calc') {
      host.querySelector('#btnSelfOk').addEventListener('click', () => {
        pState.submitted[q.id].selfGrade = true;
        recordAttempt(q.id, true, true);
        renderPracticeQuestion(host);
        window.IT005App.renderMath(host);
        window.IT005App.toast('Đã ghi nhận tự chấm: Đúng.');
      });
      host.querySelector('#btnSelfBad').addEventListener('click', () => {
        pState.submitted[q.id].selfGrade = false;
        recordAttempt(q.id, false, false);
        renderPracticeQuestion(host);
        window.IT005App.renderMath(host);
        window.IT005App.toast('Đã đánh dấu câu này vào danh sách ôn lại.');
      });
    }

    const retryBtn = host.querySelector('#btnRetryQ');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        delete pState.submitted[q.id];
        renderPracticeQuestion(host);
        window.IT005App.renderMath(host);
      });
    }

    host.querySelector('#btnPrevQ').addEventListener('click', () => {
      if (pState.idx > 0) {
        pState.idx--;
        renderPracticeQuestion(host);
        window.IT005App.renderMath(host);
      }
    });
    host.querySelector('#btnNextQ').addEventListener('click', () => {
      if (pState.idx < pState.pool.length - 1) {
        pState.idx++;
        renderPracticeQuestion(host);
        window.IT005App.renderMath(host);
      }
    });
  }

  /* ==================== UIT EXAM SIMULATION MODE (40q / 75m) ==================== */
  function buildExamPaper() {
    const dist = courseData.meta.examFormat.distribution; // { ch1:2, ch2:4, ch3:6, ch4:17, ch5:11 }
    const picked = [];
    Object.entries(dist).forEach(([chId, count]) => {
      const mcqs = shuffleArray(allQuestions.filter((q) => q.type === 'mcq' && q.chapterId === chId));
      picked.push(...mcqs.slice(0, count));
    });
    return shuffleArray(picked);
  }

  function startNewExam() {
    stopExamTimer();
    eState.questions = buildExamPaper();
    eState.answers = {};
    eState.idx = 0;
    eState.secondsLeft = courseData.meta.examFormat.durationMinutes * 60;
    eState.startedAt = Date.now();
    eState.active = true;
    eState.finished = false;
    eState.lastResult = null;

    eState.timerId = setInterval(() => {
      eState.secondsLeft--;
      const timerEl = document.getElementById('examTimerDisplay');
      if (timerEl) {
        timerEl.textContent = formatClock(eState.secondsLeft);
        if (eState.secondsLeft <= 300) timerEl.classList.add('urgent');
      }
      if (eState.secondsLeft <= 0) {
        finishExam(true);
      }
    }, 1000);

    render();
  }

  function stopExamTimer() {
    if (eState.timerId) {
      clearInterval(eState.timerId);
      eState.timerId = null;
    }
  }

  function finishExam(autoTimeout) {
    stopExamTimer();
    eState.active = false;
    eState.finished = true;

    let correct = 0;
    const byChapter = {};
    courseData.chapters.forEach((c) => {
      byChapter[c.id] = { short: c.short, correct: 0, total: 0 };
    });

    const prog = window.IT005App.getProgress();
    const wrongIds = [];

    eState.questions.forEach((q) => {
      const chosen = eState.answers[q.id];
      const ok = chosen === q.answer;
      if (ok) correct++;
      else wrongIds.push(q.id);

      if (byChapter[q.chapterId]) {
        byChapter[q.chapterId].total++;
        if (ok) byChapter[q.chapterId].correct++;
      }

      // Record in global progress so wrong questions are auto-collected!
      const prev = prog.questionStats[q.id] || { attempts: 0, correctCount: 0, lastCorrect: false, updatedAt: 0 };
      prog.questionStats[q.id] = {
        attempts: prev.attempts + 1,
        correctCount: prev.correctCount + (ok ? 1 : 0),
        lastCorrect: ok,
        updatedAt: Date.now()
      };
    });

    const total = eState.questions.length;
    const score10 = Number(((correct / total) * 10).toFixed(2));
    const durationSec = Math.max(1, Math.round((Date.now() - eState.startedAt) / 1000));

    const entry = {
      id: 'EX-' + Date.now(),
      timestamp: Date.now(),
      score: correct,
      total,
      score10,
      durationSec,
      wrongCount: wrongIds.length,
      byChapter
    };
    eState.lastResult = entry;

    prog.examHistory.unshift(entry);
    prog.examHistory = prog.examHistory.slice(0, 30);
    window.IT005Sync.saveProgress(prog, true);
    window.IT005App.renderDashboard();

    if (autoTimeout) {
      window.IT005App.toast('Hết giờ! Hệ thống đã tự động nộp bài.');
    } else {
      window.IT005App.toast(`Đã nộp bài: ${correct}/${total} câu (${score10} điểm)!`);
    }
    render();
  }

  function formatClock(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function renderExam(body) {
    if (!eState.active && !eState.finished) {
      const dist = courseData.meta.examFormat.distribution;
      body.innerHTML = `
        <div class="card">
          <h2 class="section-title">⏱️ Thi thử Cuối kỳ chuẩn cấu trúc UIT</h2>
          <p style="margin:0 0 12px;color:var(--text-muted);">
            Hệ thống tự động trộn <strong>40 câu trắc nghiệm</strong> từ ngân hàng đã kiểm chứng theo đúng tỷ lệ phạm vi cuối kỳ UIT, bấm giờ <strong>75 phút</strong>, nộp bài mới chấm tổng điểm và tự động gom toàn bộ câu sai vào mục <em>Ôn câu từng sai</em>.
          </p>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Chương</th><th>Phạm vi thi</th><th>Số câu trong đề thi thử</th></tr>
              </thead>
              <tbody>
                <tr><td><strong>Ch1</strong></td><td>1.4 Hiệu năng &amp; 1.5 Phân tầng</td><td>${dist.ch1} câu</td></tr>
                <tr><td><strong>Ch2</strong></td><td>2.1–2.4 Web/HTTP, Mail, DNS</td><td>${dist.ch2} câu</td></tr>
                <tr><td><strong>Ch3</strong></td><td>3.1–3.6 (gồm TCP tắc nghẽn Reno)</td><td>${dist.ch3} câu</td></tr>
                <tr><td><strong>Ch4</strong></td><td>4.1–4.5 IP, Subnet, NAT, DHCP, IPv6, Routing</td><td>${dist.ch4} câu</td></tr>
                <tr><td><strong>Ch5</strong></td><td>5.2–5.4 Lỗi, CSMA/CD–CA, ARP, Switch, VLAN</td><td>${dist.ch5} câu</td></tr>
                <tr><td colspan="2"><strong>Tổng cộng (Ch1–3: 12 câu · Ch4–5: 28 câu)</strong></td><td><strong>40 câu / 75 phút</strong></td></tr>
              </tbody>
            </table>
          </div>
          <div class="hero-actions" style="margin-top:14px;">
            <button type="button" class="btn btn-primary" id="btnStartExam">🚀 Bắt đầu làm đề 40 câu / 75 phút</button>
          </div>
        </div>
      `;
      body.querySelector('#btnStartExam').addEventListener('click', startNewExam);
      return;
    }

    // Active OR Finished review
    const q = eState.questions[eState.idx];
    const answeredCount = Object.keys(eState.answers).length;
    const ch = courseData.chapters.find((c) => c.id === q.chapterId);
    const letters = ['A', 'B', 'C', 'D'];
    const chosen = eState.answers[q.id];

    let resultBannerHtml = '';
    if (eState.finished && eState.lastResult) {
      const r = eState.lastResult;
      const rowsHtml = Object.values(r.byChapter)
        .map((c) => {
          const pct = c.total ? Math.round((c.correct / c.total) * 100) : 0;
          return `<tr><td><strong>${c.short}</strong></td><td>${c.correct} / ${c.total}</td><td>${pct}%</td></tr>`;
        })
        .join('');
      resultBannerHtml = `
        <div class="card" style="margin-bottom:16px;">
          <div class="exam-header" style="margin-bottom:10px;">
            <div>
              <h2 style="margin:0;">🏁 Kết quả bài thi thử: ${r.score}/${r.total} câu — ${r.score10} / 10 điểm</h2>
              <small style="color:var(--text-subtle);">Thời gian làm: ${Math.floor(r.durationSec / 60)} phút ${r.durationSec % 60} giây · Đã tự động gom ${r.wrongCount} câu sai vào mục ôn tập.</small>
            </div>
            <div class="hero-actions">
              <button type="button" class="btn btn-soft btn-sm" id="btnReviewWrongAfterExam">🔁 Ôn ${r.wrongCount} câu sai</button>
              <button type="button" class="btn btn-primary btn-sm" id="btnRetakeExam">🔄 Làm đề mới</button>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Chương</th><th>Số câu đúng</th><th>Tỷ lệ</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;
    }

    const jumpHtml = eState.questions
      .map((item, idx) => {
        let cls = 'jump-btn';
        if (idx === eState.idx) cls += ' current';
        if (eState.finished) {
          cls += eState.answers[item.id] === item.answer ? ' res-ok' : ' res-bad';
        } else if (eState.answers[item.id] !== undefined) {
          cls += ' answered';
        }
        return `<button type="button" class="${cls}" data-jump="${idx}">${idx + 1}</button>`;
      })
      .join('');

    body.innerHTML = `
      ${resultBannerHtml}
      <div class="exam-layout">
        <div class="card">
          <div class="exam-header">
            <div class="q-badges">
              <span class="badge badge-primary">Câu ${eState.idx + 1} / ${eState.questions.length}</span>
              <span class="badge">${ch ? ch.short : ''} · ${escapeHtml(q.topic)}</span>
              <span class="badge">${q.sourceKind === 'real' ? '📄 ' + escapeHtml(q.sourceRef) : '✨ Tự soạn'}</span>
            </div>
            ${
              eState.active
                ? `<span class="exam-timer ${eState.secondsLeft <= 300 ? 'urgent' : ''}" id="examTimerDisplay">${formatClock(eState.secondsLeft)}</span>`
                : '<span class="badge badge-success">Chế độ xem lại đáp án</span>'
            }
          </div>

          <p class="q-prompt">${q.prompt}</p>
          ${
            q.image
              ? `<div class="q-diagram" data-zoom-src="${q.image}" data-zoom-cap="${escapeAttr(q.topic)}"><img src="${q.image}" alt="${escapeAttr(q.topic)}" /></div>`
              : ''
          }
          ${renderTableHtml(q.table)}

          <div class="options-list">
            ${q.options
              .map((opt, idx) => {
                let cls = 'option-btn';
                if (eState.finished) {
                  if (idx === q.answer) cls += ' correct';
                  else if (idx === chosen && idx !== q.answer) cls += ' wrong';
                } else if (idx === chosen) {
                  cls += ' selected';
                }
                return `
                  <button type="button" class="${cls}" data-eopt="${idx}" ${eState.finished ? 'disabled' : ''}>
                    <span class="opt-letter">${letters[idx]}</span>
                    <span class="opt-text">${opt}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            eState.finished
              ? `<div class="explanation-box ${chosen === q.answer ? 'is-correct' : 'is-wrong'}">
                  <strong>${chosen === q.answer ? '✅ Bạn chọn đúng!' : chosen === undefined ? '⚠️ Chưa chọn đáp án.' : '❌ Bạn chọn sai.'} Đáp án đúng: ${letters[q.answer]}</strong>
                  <p style="margin:6px 0 0;">${q.explanation || ''}</p>
                </div>`
              : ''
          }

          <div class="q-nav-footer">
            <button type="button" class="btn btn-sm" id="btnExamPrev" ${eState.idx > 0 ? '' : 'disabled'}>← Câu trước</button>
            <button type="button" class="btn btn-sm btn-primary" id="btnExamNext" ${eState.idx < eState.questions.length - 1 ? '' : 'disabled'}>Câu tiếp →</button>
          </div>
        </div>

        <aside class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>Bảng nhảy câu</strong>
            <span class="badge">${answeredCount}/${eState.questions.length} đã chọn</span>
          </div>
          <div class="jump-grid">${jumpHtml}</div>
          ${
            eState.active
              ? `<button type="button" class="btn btn-success" id="btnSubmitExam" style="width:100%;">📩 Nộp bài &amp; Chấm điểm</button>`
              : `<button type="button" class="btn btn-primary" id="btnNewExamSide" style="width:100%;">🔄 Tạo đề thi thử mới</button>`
          }
        </aside>
      </div>
    `;

    body.querySelectorAll('[data-zoom-src]').forEach((el) => {
      el.addEventListener('click', () => window.IT005App.openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap || ''));
    });

    if (eState.active) {
      body.querySelectorAll('[data-eopt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          eState.answers[q.id] = Number(btn.dataset.eopt);
          renderExam(body);
          window.IT005App.renderMath(body);
        });
      });
      body.querySelector('#btnSubmitExam').addEventListener('click', () => {
        const left = eState.questions.length - Object.keys(eState.answers).length;
        const msg = left > 0 ? `Còn ${left} câu chưa chọn đáp án. Bạn vẫn muốn nộp bài ngay?` : 'Xác nhận nộp bài và chấm điểm?';
        if (window.confirm(msg)) finishExam(false);
      });
    } else {
      const btnRev = body.querySelector('#btnReviewWrongAfterExam');
      if (btnRev) {
        btnRev.addEventListener('click', () => openPractice({ chapter: 'all', type: 'all', source: 'all', onlyWrong: true }));
      }
      const btnRe = body.querySelector('#btnRetakeExam');
      if (btnRe) btnRe.addEventListener('click', startNewExam);
      const btnSide = body.querySelector('#btnNewExamSide');
      if (btnSide) btnSide.addEventListener('click', startNewExam);
    }

    body.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        eState.idx = Number(btn.dataset.jump);
        renderExam(body);
        window.IT005App.renderMath(body);
      });
    });
    body.querySelector('#btnExamPrev').addEventListener('click', () => {
      if (eState.idx > 0) {
        eState.idx--;
        renderExam(body);
        window.IT005App.renderMath(body);
      }
    });
    body.querySelector('#btnExamNext').addEventListener('click', () => {
      if (eState.idx < eState.questions.length - 1) {
        eState.idx++;
        renderExam(body);
        window.IT005App.renderMath(body);
      }
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function escapeAttr(s) {
    return escapeHtml(s);
  }

  window.IT005Quiz = {
    init,
    openPractice,
    startExamMode,
    render,
    normalizeAnswer,
    checkTextAnswer
  };
})(window);

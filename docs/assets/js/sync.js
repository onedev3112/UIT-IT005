/* ==========================================================================
   sync.js — LocalStorage state, Smart Progress Merge, JSON Export/Import &
             GitHub Gist Auto-Sync (Token stored ONLY in browser localStorage)
   ========================================================================== */

(function (window) {
  'use strict';

  const PROGRESS_KEY = 'it005_uit_progress_v1';
  const GIST_CFG_KEY = 'it005_uit_gist_cfg_v1';
  const GIST_FILENAME = 'it005-uit-progress.json';

  function defaultProgress() {
    return {
      version: 1,
      updatedAt: 0,
      lastLessonId: 'L01',
      watchedLessons: {},   // { L01: timestampMs, ... }
      questionStats: {},    // { Q001: { attempts, correctCount, lastCorrect, updatedAt, selfGrade? } }
      examHistory: []       // [{ id, timestamp, score, total, score10, durationSec, byChapter }]
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return normalizeProgress(parsed);
    } catch (_) {
      return defaultProgress();
    }
  }

  function normalizeProgress(p) {
    const base = defaultProgress();
    if (!p || typeof p !== 'object') return base;
    base.updatedAt = Number(p.updatedAt) || 0;
    base.lastLessonId = typeof p.lastLessonId === 'string' ? p.lastLessonId : 'L01';
    if (p.watchedLessons && typeof p.watchedLessons === 'object') {
      base.watchedLessons = { ...p.watchedLessons };
    }
    if (p.questionStats && typeof p.questionStats === 'object') {
      base.questionStats = { ...p.questionStats };
    }
    if (Array.isArray(p.examHistory)) {
      base.examHistory = p.examHistory.slice(0, 50);
    }
    return base;
  }

  function saveProgress(progress, triggerAutoSync = true) {
    progress.updatedAt = Date.now();
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress:', e);
    }
    if (triggerAutoSync) {
      scheduleGistPush();
    }
  }

  /**
   * Smart non-destructive merge of two progress objects (Laptop <-> Mobile)
   */
  function mergeProgress(localP, remoteP) {
    const a = normalizeProgress(localP);
    const b = normalizeProgress(remoteP);
    const merged = defaultProgress();

    merged.updatedAt = Math.max(a.updatedAt, b.updatedAt, Date.now());
    merged.lastLessonId = b.updatedAt > a.updatedAt ? b.lastLessonId : a.lastLessonId;

    // Union of watched lessons (keep earliest/latest truthy timestamp; never unwatch accidentally)
    const allLessons = new Set([...Object.keys(a.watchedLessons), ...Object.keys(b.watchedLessons)]);
    allLessons.forEach((lid) => {
      const va = a.watchedLessons[lid];
      const vb = b.watchedLessons[lid];
      if (va && vb) merged.watchedLessons[lid] = Math.max(Number(va) || 1, Number(vb) || 1);
      else if (va) merged.watchedLessons[lid] = va;
      else if (vb) merged.watchedLessons[lid] = vb;
    });

    // Merge question stats: keep max attempts/correctCount and latest lastCorrect by updatedAt
    const allQs = new Set([...Object.keys(a.questionStats), ...Object.keys(b.questionStats)]);
    allQs.forEach((qid) => {
      const qa = a.questionStats[qid];
      const qb = b.questionStats[qid];
      if (qa && qb) {
        const latest = (Number(qb.updatedAt) || 0) >= (Number(qa.updatedAt) || 0) ? qb : qa;
        merged.questionStats[qid] = {
          attempts: Math.max(Number(qa.attempts) || 0, Number(qb.attempts) || 0),
          correctCount: Math.max(Number(qa.correctCount) || 0, Number(qb.correctCount) || 0),
          lastCorrect: Boolean(latest.lastCorrect),
          updatedAt: Math.max(Number(qa.updatedAt) || 0, Number(qb.updatedAt) || 0),
          selfGrade: latest.selfGrade !== undefined ? latest.selfGrade : null
        };
      } else {
        merged.questionStats[qid] = { ...(qa || qb) };
      }
    });

    // Merge exam history deduplicated by id (or timestamp)
    const map = new Map();
    [...a.examHistory, ...b.examHistory].forEach((ex) => {
      if (!ex) return;
      const key = ex.id || String(ex.timestamp);
      if (!map.has(key)) map.set(key, ex);
    });
    merged.examHistory = Array.from(map.values())
      .sort((x, y) => (Number(y.timestamp) || 0) - (Number(x.timestamp) || 0))
      .slice(0, 30);

    return merged;
  }

  function loadGistConfig() {
    try {
      const raw = localStorage.getItem(GIST_CFG_KEY);
      if (!raw) return { token: '', gistId: '', autoSync: false, lastSyncedAt: 0 };
      const c = JSON.parse(raw);
      return {
        token: c.token || '',
        gistId: c.gistId || '',
        autoSync: Boolean(c.autoSync),
        lastSyncedAt: Number(c.lastSyncedAt) || 0
      };
    } catch (_) {
      return { token: '', gistId: '', autoSync: false, lastSyncedAt: 0 };
    }
  }

  function saveGistConfig(cfg) {
    localStorage.setItem(GIST_CFG_KEY, JSON.stringify(cfg));
  }

  let autoTimer = null;
  function scheduleGistPush() {
    const cfg = loadGistConfig();
    if (!cfg.autoSync || !cfg.token || !cfg.gistId) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      syncWithGist({ silent: true }).catch(() => {});
    }, 3000);
  }

  async function syncWithGist(opts = {}) {
    const cfg = loadGistConfig();
    const token = (opts.token !== undefined ? opts.token : cfg.token).trim();
    let gistId = (opts.gistId !== undefined ? opts.gistId : cfg.gistId).trim();

    if (!token) {
      throw new Error('Vui lòng nhập GitHub Personal Access Token (quyền gist).');
    }

    const headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    };

    let merged = window.IT005App ? window.IT005App.getProgress() : loadProgress();

    // Step 1: If Gist ID exists, fetch & smart-merge remote data first
    if (gistId) {
      const getRes = await fetch('https://api.github.com/gists/' + encodeURIComponent(gistId), { headers });
      if (!getRes.ok) {
        throw new Error('Không đọc được Gist (' + getRes.status + '). Kiểm tra lại Token và Gist ID.');
      }
      const gistData = await getRes.json();
      const fileObj = gistData.files && gistData.files[GIST_FILENAME];
      if (fileObj && fileObj.content) {
        try {
          const remoteProgress = JSON.parse(fileObj.content);
          merged = mergeProgress(merged, remoteProgress);
        } catch (_) {
          // Remote malformed -> keep local
        }
      }
      // Push merged back
      const patchRes = await fetch('https://api.github.com/gists/' + encodeURIComponent(gistId), {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          description: 'IT005 UIT Final Exam Study Progress Sync',
          files: { [GIST_FILENAME]: { content: JSON.stringify(merged, null, 2) } }
        })
      });
      if (!patchRes.ok) {
        throw new Error('Không cập nhật được Gist (' + patchRes.status + ').');
      }
    } else {
      // Create a new secret Gist
      const postRes = await fetch('https://api.github.com/gists', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          description: 'IT005 UIT Final Exam Study Progress Sync',
          public: false,
          files: { [GIST_FILENAME]: { content: JSON.stringify(merged, null, 2) } }
        })
      });
      if (!postRes.ok) {
        throw new Error('Không tạo được Gist mới (' + postRes.status + '). Kiểm tra quyền gist của Token.');
      }
      const created = await postRes.json();
      gistId = created.id;
    }

    // Save merged locally and update gist config
    saveProgress(merged, false);
    const nextCfg = {
      token,
      gistId,
      autoSync: opts.autoSync !== undefined ? Boolean(opts.autoSync) : cfg.autoSync,
      lastSyncedAt: Date.now()
    };
    saveGistConfig(nextCfg);

    if (window.IT005App) {
      window.IT005App.replaceProgress(merged);
    }
    return { gistId, merged, lastSyncedAt: nextCfg.lastSyncedAt };
  }

  function exportProgressFile() {
    const progress = window.IT005App ? window.IT005App.getProgress() : loadProgress();
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `it005-uit-progress-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importProgressJson(text) {
    const parsed = JSON.parse(text);
    const current = window.IT005App ? window.IT005App.getProgress() : loadProgress();
    const merged = mergeProgress(current, parsed);
    saveProgress(merged, true);
    if (window.IT005App) {
      window.IT005App.replaceProgress(merged);
    }
    return merged;
  }

  function renderSyncModal(container) {
    const cfg = loadGistConfig();
    const lastSyncText = cfg.lastSyncedAt
      ? new Date(cfg.lastSyncedAt).toLocaleString('vi-VN')
      : 'Chưa đồng bộ lần nào';

    container.innerHTML = `
      <div class="sync-section">
        <h3>1. Xuất / Nhập file JSON (Nhanh, không cần tài khoản)</h3>
        <p>Xuất tiến độ hiện tại sang file <code>.json</code> rồi gửi sang thiết bị kia để nhập. Khi nhập, hệ thống <strong>tự gộp thông minh</strong> (không ghi đè mất bài đã xem hoặc lượt thi cũ).</p>
        <div class="hero-actions">
          <button class="btn btn-primary btn-sm" id="btnExportJson" type="button">⬇️ Xuất file JSON</button>
          <label class="btn btn-sm" style="cursor:pointer;">
            ⬆️ Nhập &amp; Gộp JSON
            <input type="file" id="inputImportJson" accept=".json,application/json" hidden />
          </label>
        </div>
      </div>

      <div class="sync-section">
        <h3>2. GitHub Gist Auto-Sync (Tùy chọn)</h3>
        <p>Tạo GitHub Personal Access Token (classic) chỉ tích duy nhất quyền <code>gist</code>. Token và Gist ID chỉ lưu cục bộ trong <code>localStorage</code> trình duyệt máy bạn — tuyệt đối không đưa lên repo.</p>
        <div class="field-stack">
          <label>
            <small><strong>GitHub Token (quyền gist)</strong></small>
            <input type="password" id="gistTokenInput" placeholder="ghp_..." value="${escapeAttr(cfg.token)}" autocomplete="off" />
          </label>
          <label>
            <small><strong>Gist ID</strong> (để trống nếu muốn tự tạo Gist bí mật mới)</small>
            <input type="text" id="gistIdInput" placeholder="VD: a1b2c3d4e5f6..." value="${escapeAttr(cfg.gistId)}" autocomplete="off" />
          </label>
          <label class="toggle-check">
            <input type="checkbox" id="gistAutoCheck" ${cfg.autoSync ? 'checked' : ''} />
            <span>Tự động đồng bộ nền sau mỗi lần học/làm bài</span>
          </label>
        </div>
        <div class="hero-actions">
          <button class="btn btn-primary btn-sm" id="btnSyncGistNow" type="button">🔄 Đồng bộ Gist ngay</button>
          <button class="btn btn-sm" id="btnClearGistCfg" type="button">🗑️ Xóa Token khỏi máy này</button>
        </div>
        <p id="gistSyncStatus" style="margin-top:8px;margin-bottom:0;"><small>Lần đồng bộ gần nhất: ${escapeHtml(lastSyncText)}</small></p>
      </div>

      <div class="sync-section" style="margin-bottom:0;">
        <h3>3. Đặt lại tiến độ trên thiết bị này</h3>
        <p>Chỉ xóa dữ liệu tiến độ trong trình duyệt hiện tại (không ảnh hưởng file đã xuất hoặc Gist).</p>
        <button class="btn btn-danger btn-sm" id="btnResetProgress" type="button">⚠️ Xóa toàn bộ tiến độ cục bộ</button>
      </div>
    `;

    container.querySelector('#btnExportJson').addEventListener('click', () => {
      exportProgressFile();
      window.IT005App.toast('Đã xuất file tiến độ JSON!');
    });

    container.querySelector('#inputImportJson').addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          importProgressJson(String(reader.result || ''));
          window.IT005App.toast('Đã nhập và gộp tiến độ thành công!');
        } catch (err) {
          window.IT005App.toast('File JSON không hợp lệ: ' + err.message);
        }
      };
      reader.readAsText(file);
    });

    container.querySelector('#btnSyncGistNow').addEventListener('click', async () => {
      const token = container.querySelector('#gistTokenInput').value;
      const gistId = container.querySelector('#gistIdInput').value;
      const autoSync = container.querySelector('#gistAutoCheck').checked;
      const statusEl = container.querySelector('#gistSyncStatus');
      statusEl.innerHTML = '<small>⏳ Đang đồng bộ với GitHub Gist...</small>';
      try {
        const res = await syncWithGist({ token, gistId, autoSync });
        container.querySelector('#gistIdInput').value = res.gistId;
        statusEl.innerHTML = `<small>✅ Đồng bộ thành công lúc ${new Date(res.lastSyncedAt).toLocaleString('vi-VN')} (Gist ID: <code>${escapeHtml(res.gistId)}</code>)</small>`;
        window.IT005App.toast('Đồng bộ GitHub Gist thành công!');
      } catch (err) {
        statusEl.innerHTML = `<small style="color:var(--danger);">❌ ${escapeHtml(err.message)}</small>`;
      }
    });

    container.querySelector('#btnClearGistCfg').addEventListener('click', () => {
      localStorage.removeItem(GIST_CFG_KEY);
      renderSyncModal(container);
      window.IT005App.toast('Đã xóa Token & Gist ID khỏi trình duyệt.');
    });

    container.querySelector('#btnResetProgress').addEventListener('click', () => {
      if (!window.confirm('Bạn chắc chắn muốn xóa toàn bộ tiến độ học và lịch sử thi thử trên máy này?')) return;
      const fresh = defaultProgress();
      saveProgress(fresh, false);
      window.IT005App.replaceProgress(fresh);
      window.IT005App.toast('Đã đặt lại tiến độ về 0.');
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function escapeAttr(s) {
    return escapeHtml(s);
  }

  window.IT005Sync = {
    loadProgress,
    saveProgress,
    mergeProgress,
    loadGistConfig,
    syncWithGist,
    exportProgressFile,
    importProgressJson,
    renderSyncModal
  };
})(window);

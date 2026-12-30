/* ==========================================================================
   visuals-ch45.js — Interactive Animated Simulations for Chapters 4 & 5
   5. ch4-frag-nat      : IPv4 Fragmentation (divisible-by-8 trap) & NAT LAN↔WAN
   6. ch4-dijkstra      : Step-by-Step Link-State Dijkstra & Forwarding Table
   7. ch5-mac-ip-switch : End-to-End MAC/IP Tracing + Switch Self-Learning + ARP
   8. ch5-csma          : Ethernet CSMA/CD (Collision/Backoff) vs Wi-Fi CSMA/CA
   ========================================================================== */

(function (window) {
  'use strict';

  const SIMS = (window.IT005VisualSims = window.IT005VisualSims || {});

  /* ------------------------------------------------------------------------
     5. CH4 — PHÂN MẢNH IPV4 & CHUYỂN ĐỔI NAT (LAN ↔ WAN)
     ------------------------------------------------------------------------ */
  function computeFragments(totalLen, mtu) {
    const hdr = 20;
    const payload = totalLen - hdr;
    const maxPay = Math.floor((mtu - hdr) / 8) * 8;
    const frags = [];
    let sent = 0;
    let idx = 1;
    while (sent < payload) {
      const chunk = Math.min(maxPay, payload - sent);
      const isLast = sent + chunk >= payload;
      frags.push({
        idx,
        id: 777,
        total: chunk + hdr,
        payload: chunk,
        mf: isLast ? 0 : 1,
        offset: sent / 8,
        byteRange: `${sent}..${sent + chunk - 1}`
      });
      sent += chunk;
      idx++;
    }
    return { totalLen, mtu, payload, maxPay, frags };
  }

  SIMS['ch4-frag-nat'] = {
    id: 'ch4-frag-nat',
    chapterId: 'ch4',
    short: 'Ch4',
    title: 'Phân mảnh IPv4 (Fragmentation) & Chuyển đổi NAT',
    subtitle: 'Trực quan hóa cách Router cắt gói theo bội của 8 byte, ghép lại CHỈ tại Host đích, và cách NAT đổi IP:Port LAN ↔ WAN.',
    lessonIds: ['L08', 'L09'],
    slideRef: { deckId: 'T4', page: 50 },
    defaultState: { mode: 'frag-4500' },
    getSteps(st) {
      if (st.mode === 'nat') {
        return [
          {
            title: 'Bước 1 (LAN → Router): Host 10.0.0.1:3345 gửi gói tới Web Server',
            desc: 'Host trong mạng LAN dùng địa chỉ Private <code>10.0.0.1</code> (không định tuyến được ngoài Internet) gửi yêu cầu tới <code>128.119.40.186:80</code>.',
            pos: 'lan-out', src: '10.0.0.1:3345', dst: '128.119.40.186:80', natHighlight: false,
            inspector: { 'Chiều': 'LAN → Router', 'Src IP:Port': '10.0.0.1 : 3345 (Private)', 'Dst IP:Port': '128.119.40.186 : 80', 'Hành động': 'Đi tới cổng LAN của Router' }
          },
          {
            title: 'Bước 2 (Tại NAT Router): Ghi bảng NAT & Đổi Src IP:Port sang Public WAN!',
            desc: 'Router cấp một cổng WAN mới (<code>5001</code>), <strong>ghi cặp ánh xạ vào bảng NAT</strong>, rồi sửa <strong>Src IP:Port</strong> thành <code>138.76.29.7:5001</code> (giữ nguyên Dest IP:Port!).',
            pos: 'router-out', src: '138.76.29.7:5001', dst: '128.119.40.186:80', natHighlight: true,
            inspector: { 'Đổi IP nguồn': '10.0.0.1 → 138.76.29.7', 'Đổi Port nguồn': '3345 → 5001', 'Dest IP:Port': 'Giữ nguyên 128.119.40.186:80', 'Bảng NAT': 'Lưu 138.76.29.7:5001 ⇄ 10.0.0.1:3345' }
          },
          {
            title: 'Bước 3 (WAN → Router): Web Server trả lời về địa chỉ WAN của Router',
            desc: 'Web Server hoàn toàn không biết máy <code>10.0.0.1</code> tồn tại! Nó gửi gói phản hồi về <strong>Dest = 138.76.29.7:5001</strong>.',
            pos: 'wan-in', src: '128.119.40.186:80', dst: '138.76.29.7:5001', natHighlight: false,
            inspector: { 'Chiều': 'WAN → Router', 'Src IP:Port': '128.119.40.186 : 80', 'Dst IP:Port': '138.76.29.7 : 5001', 'Ghi chú': 'Server tưởng Router là client!' }
          },
          {
            title: 'Bước 4 (Router → LAN): Tra bảng NAT theo Port 5001 → Đổi Dst về 10.0.0.1:3345!',
            desc: 'Router tra cột WAN <code>138.76.29.7:5001</code> trong bảng NAT → thấy khớp <code>10.0.0.1:3345</code> → sửa lại <strong>Dest IP:Port</strong> rồi chuyển vào LAN cho đúng máy!',
            pos: 'lan-in', src: '128.119.40.186:80', dst: '10.0.0.1:3345', natHighlight: true,
            inspector: { 'Tra bảng NAT': 'Port 5001 → 10.0.0.1:3345', 'Đổi Dest': '138.76.29.7:5001 → 10.0.0.1:3345', 'Src IP:Port': 'Giữ nguyên 128.119.40.186:80', 'Kết quả': '✅ Host 10.0.0.1 nhận đúng gói!' }
          }
        ];
      }

      const cfg = st.mode === 'frag-4000' ? computeFragments(4000, 1500) : computeFragments(4500, 1400);
      return [
        {
          title: `Bước 1: Datagram gốc ${cfg.totalLen} B (Payload ${cfg.payload} B) đi tới Router`,
          desc: `Host A gửi 1 IP Datagram lớn dài <strong>${cfg.totalLen} B</strong> (20B header + ${cfg.payload}B payload, <code>ID = 777</code>). Đường ra sang Link 2 chỉ có <strong>MTU = ${cfg.mtu} B</strong> → không lọt, buộc phải phân mảnh!`,
          stage: 'arrive', cfg,
          inspector: { 'Total Length gốc': `${cfg.totalLen} B`, 'Payload gốc': `${cfg.payload} B`, 'MTU Link 2': `${cfg.mtu} B`, 'Bẫy quan trọng': `Payload mỗi mảnh PHẢI chia hết cho 8!` }
        },
        {
          title: `Bước 2: Router tính Payload tối đa chia hết cho 8: ⌊(${cfg.mtu}−20)/8⌋×8 = ${cfg.maxPay} B`,
          desc: `Lấy <code>MTU − 20 = ${cfg.mtu - 20} B</code>, làm tròn xuống bội của 8 được <strong>${cfg.maxPay} B</strong>! Router cắt ${cfg.payload} B thành <strong>${cfg.frags.length} mảnh</strong> (cùng <code>ID = 777</code>, mỗi mảnh gắn thêm 20B IP header riêng).`,
          stage: 'split', cfg,
          inspector: { 'Payload max/mảnh': `${cfg.maxPay} B`, 'Số mảnh': `${cfg.frags.length} mảnh`, 'Mảnh đầu/giữa': `MF = 1, Total = ${cfg.maxPay + 20} B`, 'Mảnh cuối': `MF = 0, Total = ${cfg.frags[cfg.frags.length - 1].total} B` }
        },
        {
          title: `Bước 3: ${cfg.frags.length} mảnh chạy độc lập trên mạng (có thể đi khác đường!)`,
          desc: 'Các router trung gian phía sau <strong>KHÔNG ghép mảnh lại</strong> (tránh tốn RAM và vì các mảnh có thể đi theo các tuyến khác nhau). Mỗi mảnh giữ nguyên <code>ID = 777</code> và <code>Offset = byte_bắt_đầu / 8</code>.',
          stage: 'transit', cfg,
          inspector: { 'Ai phân mảnh?': 'Host nguồn hoặc Router dọc đường', 'Ai ghép lại?': 'CHỈ duy nhất Host đích!', 'Ý nghĩa Offset': 'Vị trí payload tính theo đơn vị 8 byte', 'Ý nghĩa MF': '1 = còn mảnh sau, 0 = mảnh cuối' }
        },
        {
          title: 'Bước 4: Host B (Đích) thu gom đủ mảnh cùng ID=777 & ghép lại thành gói gốc!',
          desc: `Host đích thấy mảnh có <code>MF = 0</code> (Offset = ${cfg.frags[cfg.frags.length - 1].offset} → bắt đầu từ byte ${cfg.frags[cfg.frags.length - 1].offset * 8}), sắp xếp toàn bộ ${cfg.frags.length} mảnh theo Offset rồi ghép thành nguyên vẹn <strong>${cfg.payload} B payload</strong>!`,
          stage: 'reassemble', cfg,
          inspector: { 'Trạng thái Host B': '✅ Ghép hoàn tất!', 'Tổng payload khôi phục': `${cfg.payload} B`, 'Mẹo kiểm ngược': `Offset cuối × 8 + Pay cuối = ${cfg.payload} B` }
        }
      ];
    },
    renderControls(st) {
      return `
        <div class="sim-mode-pills">
          <button type="button" class="chip ${st.mode === 'frag-4500' ? 'active' : ''}" data-sim-set="mode:frag-4500">✂️ Phân mảnh 4500B / MTU 1400 (Bẫy chia 8)</button>
          <button type="button" class="chip ${st.mode === 'frag-4000' ? 'active' : ''}" data-sim-set="mode:frag-4000">✂️ Phân mảnh 4000B / MTU 1500 (Slide T4)</button>
          <button type="button" class="chip ${st.mode === 'nat' ? 'active' : ''}" data-sim-set="mode:nat">🔄 Chuyển đổi NAT (LAN ↔ WAN)</button>
        </div>
      `;
    },
    renderExtra(step, st) {
      if (st.mode === 'nat') return '';
      const rows = step.cfg.frags.map((f) => `
        <tr>
          <td><strong>Mảnh ${f.idx}</strong></td>
          <td class="mono">${f.id}</td>
          <td class="mono">${f.total} B</td>
          <td class="mono">${f.payload} B (${f.byteRange})</td>
          <td class="mono"><strong>${f.mf}</strong></td>
          <td class="mono"><strong>${f.offset}</strong> (= ${f.offset * 8}/8)</td>
        </tr>
      `).join('');
      return `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Mảnh</th><th>ID</th><th>Total Length</th><th>Payload (Byte)</th><th>MF</th><th>Frag Offset</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    },
    renderSVG(step, st) {
      if (st.mode === 'nat') {
        const pxMap = { 'lan-out': 195, 'router-out': 380, 'wan-in': 555, 'lan-in': 195 };
        const pyMap = { 'lan-out': 78, 'router-out': 78, 'wan-in': 142, 'lan-in': 142 };
        const px = pxMap[step.pos], py = pyMap[step.pos];
        const col = step.pos.endsWith('out') ? '#2563eb' : '#10b981';
        return `
          <svg viewBox="0 0 760 250" class="sim-svg" role="img" aria-label="Mô phỏng NAT LAN sang WAN">
            <rect x="20" y="34" width="235" height="145" rx="12" fill="var(--primary-soft)" opacity="0.45" stroke="var(--primary)" stroke-dasharray="5 4" />
            <text x="137" y="54" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--primary)">Mạng LAN (Private 10.0.0.0/24)</text>

            <rect x="505" y="34" width="235" height="145" rx="12" fill="var(--success-soft)" opacity="0.45" stroke="var(--success)" stroke-dasharray="5 4" />
            <text x="622" y="54" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--success)">Internet / WAN (Public IP)</text>

            <line x1="125" y1="110" x2="635" y2="110" stroke="var(--border-strong)" stroke-width="4" />

            <!-- Host -->
            <rect x="38" y="82" width="102" height="56" rx="10" fill="var(--surface)" stroke="var(--primary)" stroke-width="2" />
            <text x="89" y="106" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">Host LAN</text>
            <text x="89" y="124" text-anchor="middle" font-size="10.5" fill="var(--primary)">10.0.0.1:3345</text>

            <!-- NAT Router -->
            <rect x="312" y="72" width="136" height="76" rx="12" fill="var(--surface)" stroke="var(--warning)" stroke-width="2.6" />
            <text x="380" y="96" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">NAT Router</text>
            <text x="380" y="114" text-anchor="middle" font-size="10" fill="var(--text-subtle)">LAN: 10.0.0.4</text>
            <text x="380" y="130" text-anchor="middle" font-size="10" font-weight="700" fill="var(--warning)">WAN: 138.76.29.7</text>

            <!-- Server -->
            <rect x="598" y="82" width="128" height="56" rx="10" fill="var(--surface)" stroke="var(--success)" stroke-width="2" />
            <text x="662" y="106" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">Web Server</text>
            <text x="662" y="124" text-anchor="middle" font-size="10" fill="var(--success)">128.119.40.186:80</text>

            <!-- Animated Packet Badge -->
            <rect x="${px - 102}" y="${py - 20}" width="204" height="40" rx="8" fill="${col}" />
            <text x="${px}" y="${py - 3}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">Src: ${step.src}</text>
            <text x="${px}" y="${py + 12}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">Dst: ${step.dst}</text>

            <!-- NAT Table box -->
            <rect x="135" y="192" width="490" height="46" rx="8" fill="${step.natHighlight ? 'var(--warning-soft)' : 'var(--surface-alt)'}" stroke="${step.natHighlight ? 'var(--warning)' : 'var(--border)'}" stroke-width="2" />
            <text x="380" y="210" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text)">📋 Bảng chuyển đổi NAT (NAT Translation Table)</text>
            <text x="380" y="228" text-anchor="middle" font-size="11" font-weight="700" fill="var(--primary)">WAN: 138.76.29.7 , 5001   ⇄   LAN: 10.0.0.1 , 3345</text>
          </svg>
        `;
      }

      // Fragmentation SVG
      const frags = step.cfg.frags;
      const fragBoxes = frags.map((f, i) => {
        const startX = step.stage === 'split' ? 355 : step.stage === 'transit' ? 430 : 625;
        const y = 34 + i * 48;
        const col = f.mf === 0 ? '#10b981' : '#2563eb';
        return `
          <rect x="${startX}" y="${y}" width="115" height="38" rx="7" fill="${col}" />
          <text x="${startX + 57}" y="${y + 16}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">F${f.idx}: ${f.total}B (ID=${f.id})</text>
          <text x="${startX + 57}" y="${y + 31}" text-anchor="middle" font-size="9.5" fill="#e0f2fe">MF=${f.mf} · Off=${f.offset}</text>
        `;
      }).join('');

      return `
        <svg viewBox="0 0 760 238" class="sim-svg" role="img" aria-label="Mô phỏng phân mảnh IPv4">
          <line x1="115" y1="115" x2="310" y2="115" stroke="var(--border-strong)" stroke-width="6" />
          <line x1="390" y1="115" x2="640" y2="115" stroke="var(--border-strong)" stroke-width="6" />
          <text x="210" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">Link 1 (MTU lớn)</text>
          <text x="515" y="20" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--danger)">Link 2: MTU = ${step.cfg.mtu} B</text>

          <rect x="26" y="82" width="90" height="66" rx="10" fill="var(--surface-alt)" stroke="var(--primary)" stroke-width="2" />
          <text x="71" y="112" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">Host A</text>
          <text x="71" y="130" text-anchor="middle" font-size="10" fill="var(--text-subtle)">Gửi ${step.cfg.totalLen}B</text>

          <rect x="308" y="75" width="84" height="80" rx="12" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="2.4" />
          <text x="350" y="110" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">Router</text>
          <text x="350" y="128" text-anchor="middle" font-size="10" fill="var(--warning)">✂️ Cắt mảnh</text>

          <rect x="638" y="82" width="98" height="66" rx="10" fill="${step.stage === 'reassemble' ? 'var(--success-soft)' : 'var(--surface-alt)'}" stroke="${step.stage === 'reassemble' ? 'var(--success)' : 'var(--primary)'}" stroke-width="2" />
          <text x="687" y="110" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">Host B</text>
          <text x="687" y="128" text-anchor="middle" font-size="10" fill="var(--text-subtle)">${step.stage === 'reassemble' ? '🧩 Đã ghép đủ!' : 'Đích (ghép lại)'}</text>

          ${step.stage === 'arrive' ? `
            <rect x="148" y="96" width="140" height="38" rx="8" fill="#ef4444" />
            <text x="218" y="114" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">Datagram ${step.cfg.totalLen} B</text>
            <text x="218" y="128" text-anchor="middle" font-size="9.5" fill="#fee2e2">ID=777 · MF=0 · Off=0</text>
          ` : fragBoxes}
        </svg>
      `;
    }
  };

  /* ------------------------------------------------------------------------
     6. CH4 — THUẬT TOÁN ĐỊNH TUYẾN DIJKSTRA (LINK-STATE) TỪNG BƯỚC
     ------------------------------------------------------------------------ */
  const DIJKSTRA_PRESETS = {
    ckde2: {
      name: 'Đề CK-DE2 C23 (từ nút u)',
      nodes: {
        u: { x: 85, y: 125 }, v: { x: 280, y: 60 }, x: { x: 280, y: 195 },
        w: { x: 475, y: 60 }, y: { x: 475, y: 195 }, z: { x: 665, y: 125 }
      },
      edges: [
        ['u', 'v', 8], ['u', 'x', 2], ['u', 'w', 3, true], ['v', 'x', 5], ['v', 'w', 7],
        ['x', 'w', 7], ['x', 'y', 4], ['w', 'y', 3], ['w', 'z', 4], ['y', 'z', 2]
      ]
    },
    ck22: {
      name: 'Đề mẫu 6 nút (từ nút u)',
      nodes: {
        u: { x: 85, y: 125 }, v: { x: 280, y: 60 }, x: { x: 280, y: 195 },
        w: { x: 475, y: 60 }, y: { x: 475, y: 195 }, z: { x: 665, y: 125 }
      },
      edges: [
        ['u', 'v', 4], ['u', 'w', 2, true], ['u', 'x', 6], ['v', 'w', 5], ['v', 'y', 2],
        ['w', 'x', 2], ['w', 'y', 7], ['x', 'y', 4], ['x', 'z', 6], ['y', 'z', 3]
      ]
    }
  };

  function runDijkstraTrace(preset) {
    const names = Object.keys(preset.nodes);
    const adj = {};
    names.forEach((n) => (adj[n] = []));
    preset.edges.forEach(([a, b, w]) => {
      adj[a].push([b, w]);
      adj[b].push([a, w]);
    });
    const dist = {};
    const prev = {};
    names.forEach((n) => { dist[n] = Infinity; prev[n] = null; });
    dist.u = 0;

    const settled = ['u'];
    adj.u.forEach(([nb, w]) => { dist[nb] = w; prev[nb] = 'u'; });

    const steps = [{
      title: 'Khởi tạo (Bước 0): N\' = {u}',
      desc: 'Đặt <code>D(u) = 0</code> và cập nhật khoảng cách trực tiếp tới các nút kề với <code>u</code>; các nút không kề trực tiếp mang giá trị <code>∞</code>.',
      settled: settled.slice(), active: 'u', relaxed: adj.u.map(([nb]) => nb),
      dist: { ...dist }, prev: { ...prev },
      inspector: { "Tập N'": '{u}', 'Nút vừa chốt': 'u (chi phí 0)', 'Bước tiếp': 'Chọn nút ngoài N\' có D(v) nhỏ nhất' }
    }];

    while (settled.length < names.length) {
      let best = null;
      names.forEach((n) => {
        if (!settled.includes(n) && (best === null || dist[n] < dist[best])) best = n;
      });
      settled.push(best);
      const relaxed = [];
      adj[best].forEach(([nb, w]) => {
        if (!settled.includes(nb) && dist[best] + w < dist[nb]) {
          dist[nb] = dist[best] + w;
          prev[nb] = best;
          relaxed.push(nb);
        }
      });
      steps.push({
        title: `Bước ${steps.length}: Chọn nút ${best} (D=${dist[best]}) vào N'`,
        desc: relaxed.length
          ? `Chốt đường ngắn nhất tới <strong>${best}</strong> (chi phí <strong>${dist[best]}</strong>). Cập nhật lại (relax) các láng giềng tốt hơn: <strong>${relaxed.map((r) => `${r}=${dist[r]}(${best})`).join(', ')}</strong>.`
          : `Chốt đường ngắn nhất tới <strong>${best}</strong> (chi phí <strong>${dist[best]}</strong>). Không có láng giềng nào giảm chi phí thêm.`,
        settled: settled.slice(), active: best, relaxed,
        dist: { ...dist }, prev: { ...prev },
        inspector: { "Tập N'": `{${settled.join(', ')}}`, 'Nút vừa chốt': `${best} (D=${dist[best]})`, 'Cập nhật mới': relaxed.length ? relaxed.join(', ') : 'Không có' }
      });
    }
    return steps;
  }

  function firstHop(prev, node) {
    let cur = node;
    let guard = 0;
    while (prev[cur] && prev[cur] !== 'u' && guard++ < 10) cur = prev[cur];
    return prev[cur] === 'u' ? `(u, ${cur})` : '—';
  }

  SIMS['ch4-dijkstra'] = {
    id: 'ch4-dijkstra',
    chapterId: 'ch4',
    short: 'Ch4',
    title: 'Thuật toán Định tuyến Dijkstra (Link-State)',
    subtitle: 'Chạy từng bước chọn nút nhỏ nhất vào N\', nới lỏng cạnh và tự động dựng Bảng chuyển tiếp (Forwarding Table) của u.',
    lessonIds: ['L10'],
    slideRef: { deckId: 'T4', page: 91 },
    defaultState: { graph: 'ckde2' },
    getSteps(st) {
      return runDijkstraTrace(DIJKSTRA_PRESETS[st.graph] || DIJKSTRA_PRESETS.ckde2);
    },
    renderControls(st) {
      return `
        <div class="sim-mode-pills">
          <button type="button" class="chip ${st.graph === 'ckde2' ? 'active' : ''}" data-sim-set="graph:ckde2">🗺️ Đồ thị đề CK-DE2 C23</button>
          <button type="button" class="chip ${st.graph === 'ck22' ? 'active' : ''}" data-sim-set="graph:ck22">🗺️ Đồ thị tự luyện Q151 (u→z = 9)</button>
        </div>
      `;
    },
    renderExtra(step) {
      const targets = ['v', 'w', 'x', 'y', 'z'];
      const cells = targets.map((n) => {
        const d = step.dist[n] === Infinity ? '∞' : `${step.dist[n]}, ${step.prev[n]}`;
        const cls = step.active === n ? 'style="background:var(--warning-soft);font-weight:800;"' : step.relaxed.includes(n) ? 'style="background:var(--primary-soft);font-weight:800;"' : '';
        return `<td class="mono" ${cls}>${d}</td>`;
      }).join('');
      const fwdCells = targets.map((n) => `<td class="mono">${firstHop(step.prev, n)}</td>`).join('');
      return `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Bảng tại nút u</th>${targets.map((n) => `<th>Đích ${n}</th>`).join('')}</tr></thead>
            <tbody>
              <tr><td><strong>D(k), p(k)</strong></td>${cells}</tr>
              <tr><td><strong>Forwarding link</strong></td>${fwdCells}</tr>
            </tbody>
          </table>
        </div>
      `;
    },
    renderSVG(step, st) {
      const preset = DIJKSTRA_PRESETS[st.graph] || DIJKSTRA_PRESETS.ckde2;
      const edgeSvg = preset.edges.map(([a, b, w, curved]) => {
        const na = preset.nodes[a], nb = preset.nodes[b];
        const inTree = step.prev[b] === a || step.prev[a] === b;
        const col = inTree ? '#10b981' : 'var(--border-strong)';
        const sw = inTree ? 4 : 2;
        if (curved) {
          const mx = (na.x + nb.x) / 2, my = 12;
          return `
            <path d="M ${na.x} ${na.y - 20} Q ${mx} ${my} ${nb.x} ${nb.y - 20}" fill="none" stroke="${col}" stroke-width="${sw}" />
            <circle cx="${mx}" cy="${my + 18}" r="11" fill="var(--surface)" stroke="${col}" />
            <text x="${mx}" y="${my + 22}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text)">${w}</text>
          `;
        }
        const mx = (na.x + nb.x) / 2, my = (na.y + nb.y) / 2;
        return `
          <line x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}" stroke="${col}" stroke-width="${sw}" />
          <circle cx="${mx}" cy="${my}" r="11" fill="var(--surface)" stroke="${col}" />
          <text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text)">${w}</text>
        `;
      }).join('');

      const nodeSvg = Object.entries(preset.nodes).map(([k, p]) => {
        const isAct = step.active === k;
        const isSet = step.settled.includes(k);
        const fill = isAct ? '#f59e0b' : isSet ? '#10b981' : 'var(--surface-alt)';
        const txt = isAct || isSet ? '#fff' : 'var(--text)';
        const dTxt = step.dist[k] === Infinity ? '∞' : step.dist[k];
        return `
          <circle cx="${p.x}" cy="${p.y}" r="22" fill="${fill}" stroke="var(--text)" stroke-width="${isAct ? 3 : 1.5}" />
          <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="14" font-weight="800" fill="${txt}">${k}</text>
          <rect x="${p.x - 18}" y="${p.y + 24}" width="36" height="16" rx="5" fill="var(--surface)" stroke="var(--border)" />
          <text x="${p.x}" y="${p.y + 36}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--primary)">D=${dTxt}</text>
        `;
      }).join('');

      return `
        <svg viewBox="0 0 760 250" class="sim-svg" role="img" aria-label="Đồ thị thuật toán Dijkstra">
          ${edgeSvg}
          ${nodeSvg}
          <text x="16" y="242" font-size="10.5" fill="var(--text-subtle)">🟠 Đang chốt  |  🟢 Đã thuộc N' &amp; cạnh cây đường đi ngắn nhất</text>
        </svg>
      `;
    }
  };

  /* ------------------------------------------------------------------------
     7. CH5 — TRUY VẾT MAC / IP QUA SWITCH & ROUTER + SWITCH TỰ HỌC + ARP
     ------------------------------------------------------------------------ */
  SIMS['ch5-mac-ip-switch'] = {
    id: 'ch5-mac-ip-switch',
    chapterId: 'ch5',
    short: 'Ch5',
    title: 'Truy vết MAC/IP qua Switch & Router + Switch Tự học & ARP',
    subtitle: 'Quy trình "ăn điểm" nhất cuối kỳ: Thấy tận mắt Switch giữ nguyên MAC/IP & học MAC nguồn, còn Router giữ nguyên IP và ĐỔI MAC!',
    lessonIds: ['L11', 'L12'],
    slideRef: { deckId: 'T5', page: 44 },
    defaultState: {},
    getSteps() {
      return [
        {
          title: 'Bước 1: Host A kiểm tra IP đích 10.0.2.2 → Khác subnet! Dùng ARP tìm MAC của Default Gateway R0',
          desc: 'Host A (<code>10.0.1.1/24</code>) thấy Host B (<code>10.0.2.2/24</code>) khác mạng con nên gửi <strong>ARP Request Broadcast (<code>FF-FF-FF-FF-FF-FF</code>)</strong> để hỏi MAC cổng <code>R0</code> của Router R (không hỏi trực tiếp MAC của B!).',
          pktX: 140, macChanged: false, srcMac: 'AA', dstMac: 'FF-FF (ARP)', srcIp: '10.0.1.1', dstIp: '10.0.1.254',
          sw1: ['(Trống)'], sw2: ['(Trống)'], badge: 'ARP Broadcast',
          inspector: { 'Tầng 2 (MAC)': 'AA → FF-FF-FF-FF-FF-FF', 'Tầng 3': 'Hỏi MAC của Gateway 10.0.1.254', 'Bẫy đề thi': 'Khác subnet → Dst MAC = MAC của Router!' }
        },
        {
          title: 'Bước 2: Chặng 1 (A → Switch 1) — Đóng Frame gửi tới Router R0',
          desc: 'Nhận được ARP Reply (<code>R0</code>), Host A đóng gói: <strong>IP nguồn/đích là của A → B</strong>, còn <strong>MAC đích là <code>R0</code></strong> (cổng gần nhất của Router)!',
          pktX: 185, macChanged: false, srcMac: 'AA', dstMac: 'R0', srcIp: '10.0.1.1', dstIp: '10.0.2.2',
          sw1: ['Học: AA → Cổng 1'], sw2: ['(Trống)'], badge: 'Frame chặng 1',
          inspector: { 'Src MAC → Dst MAC': 'AA → R0', 'Src IP → Dst IP': '10.0.1.1 → 10.0.2.2', 'Switch 1 học gì?': 'CHỈ học MAC nguồn (AA → P1)!' }
        },
        {
          title: 'Bước 3: Chặng 2 (Switch 1 → Router R) — Switch KHÔNG đổi MAC, KHÔNG đổi IP!',
          desc: 'Switch 1 tra bảng MAC, chuyển Frame ra Cổng 2 tới Router R. <strong>Switch là thiết bị tầng 2 trong suốt</strong>: giữ nguyên 100% <code>Src MAC=AA, Dst MAC=R0</code> và <code>IP=10.0.1.1→10.0.2.2</code>!',
          pktX: 300, macChanged: false, srcMac: 'AA', dstMac: 'R0', srcIp: '10.0.1.1', dstIp: '10.0.2.2',
          sw1: ['AA → P1', 'R0 → P2'], sw2: ['(Trống)'], badge: 'Qua Switch 1 (không đổi!)',
          inspector: { 'Src MAC → Dst MAC': 'AA → R0 (giữ nguyên!)', 'Src IP → Dst IP': '10.0.1.1 → 10.0.2.2 (giữ nguyên!)', 'Kết luận': 'Switch không bao giờ sửa MAC/IP' }
        },
        {
          title: 'Bước 4: Tại Router R — Bóc Frame cũ, GIỮ NGUYÊN IP, ĐỔI MỚI CẢ 2 ĐỊA CHỈ MAC!',
          desc: 'Router R bóc lớp Frame, đọc <code>Dest IP = 10.0.2.2</code> → tra bảng định tuyến đẩy sang cổng <code>E1 (MAC R1)</code>. Router đóng Frame mới với <strong><code>Src MAC = R1, Dst MAC = BB</code></strong> trong khi <strong>IP vẫn là <code>10.0.1.1 → 10.0.2.2</code></strong>!',
          pktX: 465, macChanged: true, srcMac: 'R1', dstMac: 'BB', srcIp: '10.0.1.1', dstIp: '10.0.2.2',
          sw1: ['AA → P1', 'R0 → P2'], sw2: ['Học: R1 → Cổng 1'], badge: '⚡ Router ĐỔI MAC!',
          inspector: { 'Src MAC → Dst MAC': 'R1 → BB (ĐÃ ĐỔI!)', 'Src IP → Dst IP': '10.0.1.1 → 10.0.2.2 (KHÔNG ĐỔI!)', 'Switch 2 học gì?': 'Học MAC nguồn mới (R1 → P1)' }
        },
        {
          title: 'Bước 5: Chặng cuối (Switch 2 → Host B) — Host B nhận trọn vẹn dữ liệu!',
          desc: 'Switch 2 chuyển tiếp Frame tới cổng 2 (Host B) mà không đổi MAC/IP. Host B thấy <code>Dst MAC = BB</code> và <code>Dst IP = 10.0.2.2</code> trùng với mình nên mở gói giao tầng trên!',
          pktX: 600, macChanged: false, srcMac: 'R1', dstMac: 'BB', srcIp: '10.0.1.1', dstIp: '10.0.2.2',
          sw1: ['AA → P1', 'R0 → P2'], sw2: ['R1 → P1', 'BB → P2'], badge: '✅ Host B nhận đủ!',
          inspector: { 'Quy tắc nhớ nhanh': 'Qua Router: IP giữ nguyên, MAC đổi mới', 'Qua Switch': 'Cả IP và MAC đều giữ nguyên!', 'Switch học': 'Luôn học (Src MAC, Cổng vào)' }
        }
      ];
    },
    renderSVG(step) {
      return `
        <svg viewBox="0 0 760 258" class="sim-svg" role="img" aria-label="Truy vết MAC và IP qua Switch và Router">
          <line x1="95" y1="95" x2="665" y2="95" stroke="var(--border-strong)" stroke-width="5" />

          <!-- Host A -->
          <rect x="18" y="62" width="90" height="66" rx="10" fill="var(--surface-alt)" stroke="var(--primary)" stroke-width="2" />
          <text x="63" y="84" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">Host A</text>
          <text x="63" y="100" text-anchor="middle" font-size="9.5" fill="var(--success)">10.0.1.1</text>
          <text x="63" y="115" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--warning)">MAC: AA</text>

          <!-- Switch 1 -->
          <rect x="182" y="68" width="88" height="54" rx="9" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
          <text x="226" y="92" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--primary)">Switch 1</text>
          <text x="226" y="109" text-anchor="middle" font-size="9.5" fill="var(--text-subtle)">P1 ⇄ P2 (L2)</text>

          <!-- Router R -->
          <rect x="336" y="58" width="92" height="74" rx="12" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="2.5" />
          <text x="382" y="80" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">Router R</text>
          <text x="382" y="97" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">E0: R0 | E1: R1</text>
          <text x="382" y="114" text-anchor="middle" font-size="9" font-weight="700" fill="var(--warning)">Tầng 3 (Đổi MAC)</text>

          <!-- Switch 2 -->
          <rect x="494" y="68" width="88" height="54" rx="9" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
          <text x="538" y="92" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--primary)">Switch 2</text>
          <text x="538" y="109" text-anchor="middle" font-size="9.5" fill="var(--text-subtle)">P1 ⇄ P2 (L2)</text>

          <!-- Host B -->
          <rect x="652" y="62" width="90" height="66" rx="10" fill="var(--surface-alt)" stroke="var(--success)" stroke-width="2" />
          <text x="697" y="84" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">Host B</text>
          <text x="697" y="100" text-anchor="middle" font-size="9.5" fill="var(--success)">10.0.2.2</text>
          <text x="697" y="115" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--warning)">MAC: BB</text>

          <!-- Flying Frame Marker -->
          <g transform="translate(${step.pktX}, 30)">
            <rect x="-62" y="-16" width="124" height="26" rx="13" fill="${step.macChanged ? '#f59e0b' : '#2563eb'}" />
            <text y="1" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${step.badge}</text>
            <line x1="0" y1="10" x2="0" y2="30" stroke="${step.macChanged ? '#f59e0b' : '#2563eb'}" stroke-width="2.5" stroke-dasharray="3 2" />
          </g>

          <!-- Live Frame Header Inspector inside SVG -->
          <rect x="20" y="152" width="440" height="90" rx="10" fill="var(--surface-alt)" stroke="var(--border-strong)" />
          <text x="36" y="173" font-size="11.5" font-weight="800" fill="var(--text)">🔍 Soi Header gói tin đang bay:</text>
          <rect x="34" y="182" width="198" height="48" rx="7" fill="${step.macChanged ? 'var(--warning-soft)' : 'var(--surface)'}" stroke="var(--warning)" stroke-width="2" />
          <text x="133" y="201" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--warning)">L2 Header (MAC)</text>
          <text x="133" y="220" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--text)">${step.srcMac} → ${step.dstMac}</text>

          <rect x="244" y="182" width="202" height="48" rx="7" fill="var(--success-soft)" stroke="var(--success)" stroke-width="2" />
          <text x="345" y="201" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--success)">L3 Header (IP — Cố định)</text>
          <text x="345" y="220" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text)">${step.srcIp} → ${step.dstIp}</text>

          <!-- Switch MAC Tables -->
          <rect x="476" y="152" width="128" height="90" rx="10" fill="var(--surface-alt)" stroke="var(--border)" />
          <text x="540" y="172" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--primary)">Bảng Switch 1</text>
          ${step.sw1.map((row, idx) => `<text x="540" y="${194 + idx * 18}" text-anchor="middle" font-size="10.5" fill="var(--text)">${row}</text>`).join('')}

          <rect x="614" y="152" width="128" height="90" rx="10" fill="var(--surface-alt)" stroke="var(--border)" />
          <text x="678" y="172" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--primary)">Bảng Switch 2</text>
          ${step.sw2.map((row, idx) => `<text x="678" y="${194 + idx * 18}" text-anchor="middle" font-size="10.5" fill="var(--text)">${row}</text>`).join('')}
        </svg>
      `;
    }
  };

  /* ------------------------------------------------------------------------
     8. CH5 — CSMA/CD (ETHERNET ĐỤNG ĐỘ & BACKOFF) VS CSMA/CA (WI-FI RTS/CTS)
     ------------------------------------------------------------------------ */
  SIMS['ch5-csma'] = {
    id: 'ch5-csma',
    chapterId: 'ch5',
    short: 'Ch5',
    title: 'Đa truy cập CSMA/CD (Ethernet) vs CSMA/CA (Wi-Fi 802.11)',
    subtitle: 'Vì sao nghe kênh rảnh vẫn có thể đụng độ (do d_prop > 0) và cách Wi-Fi dùng RTS/CTS + ACK để tránh đụng độ.',
    lessonIds: ['L11'],
    slideRef: { deckId: 'T5', page: 31 },
    defaultState: { mode: 'cd' },
    getSteps(st) {
      if (st.mode === 'ca') {
        return [
          { title: 'Bước 1 (CSMA/CA): Máy A nghe kênh rảnh đủ thời gian DIFS → Gửi RTS', desc: 'Wi-Fi không phát hiện được đụng độ khi đang phát (do công suất phát áp đảo tín hiệu thu). Máy A chờ <code>DIFS</code> rồi gửi khung nhỏ <strong>RTS (Request To Send)</strong> tới Access Point.', active: 'rts', navB: false, inspector: { 'Giao thức': 'CSMA/CA (IEEE 802.11)', 'Khung đang gửi': 'RTS (A → AP)', 'Vấn đề cần giải': 'Hidden Terminal (A và B không thấy nhau!)' } },
          { title: 'Bước 2: AP chờ SIFS → Phát quảng bá CTS — Bật NAV khóa Máy B!', desc: 'Access Point phát <strong>CTS (Clear To Send)</strong> cho cả vùng phủ sóng. Máy A biết được phép truyền; <strong>Máy B nghe thấy CTS nên kích hoạt bộ đếm NAV im lặng</strong>, tránh gây đụng độ!', active: 'cts', navB: true, inspector: { 'Khung đang gửi': 'CTS (AP → A & B)', 'Máy B': '🔇 Đang im lặng theo NAV', 'Khoảng chờ': 'SIFS (ngắn hơn DIFS)' } },
          { title: 'Bước 3: Máy A truyền DATA nguyên vẹn không bị đụng độ', desc: 'Vì Máy B đã tạm hoãn theo NAV, Máy A truyền toàn bộ khung <strong>DATA</strong> tới AP an toàn.', active: 'data', navB: true, inspector: { 'Khung đang gửi': 'DATA (A → AP)', 'Đụng độ': '0 (đã tránh thành công!)', 'So với Ethernet': 'CSMA/CD phát hiện & hủy; CSMA/CA phòng tránh trước' } },
          { title: 'Bước 4: AP nhận đúng DATA → Chờ SIFS → Trả khung ACK xác nhận!', desc: 'Khác với Ethernet có dây (không có ACK tầng 2), <strong>Wi-Fi 802.11 bắt buộc có khung ACK</strong> để Máy A biết khung không bị nhiễu/đụng độ!', active: 'ack', navB: false, inspector: { 'Khung đang gửi': 'ACK (AP → A)', 'Ghi nhớ thi': 'Ethernet = CSMA/CD; Wi-Fi = CSMA/CA + ACK' } }
        ];
      }

      return [
        { title: 'Bước 1 (t = 0): Máy A nghe cáp rảnh (Carrier Sense) → Bắt đầu phát tín hiệu', desc: 'Tín hiệu điện từ của Máy A bắt đầu lan truyền dọc cáp với tốc độ hữu hạn (<code>d_prop > 0</code>). Lúc này sóng <strong>chưa kịp chạy tới Máy C</strong>!', waveA: [90, 290], waveC: null, boom: false, backoff: false, inspector: { 'Máy A': '📡 Đang phát (nghe kênh rảnh)', 'Máy C': 'Nghe thấy kênh RẢNH (sóng A chưa tới!)', 'Nguyên nhân sâu xa': 'Độ trễ lan truyền d_prop > 0' } },
        { title: 'Bước 2 (t < d_prop): Máy C tưởng kênh rảnh nên cũng phát → 💥 ĐỤNG ĐỘ!', desc: 'Trước khi tín hiệu của A kịp đến C, Máy C nghe kênh rảnh và phát luôn! Hai luồng tín hiệu gặp nhau giữa cáp gây <strong>ĐỤNG ĐỘ (Collision)</strong>!', waveA: [90, 415], waveC: [395, 650], boom: true, backoff: false, inspector: { 'Trạng thái cáp': '💥 COLLISION tại giữa dây!', 'Phát hiện': 'Cả A và C nghe thấy nhiễu bất thường (Collision Detection)' } },
        { title: 'Bước 3: Dừng phát ngay + Phát tín hiệu Jam (48 bit) + Binary Exponential Backoff', desc: 'Ngay khi phát hiện đụng độ, A và C <strong>ngừng phát lập tức</strong> (không phí thời gian phát hết frame), bắn tín hiệu <strong>Jam</strong> để cả mạng biết, rồi chọn ngẫu nhiên <code>K ∈ {0, 1, ..., 2^m - 1}</code> đợi <code>K × 512 bit-time</code>.', waveA: [90, 650], waveC: null, boom: false, backoff: true, inspector: { 'Lần đụng độ m=1': 'K ∈ {0, 1}', 'Máy A bốc được': 'K = 0 → thử lại ngay', 'Máy C bốc được': 'K = 1 → đợi 512 bit-time' } },
        { title: 'Bước 4: Máy A đợi ngắn hơn → Phát lại thành công trọn vẹn!', desc: 'Máy A phát lại khi Máy C vẫn đang đếm ngược backoff. Khi Máy C hết thời gian đợi, nó nghe kênh đang bận nên nhường cho A phát xong trước!', waveA: [90, 650], waveC: null, boom: false, backoff: false, ok: true, inspector: { 'Hiệu suất CSMA/CD': 'η = 1 / (1 + 5 · t_prop / t_trans)', 'Càng nhiều đụng độ': 'Miền K tăng gấp đôi (m tối đa 10 → 1023)', 'Lưu ý': 'Switch hiện đại full-duplex tách Collision Domain!' } }
      ];
    },
    renderControls(st) {
      return `
        <div class="sim-mode-pills">
          <button type="button" class="chip ${st.mode === 'cd' ? 'active' : ''}" data-sim-set="mode:cd">⚡ Ethernet CSMA/CD (Đụng độ &amp; Backoff)</button>
          <button type="button" class="chip ${st.mode === 'ca' ? 'active' : ''}" data-sim-set="mode:ca">📶 Wi-Fi 802.11 CSMA/CA (RTS / CTS / NAV / ACK)</button>
        </div>
      `;
    },
    renderSVG(step, st) {
      if (st.mode === 'ca') {
        const aCol = step.active === 'rts' || step.active === 'data' ? '#2563eb' : '#10b981';
        return `
          <svg viewBox="0 0 760 225" class="sim-svg" role="img" aria-label="Mô phỏng CSMA/CA Wi-Fi">
            <!-- Radio coverage circles -->
            <circle cx="130" cy="115" r="100" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 5" />
            <circle cx="630" cy="115" r="100" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 5" />

            <!-- Nodes -->
            <rect x="65" y="84" width="110" height="62" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
            <text x="120" y="112" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">📱 Máy A</text>
            <text x="120" y="130" text-anchor="middle" font-size="10" fill="var(--primary)">Muốn gửi DATA</text>

            <rect x="315" y="76" width="130" height="78" rx="12" fill="var(--success-soft)" stroke="var(--success)" stroke-width="2.4" />
            <text x="380" y="110" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">📶 Access Point</text>
            <text x="380" y="130" text-anchor="middle" font-size="10" fill="var(--success)">Điều phối CTS/ACK</text>

            <rect x="585" y="84" width="110" height="62" rx="10" fill="${step.navB ? 'var(--warning-soft)' : 'var(--surface-alt)'}" stroke="${step.navB ? 'var(--warning)' : 'var(--border-strong)'}" stroke-width="2" />
            <text x="640" y="112" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">💻 Máy B</text>
            <text x="640" y="130" text-anchor="middle" font-size="10" font-weight="700" fill="${step.navB ? 'var(--warning)' : 'var(--text-subtle)'}">${step.navB ? '🔇 NAV: Đang im lặng' : 'Hidden node'}</text>

            <!-- Active Arrows -->
            ${step.active === 'rts' ? `<line x1="178" y1="115" x2="310" y2="115" stroke="${aCol}" stroke-width="4" /><rect x="206" y="86" width="76" height="22" rx="6" fill="${aCol}" /><text x="244" y="101" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">RTS →</text>` : ''}
            ${step.active === 'cts' ? `<line x1="312" y1="115" x2="180" y2="115" stroke="#10b981" stroke-width="4" /><line x1="448" y1="115" x2="580" y2="115" stroke="#f59e0b" stroke-width="4" /><rect x="206" y="86" width="78" height="22" rx="6" fill="#10b981" /><text x="245" y="101" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">← CTS</text><rect x="476" y="86" width="84" height="22" rx="6" fill="#f59e0b" /><text x="518" y="101" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">CTS (NAV) →</text>` : ''}
            ${step.active === 'data' ? `<line x1="178" y1="115" x2="310" y2="115" stroke="#2563eb" stroke-width="6" /><rect x="198" y="84" width="92" height="24" rx="6" fill="#2563eb" /><text x="244" y="100" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">DATA →</text>` : ''}
            ${step.active === 'ack' ? `<line x1="312" y1="115" x2="180" y2="115" stroke="#10b981" stroke-width="4" /><rect x="206" y="86" width="78" height="22" rx="6" fill="#10b981" /><text x="245" y="101" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">← ACK ✅</text>` : ''}
          </svg>
        `;
      }

      // CSMA/CD shared bus SVG
      const wA = step.waveA;
      const wC = step.waveC;
      return `
        <svg viewBox="0 0 760 225" class="sim-svg" role="img" aria-label="Mô phỏng CSMA/CD Ethernet">
          <!-- Shared Bus -->
          <line x1="65" y1="130" x2="695" y2="130" stroke="var(--border-strong)" stroke-width="8" stroke-linecap="round" />

          <!-- Signal Waves -->
          ${wA ? `<rect x="${wA[0]}" y="121" width="${wA[1] - wA[0]}" height="18" rx="6" fill="${step.backoff ? '#f59e0b' : step.ok ? '#10b981' : '#2563eb'}" opacity="0.88" />` : ''}
          ${wC ? `<rect x="${wC[0]}" y="121" width="${wC[1] - wC[0]}" height="18" rx="6" fill="#8b5cf6" opacity="0.88" />` : ''}

          <!-- Collision Boom -->
          ${step.boom ? `<circle cx="405" cy="130" r="24" fill="#ef4444" stroke="#fff" stroke-width="3" /><text x="405" y="135" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">💥</text><text x="405" y="175" text-anchor="middle" font-size="12" font-weight="800" fill="#ef4444">ĐỤNG ĐỘ (COLLISION)!</text>` : ''}
          ${step.backoff ? `<text x="380" y="174" text-anchor="middle" font-size="12" font-weight="800" fill="var(--warning)">🚨 Phát Jam Signal 48-bit → A đợi K=0, C đợi K=1 (512 bit-time)</text>` : ''}
          ${step.ok ? `<text x="380" y="174" text-anchor="middle" font-size="12" font-weight="800" fill="var(--success)">✅ Máy A truyền lại trọn vẹn Frame thành công!</text>` : ''}

          <!-- Drop lines & Hosts -->
          ${[
            { id: 'A', x: 95, sub: step.backoff ? 'Backoff K=0' : 'Phát Frame', col: '#2563eb' },
            { id: 'B', x: 285, sub: 'Đang nghe', col: 'var(--border-strong)' },
            { id: 'C', x: 645, sub: step.backoff ? 'Backoff K=1' : 'Phát Frame', col: '#8b5cf6' }
          ].map((h) => `
            <line x1="${h.x}" y1="82" x2="${h.x}" y2="128" stroke="var(--text-muted)" stroke-width="2.5" />
            <rect x="${h.x - 48}" y="28" width="96" height="54" rx="10" fill="var(--surface-alt)" stroke="${h.col}" stroke-width="2" />
            <text x="${h.x}" y="52" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">Host ${h.id}</text>
            <text x="${h.x}" y="70" text-anchor="middle" font-size="10" fill="var(--text-subtle)">${h.sub}</text>
          `).join('')}
        </svg>
      `;
    }
  };
})(window);

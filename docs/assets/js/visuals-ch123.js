/* ==========================================================================
   visuals-ch123.js — Interactive Animated Simulations for Chapters 1, 2, 3
   1. ch1-transfer : 5-Layer Encapsulation + Store-and-Forward (d_trans/d_prop)
   2. ch2-http-dns : HTTP Non-Persistent vs Persistent + DNS Iterative/Recursive
   3. ch3-gbn-sr   : Reliable Data Transfer — Go-Back-N vs Selective Repeat
   4. ch3-tcp-reno : TCP Handshake/Seq-ACK/FIN + Interactive TCP Reno cwnd Lab
   ========================================================================== */

(function (window) {
  'use strict';

  const SIMS = (window.IT005VisualSims = window.IT005VisualSims || {});

  /* ------------------------------------------------------------------------
     1. CH1 — TRUYỀN FILE, ĐÓNG GÓI 5 TẦNG & STORE-AND-FORWARD
     ------------------------------------------------------------------------ */
  SIMS['ch1-transfer'] = {
    id: 'ch1-transfer',
    chapterId: 'ch1',
    short: 'Ch1',
    title: 'Truyền file 5 tầng & Store-and-Forward',
    subtitle: 'Trực quan hóa đóng gói PDU (Message → Frame → Bit) và cơ chế chờ đủ gói tại Router (d_trans vs d_prop).',
    lessonIds: ['L01'],
    slideRef: { deckId: 'T1', page: 48 },
    defaultState: { preset: 'ckde1' },
    getSteps(st) {
      if (st.preset === 'encap') {
        return [
          {
            title: 'Bước 1: Tầng Ứng dụng (Application) tạo Message',
            desc: 'Trình duyệt trên Host A tạo bản tin <strong>Message (M)</strong> — ví dụ file hoặc yêu cầu <code>HTTP GET</code>. Lúc này dữ liệu chưa có Port, IP hay MAC.',
            activeLayer: 0, packetPos: 'hostA', phase: 'encap',
            inspector: { L5: 'M (Dữ liệu file)', L4: '—', L3: '—', L2: '—', Note: 'PDU = Message' }
          },
          {
            title: 'Bước 2: Tầng Vận chuyển (Transport) gắn Header H_t → Segment',
            desc: 'TCP/UDP gắn <strong>Source Port &amp; Dest Port</strong> (và Seq/ACK nếu là TCP) tạo thành <strong>Segment</strong> để phân kênh đúng tiến trình.',
            activeLayer: 1, packetPos: 'hostA', phase: 'encap',
            inspector: { L5: 'M', L4: 'H_t (Port, Seq/ACK)', L3: '—', L2: '—', Note: 'PDU = Segment' }
          },
          {
            title: 'Bước 3: Tầng Mạng (Network) gắn Header H_n → Datagram',
            desc: 'IP gắn <strong>Source IP &amp; Dest IP</strong> tạo thành <strong>Datagram (Packet)</strong> giúp các Router dọc đường biết hướng đi tới mạng đích.',
            activeLayer: 2, packetPos: 'hostA', phase: 'encap',
            inspector: { L5: 'M', L4: 'H_t', L3: 'H_n (IP_A → IP_B)', L2: '—', Note: 'PDU = Datagram' }
          },
          {
            title: 'Bước 4: Tầng Liên kết (Link) gắn Header H_l → Frame & đẩy lên dây',
            desc: 'Card mạng (NIC) gắn <strong>Src MAC &amp; Dst MAC</strong> (cùng CRC cuối frame) tạo thành <strong>Frame</strong>, sau đó Tầng Vật lý biến thành chuỗi <strong>Bit</strong> đẩy ra dây.',
            activeLayer: 3, packetPos: 'link1', phase: 'encap',
            inspector: { L5: 'M', L4: 'H_t', L3: 'H_n', L2: 'H_l (MAC_A → MAC_R1)', Note: 'PDU = Frame → Bit' }
          },
          {
            title: 'Bước 5: Switch tầng 2 chỉ mở tới Link; Router tầng 3 mở tới Network',
            desc: '<strong>Router</strong> chỉ bóc tới tầng 3 (đọc <code>Dest IP</code> để tra bảng định tuyến), đóng <strong>Frame mới</strong> với MAC chặng kế rồi phát đi — không đụng vào Segment/Message!',
            activeLayer: 2, packetPos: 'router', phase: 'encap',
            inspector: { L5: 'M (giữ nguyên)', L4: 'H_t (giữ nguyên)', L3: 'H_n (IP giữ nguyên)', L2: 'H_l MỚI (MAC_R2 → MAC_B)', Note: 'Router xử lý tối đa tầng 3' }
          },
          {
            title: 'Bước 6: Host B mở gói (Decapsulation) ngược từ dưới lên',
            desc: 'Host B kiểm tra MAC → kiểm tra IP → đẩy theo Port lên đúng ứng dụng → nhận trọn vẹn <strong>Message (M)</strong> ban đầu.',
            activeLayer: 0, packetPos: 'hostB', phase: 'encap',
            inspector: { L5: 'M (nhận đủ!)', L4: 'Đã bóc H_t', L3: 'Đã bóc H_n', L2: 'Đã bóc H_l', Note: 'Hoàn tất truyền file!' }
          }
        ];
      }

      const isLong = st.preset === 'prop';
      const Ltxt = isLong ? '1500 B (12.000 bit)' : '1 MB (8×10⁶ bit)';
      const Rtxt = isLong ? 'R₁=R₂=6 Mbps' : 'R₁=R₂=10 Mbps';
      const dt = isLong ? 2 : 800;
      const dp = isLong ? 5 : 0;
      return [
        {
          title: `t = 0 ms: Host A bắt đầu đẩy bit ĐẦU TIÊN của gói (${Ltxt})`,
          desc: `Trên đường truyền ${Rtxt}, thời gian đẩy trọn gói lên dây là <strong>d_trans = L/R = ${dt} ms</strong>, thời gian tín hiệu chạy hết dây là <strong>d_prop = ${dp} ms</strong>.`,
          t: 0, headX: 115, tailX: 115, routerBuf: 0, phase: 'sf', dt, dp,
          inspector: { 'Thời điểm t': '0 ms', 'Bit đầu': 'Rời Host A', 'Bit cuối': 'Chưa phát', 'Bộ đệm Router': '0%' }
        },
        {
          title: `t = ${dt / 2} ms: Nửa gói đang nằm trên dây (Host A vẫn đang đẩy bit)`,
          desc: 'Độ dài vật lý của "dải gói tin" đang trôi trên liên kết 1 phụ thuộc vào tỉ số giữa <strong>d_trans</strong> và <strong>d_prop</strong>. Router đã bắt đầu nhận các bit đầu nhưng <strong>CHƯA ĐƯỢC</strong> phát sang liên kết 2!',
          t: dt / 2, headX: isLong ? 225 : 375, tailX: 115, routerBuf: isLong ? 0 : 50, phase: 'sf', dt, dp,
          inspector: { 'Thời điểm t': `${dt / 2} ms`, 'Bit đầu': isLong ? 'Đang chạy trên Link 1' : 'Đã vào bộ đệm Router', 'Bit cuối': 'Chưa rời A', 'Bộ đệm Router': isLong ? '0% (chờ tín hiệu tới)' : '50% (chưa đủ gói!)' }
        },
        {
          title: `t = ${dt + dp} ms: Bit CUỐI vừa vào đủ Router — Bắt đầu Store-and-Forward!`,
          desc: `Đúng thời điểm <strong>t = d_trans + d_prop = ${dt + dp} ms</strong>, Router đã nhận đủ 100% gói tin (kiểm tra lỗi xong) nên lập tức đẩy <strong>bit đầu tiên</strong> sang Liên kết 2! ${!isLong ? 'Vì đề bỏ qua d_prop = 0, bit đầu chạm máy B ngay lúc <strong>800 ms</strong> (đáp án CK-DE1 C31)!' : ''}`,
          t: dt + dp, headX: isLong ? 415 : 640, tailX: 375, routerBuf: 100, phase: 'sf', dt, dp,
          inspector: { 'Thời điểm t': `${dt + dp} ms`, 'Bit đầu': isLong ? 'Rời Router sang Link 2' : 'CHẠM HOST B (800 ms!)', 'Bit cuối': 'Vừa vào đủ Router', 'Bộ đệm Router': '100% → Phát ngay!' }
        },
        {
          title: `t = ${dt + dp + dt / 2} ms: Router đang đẩy gói trên Liên kết 2 tới Host B`,
          desc: 'Liên kết 1 đã rảnh (có thể nhận gói kế tiếp theo kiểu pipeline), trong khi Router đẩy dần các bit của gói 1 lên Liên kết 2 về phía Host B.',
          t: dt + dp + dt / 2, headX: isLong ? 535 : 645, tailX: 415, routerBuf: 50, phase: 'sf', dt, dp,
          inspector: { 'Thời điểm t': `${dt + dp + dt / 2} ms`, 'Bit đầu': isLong ? 'Đang chạy trên Link 2' : 'Đã ở Host B', 'Bit cuối': 'Đang ở Router', 'Bộ đệm Router': '50% đang xả' }
        },
        {
          title: `t = ${2 * (dt + dp)} ms: Bit CUỐI chạm Host B — Hoàn tất nhận toàn bộ gói!`,
          desc: `Tổng thời gian đầu–cuối để nhận trọn vẹn cả gói qua 2 liên kết giống nhau là <strong>2 × (d_trans + d_prop) = ${2 * (dt + dp)} ms</strong>. Hãy phân biệt cực kỹ đề hỏi <em>"bit đầu tiên đến B"</em> (${dt + 2 * dp} ms) hay <em>"toàn bộ gói đến B"</em> (${2 * (dt + dp)} ms)!`,
          t: 2 * (dt + dp), headX: 645, tailX: 645, routerBuf: 0, phase: 'sf', dt, dp,
          inspector: { 'Thời điểm t': `${2 * (dt + dp)} ms`, 'Bit đầu tới B lúc': `${dt + 2 * dp} ms`, 'Toàn bộ gói tới B': `${2 * (dt + dp)} ms`, 'Trạng thái': '✅ Host B nhận đủ 100%' }
        }
      ];
    },
    renderControls(st) {
      return `
        <div class="sim-mode-pills">
          <button type="button" class="chip ${st.preset === 'ckde1' ? 'active' : ''}" data-sim-set="preset:ckde1">📦 Store-and-Forward (Đề CK-DE1 C31: 1 MB)</button>
          <button type="button" class="chip ${st.preset === 'prop' ? 'active' : ''}" data-sim-set="preset:prop">🌐 Có trễ lan truyền d_prop (1500 B)</button>
          <button type="button" class="chip ${st.preset === 'encap' ? 'active' : ''}" data-sim-set="preset:encap">🥞 Đóng gói 5 tầng (Encapsulation)</button>
        </div>
      `;
    },
    renderSVG(step, st) {
      if (step.phase === 'encap') {
        const layers = [
          { name: '5. Application', pdu: 'Message (M)', color: '#8b5cf6' },
          { name: '4. Transport', pdu: 'H_t | M (Segment)', color: '#f59e0b' },
          { name: '3. Network', pdu: 'H_n | H_t | M (Datagram)', color: '#2563eb' },
          { name: '2. Link', pdu: 'H_l | H_n | H_t | M (Frame)', color: '#10b981' },
          { name: '1. Physical', pdu: '01011010... (Bits)', color: '#64748b' }
        ];
        const stackHtml = layers.map((l, idx) => {
          const y = 34 + idx * 42;
          const activeA = step.packetPos === 'hostA' && step.activeLayer === idx;
          const activeB = step.packetPos === 'hostB' && step.activeLayer === idx;
          const activeR = step.packetPos === 'router' && idx >= 2 && step.activeLayer === idx;
          return `
            <rect x="28" y="${y}" width="185" height="32" rx="7" fill="${activeA ? l.color : 'var(--surface-alt)'}" stroke="${l.color}" stroke-width="${activeA ? 2.5 : 1.4}" />
            <text x="120" y="${y + 20}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${activeA ? '#fff' : 'var(--text)'}">${l.name}</text>

            ${idx >= 2 ? `
              <rect x="305" y="${y}" width="150" height="32" rx="7" fill="${activeR ? l.color : 'var(--surface-alt)'}" stroke="${l.color}" stroke-width="${activeR ? 2.5 : 1.4}" />
              <text x="380" y="${y + 20}" text-anchor="middle" font-size="11" font-weight="700" fill="${activeR ? '#fff' : 'var(--text)'}">Router: ${l.name.slice(3)}</text>
            ` : ''}

            <rect x="547" y="${y}" width="185" height="32" rx="7" fill="${activeB ? l.color : 'var(--surface-alt)'}" stroke="${l.color}" stroke-width="${activeB ? 2.5 : 1.4}" />
            <text x="640" y="${y + 20}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${activeB ? '#fff' : 'var(--text)'}">${l.name}</text>
          `;
        }).join('');

        const px = step.packetPos === 'hostA' ? 120 : step.packetPos === 'link1' ? 258 : step.packetPos === 'router' ? 380 : 640;
        const py = step.packetPos === 'link1' ? 218 : (50 + step.activeLayer * 42);
        return `
          <svg viewBox="0 0 760 272" class="sim-svg" role="img" aria-label="Sơ đồ đóng gói 5 tầng Internet">
            <text x="120" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">💻 Host A (Gửi)</text>
            <text x="380" y="102" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--primary)">🔀 Router (Tầng 1–3)</text>
            <text x="640" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">🖥️ Host B (Nhận)</text>
            <line x1="213" y1="218" x2="305" y2="218" stroke="var(--primary)" stroke-width="3" stroke-dasharray="6 4" />
            <line x1="455" y1="218" x2="547" y2="218" stroke="var(--primary)" stroke-width="3" stroke-dasharray="6 4" />
            ${stackHtml}
            <g transform="translate(${px}, ${py})">
              <circle r="11" fill="#ef4444" stroke="#fff" stroke-width="2.5"></circle>
              <text y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">P</text>
            </g>
            <rect x="28" y="246" width="704" height="22" rx="6" fill="var(--primary-soft)" />
            <text x="380" y="261" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--primary)">PDU hiện tại: ${step.inspector.Note} — ${layers[step.activeLayer].pdu}</text>
          </svg>
        `;
      }

      // Store-and-Forward Ribbon SVG
      const ribL = Math.min(step.tailX, step.headX);
      const ribW = Math.max(12, Math.abs(step.headX - step.tailX));
      const showRib = step.t > 0 && step.t < 2 * (step.dt + step.dp);
      const bufH = Math.round((step.routerBuf / 100) * 44);
      return `
        <svg viewBox="0 0 760 240" class="sim-svg" role="img" aria-label="Mô phỏng Store-and-Forward">
          <!-- Links -->
          <line x1="115" y1="110" x2="345" y2="110" stroke="var(--border-strong)" stroke-width="10" stroke-linecap="round" />
          <line x1="415" y1="110" x2="645" y2="110" stroke="var(--border-strong)" stroke-width="10" stroke-linecap="round" />
          <text x="230" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text-muted)">Link 1 (d_trans=${step.dt}ms, d_prop=${step.dp}ms)</text>
          <text x="530" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text-muted)">Link 2 (d_trans=${step.dt}ms, d_prop=${step.dp}ms)</text>

          <!-- Packet Ribbon -->
          ${showRib ? `
            <rect x="${ribL}" y="100" width="${ribW}" height="20" rx="6" fill="var(--primary)" opacity="0.88" />
            <circle cx="${step.headX}" cy="110" r="7" fill="#ef4444" stroke="#fff" stroke-width="2" />
            <text x="${step.headX}" y="138" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ef4444">Bit đầu</text>
            <circle cx="${step.tailX}" cy="110" r="6" fill="#f59e0b" stroke="#fff" stroke-width="2" />
            <text x="${step.tailX}" y="152" text-anchor="middle" font-size="10.5" font-weight="700" fill="#d97706">Bit cuối</text>
          ` : ''}

          <!-- Host A -->
          <rect x="30" y="75" width="85" height="70" rx="12" fill="var(--surface-alt)" stroke="var(--primary)" stroke-width="2" />
          <text x="72" y="105" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">Host A</text>
          <text x="72" y="125" text-anchor="middle" font-size="10.5" fill="var(--text-subtle)">Bên gửi</text>

          <!-- Router + Buffer -->
          <rect x="345" y="62" width="70" height="96" rx="12" fill="var(--surface-alt)" stroke="${step.routerBuf === 100 ? 'var(--success)' : 'var(--warning)'}" stroke-width="2.5" />
          <text x="380" y="82" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">Router</text>
          <rect x="362" y="92" width="36" height="44" rx="5" fill="var(--bg)" stroke="var(--border-strong)" />
          <rect x="364" y="${92 + (44 - bufH)}" width="32" height="${bufH}" rx="3" fill="${step.routerBuf === 100 ? '#10b981' : '#f59e0b'}" />
          <text x="380" y="151" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-muted)">${step.routerBuf}%</text>

          <!-- Host B -->
          <rect x="645" y="75" width="85" height="70" rx="12" fill="${step.t >= 2 * (step.dt + step.dp) ? 'var(--success-soft)' : 'var(--surface-alt)'}" stroke="${step.t >= 2 * (step.dt + step.dp) ? 'var(--success)' : 'var(--primary)'}" stroke-width="2" />
          <text x="687" y="105" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">Host B</text>
          <text x="687" y="125" text-anchor="middle" font-size="10.5" fill="var(--text-subtle)">${step.t >= 2 * (step.dt + step.dp) ? '✅ Đủ 100%' : 'Bên nhận'}</text>

          <!-- Timeline bar -->
          <rect x="30" y="190" width="700" height="34" rx="8" fill="var(--surface-alt)" stroke="var(--border)" />
          <text x="48" y="212" font-size="12" font-weight="800" fill="var(--primary)">⏱ t = ${step.t} ms</text>
          <text x="380" y="212" text-anchor="middle" font-size="11.5" fill="var(--text-muted)">Bit đầu tới B: ${step.dt + 2 * step.dp} ms  |  Toàn bộ gói tới B: ${2 * (step.dt + step.dp)} ms</text>
        </svg>
      `;
    }
  };

  /* ------------------------------------------------------------------------
     2. CH2 — HTTP NON-PERSISTENT VS PERSISTENT & DNS ITERATIVE VS RECURSIVE
     ------------------------------------------------------------------------ */
  SIMS['ch2-http-dns'] = {
    id: 'ch2-http-dns',
    chapterId: 'ch2',
    short: 'Ch2',
    title: 'Tải Web HTTP (Non-Persistent vs Persistent) & DNS',
    subtitle: 'So sánh trực quan số RTT khi tải 1 HTML + 3 ảnh và luồng truy vấn phân giải tên miền DNS.',
    lessonIds: ['L03', 'L04'],
    slideRef: { deckId: 'T2', page: 22 },
    defaultState: { mode: 'http-non' },
    getSteps(st) {
      if (st.mode === 'http-non') {
        return [
          { title: 'RTT 1 — Bắt tay TCP #1 (cho file HTML)', desc: 'HTTP Non-Persistent mở <strong>1 kết nối TCP riêng cho MỖI đối tượng</strong>. Tốn 1 RTT bắt tay trước khi gửi GET.', rtt: 1, arrows: [{ dir: 'r', y: 58, lbl: 'TCP SYN', col: '#f59e0b' }, { dir: 'l', y: 78, lbl: 'SYN-ACK', col: '#f59e0b' }], inspector: { 'Chế độ': 'Non-Persistent (HTTP/1.0)', 'Kết nối TCP đã mở': '1', 'RTT tích lũy': '1 RTT', 'Đối tượng đã tải': '0 / 4' } },
          { title: 'RTT 2 — GET /index.html → Nhận HTML → Đóng TCP #1', desc: 'Client gửi <code>GET /index.html</code>, nhận file HTML thấy cần thêm 3 ảnh <code>img1..3</code>, rồi <strong>đóng ngay kết nối TCP #1</strong>.', rtt: 2, arrows: [{ dir: 'r', y: 102, lbl: 'ACK + GET /index.html', col: '#2563eb' }, { dir: 'l', y: 122, lbl: '200 OK (HTML) + đóng TCP', col: '#10b981' }], inspector: { 'Chế độ': 'Non-Persistent', 'Kết nối TCP đã mở': '1 (đã đóng)', 'RTT tích lũy': '2 RTT', 'Đối tượng đã tải': '1 / 4 (HTML)' } },
          { title: 'RTT 3–4 — Mở TCP #2 mới để tải Ảnh 1', desc: 'Lại tốn thêm <strong>1 RTT mở TCP mới + 1 RTT tải img1.jpg</strong> (tổng 4 RTT).', rtt: 4, arrows: [{ dir: 'r', y: 146, lbl: 'TCP #2 (1 RTT) + GET img1', col: '#2563eb' }, { dir: 'l', y: 166, lbl: '200 OK (img1) + đóng TCP', col: '#10b981' }], inspector: { 'Chế độ': 'Non-Persistent', 'Kết nối TCP đã mở': '2', 'RTT tích lũy': '4 RTT', 'Đối tượng đã tải': '2 / 4' } },
          { title: 'RTT 5–8 — Mở tiếp TCP #3 và TCP #4 cho Ảnh 2 & Ảnh 3', desc: 'Mỗi ảnh tiếp theo lại tốn thêm 2 RTT (nếu tuần tự) → <strong>Tổng = 2 × (1 + 3) = 8 RTT</strong>! Cực kỳ lãng phí thời gian bắt tay TCP.', rtt: 8, arrows: [{ dir: 'r', y: 190, lbl: 'TCP #3 (img2) + TCP #4 (img3)', col: '#ef4444' }, { dir: 'l', y: 210, lbl: 'Xong toàn trang sau 8 RTT!', col: '#10b981' }], inspector: { 'Công thức chuẩn': '2 × (1 + N) RTT', 'N = 3 ảnh': '2 × 4 = 8 RTT', 'Số kết nối TCP': '4 kết nối', 'Nhược điểm': 'Tốn gấp đôi RTT + tải OS' } }
        ];
      }
      if (st.mode === 'http-per') {
        return [
          { title: 'RTT 1 — Chỉ bắt tay TCP DUY NHẤT 1 lần', desc: 'HTTP/1.1 Persistent mở <strong>1 kết nối TCP chung</strong> và giữ mở sau khi gửi phản hồi.', rtt: 1, arrows: [{ dir: 'r', y: 58, lbl: 'TCP SYN (duy nhất 1 lần!)', col: '#f59e0b' }, { dir: 'l', y: 78, lbl: 'SYN-ACK', col: '#f59e0b' }], inspector: { 'Chế độ': 'Persistent (HTTP/1.1)', 'Kết nối TCP đã mở': '1 (giữ mở)', 'RTT tích lũy': '1 RTT', 'Đối tượng đã tải': '0 / 4' } },
          { title: 'RTT 2 — GET /index.html trên kết nối đang mở', desc: 'Nhận file HTML, giữ nguyên kết nối TCP (không đóng!).', rtt: 2, arrows: [{ dir: 'r', y: 102, lbl: 'ACK + GET /index.html', col: '#2563eb' }, { dir: 'l', y: 122, lbl: '200 OK (HTML) — Giữ TCP!', col: '#10b981' }], inspector: { 'Chế độ': 'Persistent', 'Kết nối TCP': '1 (vẫn mở)', 'RTT tích lũy': '2 RTT', 'Đối tượng đã tải': '1 / 4' } },
          { title: 'RTT 3, 4, 5 — Tải tiếp img1, img2, img3 không cần bắt tay lại', desc: 'Không pipelining: mỗi ảnh chỉ tốn đúng <strong>1 RTT</strong>. Tổng = <code>1 RTT (TCP) + 4 RTT (4 file) = 5 RTT</code> (tiết kiệm 3 RTT so với Non-Persistent!). Nếu bật pipelining gửi đồng loạt 3 GET: chỉ còn <strong>3 RTT</strong>!', rtt: 5, arrows: [{ dir: 'r', y: 148, lbl: 'GET img1 → GET img2 → GET img3 (1 RTT/ảnh)', col: '#2563eb' }, { dir: 'l', y: 174, lbl: '200 OK (img1, img2, img3) — Xong sau 5 RTT!', col: '#10b981' }], inspector: { 'Không pipelining': '1 + (1 + 3) = 5 RTT', 'Có pipelining': '1 + 1 + 1 = 3 RTT', 'Số kết nối TCP': 'Chỉ 1 kết nối', 'Ưu điểm': 'Nhanh hơn rõ rệt!' } }
        ];
      }
      if (st.mode === 'dns-iter') {
        return [
          { title: 'Bước 1: Host hỏi Local DNS Server (truy vấn đệ quy)', desc: 'Trình duyệt muốn biết IP của <code>www.uit.edu.vn</code> → gửi truy vấn UDP port 53 tới <strong>Local DNS Server</strong> (ISP / mạng trường).', activeEdge: 'H-L', label: '1. Hỏi www.uit.edu.vn?', inspector: { 'Kiểu phân giải': 'Iterative (Phổ biến thực tế)', 'Đang hỏi': 'Host → Local DNS', 'Cổng': 'UDP 53' } },
          { title: 'Bước 2: Local DNS hỏi Root DNS → nhận giới thiệu tới .vn TLD', desc: 'Root DNS không trả IP đích mà trả <strong>địa chỉ của TLD Server (.vn)</strong>: <em>"Tôi không biết, hãy hỏi .vn TLD!"</em>', activeEdge: 'L-R', label: '2. Hỏi Root ⇄ Trả về .vn TLD', inspector: { 'Người đi hỏi': 'Local DNS (chủ động)', 'Root DNS trả': 'NS của miền .vn', 'Lợi ích': 'Giảm tải cho Root DNS' } },
          { title: 'Bước 3: Local DNS hỏi TLD (.vn) → nhận giới thiệu Authoritative (uit.edu.vn)', desc: 'TLD Server trả về địa chỉ của <strong>Authoritative DNS Server</strong> quản lý trực tiếp <code>uit.edu.vn</code>.', activeEdge: 'L-T', label: '3. Hỏi TLD ⇄ Trả về Auth DNS', inspector: { 'Người đi hỏi': 'Local DNS', 'TLD trả': 'NS của uit.edu.vn', 'Ghi chú': 'Chưa có IP đích' } },
          { title: 'Bước 4: Local DNS hỏi Authoritative → nhận bản ghi A & Cache lại!', desc: 'Authoritative trả bản ghi <code>(www.uit.edu.vn, IP, A)</code>. Local DNS <strong>lưu Cache (theo TTL)</strong> rồi trả IP về cho Host để mở kết nối HTTP!', activeEdge: 'L-A', label: '4. Hỏi Auth ⇄ Trả IP (Bản ghi A) → Host', inspector: { 'Kết quả': 'Bản ghi Type = A (IPv4)', 'Cache': 'Local DNS lưu theo TTL', 'Bước kế tiếp': 'Host mở TCP tới IP nhận được' } }
        ];
      }
      return [
        { title: 'Bước 1–2: Host → Local DNS → Root DNS (đẩy trách nhiệm lên trên)', desc: 'Trong <strong>Recursive DNS</strong>, mỗi server nhận truy vấn sẽ <em>tự đi hỏi cấp tiếp theo</em> thay cho bên gọi mình.', activeEdge: 'R-T', label: 'Host → Local → Root → TLD', inspector: { 'Kiểu phân giải': 'Recursive (Đệ quy hoàn toàn)', 'Nhược điểm': 'Gây tải cực nặng cho Root & TLD DNS' } },
        { title: 'Bước 3–4: TLD → Authoritative rồi trả ngược chuỗi kết quả về Host', desc: 'TLD hỏi Authoritative, nhận IP rồi trả ngược <code>Auth → TLD → Root → Local → Host</code>. Thực tế trên Internet chỉ dùng Recursive ở chặng <strong>Host ↔ Local DNS</strong>, còn phía trên dùng <strong>Iterative</strong>!', activeEdge: 'T-A', label: 'TLD ⇄ Auth → trả ngược về Host', inspector: { 'Bẫy đề thi': 'Root DNS KHÔNG chịu trách nhiệm đệ quy toàn bộ', 'Thực tế': 'Host→Local (Recursive), Local→Root/TLD/Auth (Iterative)' } }
      ];
    },
    renderControls(st) {
      return `
        <div class="sim-mode-pills">
          <button type="button" class="chip ${st.mode === 'http-non' ? 'active' : ''}" data-sim-set="mode:http-non">🌐 HTTP Non-Persistent (8 RTT)</button>
          <button type="button" class="chip ${st.mode === 'http-per' ? 'active' : ''}" data-sim-set="mode:http-per">⚡ HTTP Persistent (5 RTT)</button>
          <button type="button" class="chip ${st.mode === 'dns-iter' ? 'active' : ''}" data-sim-set="mode:dns-iter">🔎 DNS Iterative (Thực tế)</button>
          <button type="button" class="chip ${st.mode === 'dns-rec' ? 'active' : ''}" data-sim-set="mode:dns-rec">🔁 DNS Recursive</button>
        </div>
      `;
    },
    renderSVG(step, st) {
      if (st.mode.startsWith('http')) {
        const arrows = (step.arrows || []).map((a) => {
          const x1 = a.dir === 'r' ? 175 : 585;
          const x2 = a.dir === 'r' ? 585 : 175;
          const tip = a.dir === 'r' ? `${x2 - 10},${a.y - 6} ${x2},${a.y} ${x2 - 10},${a.y + 6}` : `${x2 + 10},${a.y - 6} ${x2},${a.y} ${x2 + 10},${a.y + 6}`;
          return `
            <line x1="${x1}" y1="${a.y}" x2="${x2}" y2="${a.y}" stroke="${a.col}" stroke-width="3" />
            <polygon points="${tip}" fill="${a.col}" />
            <rect x="260" y="${a.y - 16}" width="240" height="20" rx="5" fill="var(--surface)" stroke="${a.col}" stroke-width="1.2" />
            <text x="380" y="${a.y - 2}" text-anchor="middle" font-size="11" font-weight="700" fill="${a.col}">${a.lbl}</text>
          `;
        }).join('');
        return `
          <svg viewBox="0 0 760 245" class="sim-svg" role="img" aria-label="Sơ đồ HTTP RTT">
            <rect x="95" y="14" width="160" height="32" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" />
            <text x="175" y="34" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--primary)">💻 Trình duyệt (Client)</text>
            <rect x="505" y="14" width="160" height="32" rx="8" fill="var(--success-soft)" stroke="var(--success)" />
            <text x="585" y="34" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--success)">🖥️ Web Server</text>
            <line x1="175" y1="46" x2="175" y2="232" stroke="var(--border-strong)" stroke-width="3" stroke-dasharray="5 5" />
            <line x1="585" y1="46" x2="585" y2="232" stroke="var(--border-strong)" stroke-width="3" stroke-dasharray="5 5" />
            ${arrows}
            <rect x="14" y="198" width="142" height="34" rx="8" fill="var(--warning-soft)" stroke="var(--warning)" />
            <text x="85" y="219" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--warning)">⏱ Tổng: ${step.rtt} RTT</text>
          </svg>
        `;
      }

      // DNS topology SVG
      const nodes = {
        H: { x: 85, y: 185, lbl: 'Host', sub: 'Trình duyệt' },
        L: { x: 280, y: 185, lbl: 'Local DNS', sub: 'ISP / UIT' },
        R: { x: 470, y: 52, lbl: 'Root DNS', sub: '(.)' },
        T: { x: 645, y: 120, lbl: 'TLD DNS', sub: '(.vn / .edu)' },
        A: { x: 645, y: 205, lbl: 'Auth DNS', sub: 'uit.edu.vn' }
      };
      const edges = [
        ['H', 'L', 'H-L'], ['L', 'R', 'L-R'], ['L', 'T', 'L-T'], ['L', 'A', 'L-A'], ['R', 'T', 'R-T'], ['T', 'A', 'T-A']
      ];
      const edgeSvg = edges.map(([a, b, key]) => {
        const active = step.activeEdge === key;
        return `<line x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}" stroke="${active ? '#2563eb' : 'var(--border-strong)'}" stroke-width="${active ? 4.5 : 2}" stroke-dasharray="${active ? '' : '5 5'}" />`;
      }).join('');
      const nodeSvg = Object.values(nodes).map((n) => `
        <rect x="${n.x - 56}" y="${n.y - 26}" width="112" height="52" rx="10" fill="var(--surface-alt)" stroke="var(--primary)" stroke-width="1.8" />
        <text x="${n.x}" y="${n.y - 3}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">${n.lbl}</text>
        <text x="${n.x}" y="${n.y + 14}" text-anchor="middle" font-size="10.5" fill="var(--text-subtle)">${n.sub}</text>
      `).join('');
      return `
        <svg viewBox="0 0 760 250" class="sim-svg" role="img" aria-label="Mô phỏng phân giải DNS">
          ${edgeSvg}
          ${nodeSvg}
          <rect x="24" y="16" width="330" height="32" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" />
          <text x="189" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--primary)">${step.label}</text>
        </svg>
      `;
    }
  };

  /* ------------------------------------------------------------------------
     3. CH3 — GO-BACK-N (GBN) VS SELECTIVE REPEAT (SR)
     ------------------------------------------------------------------------ */
  SIMS['ch3-gbn-sr'] = {
    id: 'ch3-gbn-sr',
    chapterId: 'ch3',
    short: 'Ch3',
    title: 'Truyền tin cậy Go-Back-N (GBN) vs Selective Repeat (SR)',
    subtitle: 'So sánh trực quan cách xử lý khi mất Pkt 1 với kích thước cửa sổ N = 4: GBN vứt hết gửi lại vs SR lưu đệm gửi lại đúng 1 gói.',
    lessonIds: ['L05'],
    slideRef: { deckId: 'T3', page: 56 },
    defaultState: { proto: 'gbn' },
    getSteps(st) {
      const isSR = st.proto === 'sr';
      return [
        {
          title: 'Bước 1: Bên gửi phát pipeline 4 gói Pkt 0, 1, 2, 3 (Cửa sổ N = 4)',
          desc: 'Cả GBN và SR đều tận dụng pipeline: gửi liên tiếp 4 gói trong cửa sổ <code>[0, 1, 2, 3]</code> mà không phải chờ từng ACK như Stop-and-Wait.',
          winStart: 0, senderStates: ['sent', 'sent', 'sent', 'sent', 'wait', 'wait'],
          recvStates: ['empty', 'empty', 'empty', 'empty', 'empty', 'empty'],
          flying: [{ id: 0, status: 'ok', y: 78 }, { id: 1, status: 'lost', y: 108 }, { id: 2, status: 'ok', y: 138 }, { id: 3, status: 'ok', y: 168 }],
          inspector: { 'Giao thức': isSR ? 'Selective Repeat (SR)' : 'Go-Back-N (GBN)', 'Cửa sổ gửi': '[0, 1, 2, 3] (N=4)', 'Sự cố': '💥 Pkt 1 bị mất trên đường truyền!' }
        },
        {
          title: 'Bước 2: Pkt 0 tới đích → Trả ACK 0; Pkt 1 MẤT giữa đường!',
          desc: 'Bên nhận nhận đúng thứ tự <code>Pkt 0</code> → giao tầng trên và trả <code>ACK 0</code>. Cửa sổ bên gửi trượt sang <code>[1, 2, 3, 4]</code>. Tuy nhiên <strong>Pkt 1 đã biến mất</strong>!',
          winStart: 1, senderStates: ['acked', 'sent', 'sent', 'sent', 'sent', 'wait'],
          recvStates: ['deliv', 'empty', 'empty', 'empty', 'empty', 'empty'],
          flying: [{ id: 0, status: 'ack', y: 78 }, { id: 1, status: 'lost', y: 108 }, { id: 2, status: 'ok', y: 138 }, { id: 3, status: 'ok', y: 168 }],
          inspector: { 'Pkt 0': '✅ Đã giao tầng trên + ACK 0', 'Pkt 1': '❌ Mất trên mạng', 'Cửa sổ gửi': 'Trượt sang [1, 2, 3, 4]' }
        },
        {
          title: isSR
            ? 'Bước 3 (SR): Pkt 2, 3 đến lệch thứ tự → LƯU ĐỆM & trả ACK 2, ACK 3!'
            : 'Bước 3 (GBN): Pkt 2, 3 đến lệch thứ tự → VỨT BỎ & lặp lại ACK 0!',
          desc: isSR
            ? '<strong>Điểm khác biệt của SR:</strong> Bên nhận có bộ đệm cửa sổ nên <strong>GIỮ LẠI Pkt 2, Pkt 3</strong> (màu xanh dương) và gửi ACK riêng lẻ <code>ACK 2, ACK 3</code> (không dùng ACK tích lũy).'
            : '<strong>Điểm khác biệt của GBN:</strong> Bên nhận đang chờ đúng <code>Pkt 1</code>, không lưu đệm gói lệch thứ tự nên <strong>VỨT BỎ hoàn toàn Pkt 2, Pkt 3</strong> và liên tục gửi lại ACK tích lũy <code>ACK 0</code>!',
          winStart: 1,
          senderStates: isSR ? ['acked', 'sent', 'acked', 'acked', 'sent', 'wait'] : ['acked', 'sent', 'sent', 'sent', 'sent', 'wait'],
          recvStates: isSR ? ['deliv', 'empty', 'buf', 'buf', 'empty', 'empty'] : ['deliv', 'empty', 'drop', 'drop', 'empty', 'empty'],
          flying: isSR
            ? [{ id: 2, status: 'ack', y: 138 }, { id: 3, status: 'ack', y: 168 }]
            : [{ id: 0, status: 'ack-dup', y: 138 }, { id: 0, status: 'ack-dup', y: 168 }],
          inspector: isSR
            ? { 'Bộ đệm nhận': 'Lưu [Pkt 2, Pkt 3] chờ Pkt 1', 'ACK trả về': 'ACK riêng lẻ (ACK 2, ACK 3)', 'Bộ định giờ': 'Mỗi gói có timer riêng' }
            : { 'Bộ đệm nhận': 'KHÔNG lưu — Vứt bỏ Pkt 2, 3!', 'ACK trả về': 'ACK tích lũy (lặp ACK 0)', 'Bộ định giờ': 'Chỉ 1 timer cho gói cũ nhất (Pkt 1)' }
        },
        {
          title: isSR
            ? 'Bước 4 (SR): Timeout Pkt 1 → CHỈ gửi lại duy nhất Pkt 1!'
            : 'Bước 4 (GBN): Timeout Pkt 1 → Gửi lại TOÀN BỘ cửa sổ (Pkt 1, 2, 3, 4)!',
          desc: isSR
            ? 'Khi timer riêng của Pkt 1 hết hạn, bên gửi <strong>chỉ phát lại đúng Pkt 1</strong>. Khi Pkt 1 tới đích, bên nhận ghép ngay với <code>Pkt 2, 3</code> trong bộ đệm và giao đồng loạt <code>1, 2, 3</code> lên tầng trên!'
            : 'Khi timer của Pkt 1 hết hạn, GBN phải "quay lui N bước" (Go-Back-N), <strong>phát lại toàn bộ các gói chưa ACK: Pkt 1, 2, 3, 4</strong> dù Pkt 2 và 3 trước đó đã đến nơi nguyên vẹn!',
          winStart: 4,
          senderStates: ['acked', 'acked', 'acked', 'acked', 'sent', 'wait'],
          recvStates: ['deliv', 'deliv', 'deliv', 'deliv', 'empty', 'empty'],
          flying: isSR
            ? [{ id: 1, status: 'resend', y: 108 }]
            : [{ id: 1, status: 'resend', y: 92 }, { id: 2, status: 'resend', y: 122 }, { id: 3, status: 'resend', y: 152 }, { id: 4, status: 'resend', y: 182 }],
          inspector: isSR
            ? { 'Số gói phải gửi lại': 'CHỈ 1 gói (Pkt 1)', 'Hiệu quả băng thông': 'Cao hơn nhiều', 'Điều kiện Seq (SR)': 'Không gian Seq ≥ 2N' }
            : { 'Số gói phải gửi lại': 'CẢ 4 gói (1, 2, 3, 4)', 'Ưu điểm': 'Bên nhận cực đơn giản', 'Bẫy đề CK05 C14': 'Phân biệt rõ GBN vs SR!' }
        }
      ];
    },
    renderControls(st) {
      return `
        <div class="sim-mode-pills">
          <button type="button" class="chip ${st.proto === 'gbn' ? 'active' : ''}" data-sim-set="proto:gbn">⏪ Go-Back-N (GBN — ACK tích lũy, vứt gói lệch)</button>
          <button type="button" class="chip ${st.proto === 'sr' ? 'active' : ''}" data-sim-set="proto:sr">🎯 Selective Repeat (SR — Lưu đệm, gửi lại đúng 1 gói)</button>
        </div>
      `;
    },
    renderSVG(step, st) {
      const sCol = { acked: '#10b981', sent: '#2563eb', wait: 'var(--surface-alt)' };
      const rCol = { deliv: '#10b981', buf: '#0ea5e9', drop: '#ef4444', empty: 'var(--surface-alt)' };
      const sSlots = step.senderStates.map((c, i) => {
        const y = 48 + i * 32;
        return `
          <rect x="34" y="${y}" width="84" height="26" rx="6" fill="${sCol[c]}" stroke="var(--border-strong)" />
          <text x="76" y="${y + 17}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${c === 'wait' ? 'var(--text)' : '#fff'}">Pkt ${i}</text>
        `;
      }).join('');
      const rSlots = step.recvStates.map((c, i) => {
        const y = 48 + i * 32;
        const lbl = c === 'deliv' ? `✓ Giao #${i}` : c === 'buf' ? `📥 Đệm #${i}` : c === 'drop' ? `✕ Vứt #${i}` : `Chờ #${i}`;
        return `
          <rect x="630" y="${y}" width="96" height="26" rx="6" fill="${rCol[c]}" stroke="var(--border-strong)" />
          <text x="678" y="${y + 17}" text-anchor="middle" font-size="11" font-weight="700" fill="${c === 'empty' ? 'var(--text-muted)' : '#fff'}">${lbl}</text>
        `;
      }).join('');
      const winY = 44 + step.winStart * 32;
      const flyHtml = step.flying.map((f) => {
        if (f.status === 'lost') {
          return `
            <line x1="130" y1="${f.y}" x2="380" y2="${f.y}" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6 4" />
            <circle cx="380" cy="${f.y}" r="13" fill="#ef4444" />
            <text x="380" y="${f.y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">✕</text>
            <text x="455" y="${f.y + 4}" font-size="11.5" font-weight="800" fill="#ef4444">Pkt ${f.id} MẤT!</text>
          `;
        }
        const isAck = f.status === 'ack' || f.status === 'ack-dup';
        const col = f.status === 'resend' ? '#f59e0b' : f.status === 'ack-dup' ? '#ef4444' : isAck ? '#10b981' : '#2563eb';
        const x1 = isAck ? 618 : 130;
        const x2 = isAck ? 135 : 612;
        const lbl = f.status === 'resend' ? `↻ Gửi lại Pkt ${f.id}` : f.status === 'ack-dup' ? `ACK ${f.id} (lặp)` : isAck ? `ACK ${f.id}` : `Pkt ${f.id}`;
        return `
          <line x1="${x1}" y1="${f.y}" x2="${x2}" y2="${f.y}" stroke="${col}" stroke-width="2.8" />
          <rect x="305" y="${f.y - 11}" width="142" height="20" rx="10" fill="${col}" />
          <text x="376" y="${f.y + 3}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">${lbl}</text>
        `;
      }).join('');
      return `
        <svg viewBox="0 0 760 258" class="sim-svg" role="img" aria-label="Mô phỏng GBN và SR">
          <text x="76" y="24" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">Bên gửi (N=4)</text>
          <text x="376" y="24" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--primary)">Kênh truyền (${st.proto.toUpperCase()})</text>
          <text x="678" y="24" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">Bên nhận</text>
          <rect x="24" y="${Math.min(winY, 110)}" width="104" height="132" rx="10" fill="none" stroke="var(--warning)" stroke-width="2.4" stroke-dasharray="6 3" />
          ${sSlots}
          ${rSlots}
          ${flyHtml}
        </svg>
      `;
    }
  };

  /* ------------------------------------------------------------------------
     4. CH3 — TCP HANDSHAKE / SEQ-ACK & TCP RENO CONGESTION LAB
     ------------------------------------------------------------------------ */
  SIMS['ch3-tcp-reno'] = {
    id: 'ch3-tcp-reno',
    chapterId: 'ch3',
    short: 'Ch3',
    title: 'TCP Handshake / Seq–ACK & Đồ thị tắc nghẽn TCP Reno',
    subtitle: 'Xem sống động quy tắc cộng byte ACK = Seq + Len và tự tay gây 3 Dup ACKs / Timeout trên đồ thị TCP Reno.',
    lessonIds: ['L06'],
    slideRef: { deckId: 'T3', page: 96 },
    defaultState: {
      mode: 'reno',
      // Interactive Reno state
      points: [{ t: 1, cwnd: 1, sst: 8, phase: 'Slow Start', ev: 'Bắt đầu' }],
      totalSegs: 1
    },
    getSteps(st) {
      if (st.mode === 'handshake') {
        return [
          { title: '1. Bắt tay 3 bước — SYN (Client → Server)', desc: 'Client chọn số thứ tự khởi tạo <code>Seq = 100</code>, bật cờ <code>SYN = 1</code>, không mang dữ liệu.', arrows: [{ dir: 'r', y: 66, lbl: 'SYN=1, Seq=100', col: '#f59e0b' }], inspector: { 'Giai đoạn': '3-Way Handshake (1/3)', 'Cờ': 'SYN = 1', 'Seq': '100', 'Ghi chú': 'SYN tiêu tốn 1 số thứ tự ảo' } },
          { title: '2. Bắt tay 3 bước — SYN-ACK (Server → Client)', desc: 'Server cấp bộ đệm, chọn <code>Seq = 300</code>, bật <code>SYN=1, ACK=1</code> và xác nhận <code>ACKnum = 100 + 1 = 101</code>.', arrows: [{ dir: 'r', y: 66, lbl: 'SYN=1, Seq=100', col: '#94a3b8' }, { dir: 'l', y: 98, lbl: 'SYN=1, ACK=1, Seq=300, ACK=101', col: '#f59e0b' }], inspector: { 'Giai đoạn': '3-Way Handshake (2/3)', 'Server Seq': '300', 'ACKnum': '101 (= 100 + 1)', 'Trạng thái': 'SYN_RCVD' } },
          { title: '3. Bắt tay 3 bước — ACK (Client → Server) → ESTABLISHED', desc: 'Client xác nhận <code>ACKnum = 301</code> (bước này có thể mang sẵn dữ liệu HTTP GET). Kết nối chính thức thiết lập!', arrows: [{ dir: 'l', y: 98, lbl: 'SYN-ACK (Seq=300, ACK=101)', col: '#94a3b8' }, { dir: 'r', y: 130, lbl: 'ACK=1, Seq=101, ACK=301 (ESTABLISHED)', col: '#10b981' }], inspector: { 'Giai đoạn': '3-Way Handshake (3/3)', 'ACKnum': '301 (= 300 + 1)', 'Trạng thái': '✅ ESTABLISHED' } },
          { title: '4. Truyền dữ liệu — Quy tắc vàng ACK = Seq + Len', desc: 'Client gửi đoạn dài <strong>40 byte</strong> (<code>Seq=101, Len=40</code> → chứa byte 101..140). Server nhận xong sẽ trả <strong><code>ACK = 101 + 40 = 141</code></strong> (byte tiếp theo mong đợi)!', arrows: [{ dir: 'r', y: 158, lbl: 'DATA: Seq=101, Len=40 bytes', col: '#2563eb' }, { dir: 'l', y: 186, lbl: 'ACK=141 (101 + 40), rwnd=4000', col: '#10b981' }], inspector: { 'Công thức vàng': 'ACK = Seq + Len', 'Byte đã nhận': '101 → 140', 'Byte kế tiếp cần': '141', 'Flow control': 'Server báo rwnd' } },
          { title: '5. Đóng kết nối 4 bước (FIN / ACK hai chiều)', desc: 'Client gửi <code>FIN</code> → Server trả <code>ACK</code> → Server gửi <code>FIN</code> → Client trả <code>ACK</code> và chờ <code>TIME_WAIT</code> trước khi đóng hẳn.', arrows: [{ dir: 'r', y: 162, lbl: 'FIN (đóng chiều đi) → ACK', col: '#8b5cf6' }, { dir: 'l', y: 192, lbl: 'FIN (đóng chiều về) → ACK + TIME_WAIT', col: '#8b5cf6' }], inspector: { 'Giai đoạn': '4-Way Teardown', 'Cờ đóng': 'FIN = 1', 'Trạng thái cuối': 'TIME_WAIT → CLOSED' } }
        ];
      }
      // Reno interactive mode uses a single reactive canvas controlled by custom action buttons
      const last = st.points[st.points.length - 1];
      return [
        {
          title: `RTT t = ${last.t}: cwnd = ${last.cwnd} MSS | ssthresh = ${last.sst} | Pha: ${last.phase}`,
          desc: `Sự kiện gần nhất: <strong>${last.ev}</strong>. Bấm các nút bên dưới để chạy thêm <code>+1 RTT</code>, chủ động gây <code>⚡ 3 Dup ACKs</code> (<code>ssthresh = ⌊cwnd/2⌋, cwnd = ssthresh + 3</code>) hoặc <code>💥 Timeout</code> (<code>cwnd = 1</code>)!`,
          inspector: { 'Round hiện tại': `t = ${last.t}`, 'cwnd': `${last.cwnd} MSS`, 'ssthresh': `${last.sst} MSS`, 'Pha hiện tại': last.phase, 'Tổng segment đã gửi': `${st.totalSegs} MSS` }
        }
      ];
    },
    onAction(st, action) {
      if (action === 'reno-step') {
        const last = st.points[st.points.length - 1];
        if (st.points.length >= 26) return;
        const nextT = last.t + 1;
        let nextC, nextPhase, ev;
        if (last.cwnd < last.sst) {
          nextC = Math.min(last.sst, last.cwnd * 2);
          nextPhase = nextC >= last.sst ? 'Congestion Avoidance' : 'Slow Start';
          ev = `Slow Start: tăng gấp đôi (${last.cwnd} → ${nextC})`;
        } else {
          nextC = last.cwnd + 1;
          nextPhase = 'Congestion Avoidance';
          ev = `Congestion Avoidance (AIMD): +1 MSS (${last.cwnd} → ${nextC})`;
        }
        st.points.push({ t: nextT, cwnd: nextC, sst: last.sst, phase: nextPhase, ev });
        st.totalSegs += nextC;
      } else if (action === 'reno-3dup') {
        const last = st.points[st.points.length - 1];
        if (st.points.length >= 26) return;
        const nextSst = Math.max(2, Math.floor(last.cwnd / 2));
        const nextC = nextSst + 3;
        st.points.push({ t: last.t + 1, cwnd: nextC, sst: nextSst, phase: 'Fast Recovery → CA', ev: `⚡ 3 Dup ACKs! ssthresh=${nextSst}, cwnd=${nextSst}+3=${nextC}` });
        st.totalSegs += nextC;
      } else if (action === 'reno-timeout') {
        const last = st.points[st.points.length - 1];
        if (st.points.length >= 26) return;
        const nextSst = Math.max(2, Math.floor(last.cwnd / 2));
        st.points.push({ t: last.t + 1, cwnd: 1, sst: nextSst, phase: 'Slow Start', ev: `💥 Timeout! ssthresh=${nextSst}, cwnd rơi về 1` });
        st.totalSegs += 1;
      } else if (action === 'reno-demo') {
        const seq = [
          [1, 8, 'Slow Start', 'Bắt đầu'], [2, 8, 'Slow Start', '×2'], [4, 8, 'Slow Start', '×2'], [8, 8, 'Congestion Avoidance', 'Chạm ssthresh=8'],
          [9, 8, 'Congestion Avoidance', '+1'], [10, 8, 'Congestion Avoidance', '+1'], [11, 8, 'Congestion Avoidance', '+1'], [12, 8, 'Congestion Avoidance', '+1'],
          [9, 6, 'Fast Recovery → CA', '⚡ 3 Dup ACKs tại đỉnh 12 → 6+3=9'], [10, 6, 'Congestion Avoidance', '+1'], [11, 6, 'Congestion Avoidance', '+1'],
          [1, 5, 'Slow Start', '💥 Timeout tại 11 → ssthresh=5, cwnd=1'], [2, 5, 'Slow Start', '×2'], [4, 5, 'Slow Start', '×2'], [5, 5, 'Congestion Avoidance', 'Chạm ssthresh=5'], [6, 5, 'Congestion Avoidance', '+1']
        ];
        st.points = seq.map((row, idx) => ({ t: idx + 1, cwnd: row[0], sst: row[1], phase: row[2], ev: row[3] }));
        st.totalSegs = seq.reduce((a, r) => a + r[0], 0);
      } else if (action === 'reno-reset') {
        st.points = [{ t: 1, cwnd: 1, sst: 8, phase: 'Slow Start', ev: 'Đặt lại ban đầu' }];
        st.totalSegs = 1;
      }
    },
    renderControls(st) {
      const renoBtns = st.mode === 'reno' ? `
        <div class="sim-action-bar">
          <button type="button" class="btn btn-sm btn-primary" data-sim-action="reno-step">➕ +1 RTT (New ACK)</button>
          <button type="button" class="btn btn-sm btn-soft" data-sim-action="reno-3dup">⚡ Gây 3 Dup ACKs</button>
          <button type="button" class="btn btn-sm btn-danger" data-sim-action="reno-timeout">💥 Gây Timeout</button>
          <button type="button" class="btn btn-sm" data-sim-action="reno-demo">📈 Chạy kịch bản mẫu</button>
          <button type="button" class="btn btn-sm" data-sim-action="reno-reset">↺ Reset</button>
        </div>
      ` : '';
      return `
        <div class="sim-mode-pills">
          <button type="button" class="chip ${st.mode === 'reno' ? 'active' : ''}" data-sim-set="mode:reno">📈 TCP Reno Interactive Lab (cwnd / ssthresh)</button>
          <button type="button" class="chip ${st.mode === 'handshake' ? 'active' : ''}" data-sim-set="mode:handshake">🤝 Bắt tay 3 bước, Seq/ACK &amp; Đóng FIN</button>
        </div>
        ${renoBtns}
      `;
    },
    renderSVG(step, st) {
      if (st.mode === 'handshake') {
        const arrows = (step.arrows || []).map((a) => {
          const x1 = a.dir === 'r' ? 165 : 595;
          const x2 = a.dir === 'r' ? 595 : 165;
          const tip = a.dir === 'r' ? `${x2 - 10},${a.y - 6} ${x2},${a.y} ${x2 - 10},${a.y + 6}` : `${x2 + 10},${a.y - 6} ${x2},${a.y} ${x2 + 10},${a.y + 6}`;
          return `
            <line x1="${x1}" y1="${a.y}" x2="${x2}" y2="${a.y}" stroke="${a.col}" stroke-width="3" />
            <polygon points="${tip}" fill="${a.col}" />
            <rect x="235" y="${a.y - 16}" width="290" height="20" rx="5" fill="var(--surface)" stroke="${a.col}" />
            <text x="380" y="${a.y - 2}" text-anchor="middle" font-size="11" font-weight="700" fill="${a.col}">${a.lbl}</text>
          `;
        }).join('');
        return `
          <svg viewBox="0 0 760 230" class="sim-svg" role="img" aria-label="Sơ đồ bắt tay TCP và Seq ACK">
            <rect x="95" y="14" width="140" height="32" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" />
            <text x="165" y="34" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--primary)">Client (TCP)</text>
            <rect x="525" y="14" width="140" height="32" rx="8" fill="var(--success-soft)" stroke="var(--success)" />
            <text x="595" y="34" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--success)">Server (TCP)</text>
            <line x1="165" y1="46" x2="165" y2="215" stroke="var(--border-strong)" stroke-width="3" stroke-dasharray="5 5" />
            <line x1="595" y1="46" x2="595" y2="215" stroke="var(--border-strong)" stroke-width="3" stroke-dasharray="5 5" />
            ${arrows}
          </svg>
        `;
      }

      // Live TCP Reno SVG chart
      const pts = st.points;
      const maxT = Math.max(16, pts.length + 1);
      const maxY = Math.max(16, ...pts.map((p) => Math.max(p.cwnd, p.sst)));
      const ox = 56, oy = 210, gw = 668, gh = 175;
      const mapX = (t) => ox + ((t - 1) / (maxT - 1)) * gw;
      const mapY = (v) => oy - (v / maxY) * gh;

      const poly = pts.map((p) => `${mapX(p.t).toFixed(1)},${mapY(p.cwnd).toFixed(1)}`).join(' ');
      const sstPoly = pts.map((p) => `${mapX(p.t).toFixed(1)},${mapY(p.sst).toFixed(1)}`).join(' ');
      const dots = pts.map((p, i) => {
        const cx = mapX(p.t), cy = mapY(p.cwnd);
        const col = p.ev.includes('Timeout') ? '#ef4444' : p.ev.includes('3 Dup') ? '#f59e0b' : '#2563eb';
        return `
          <circle cx="${cx}" cy="${cy}" r="${i === pts.length - 1 ? 6 : 4.2}" fill="${col}" stroke="#fff" stroke-width="1.6" />
          <text x="${cx}" y="${cy - 9}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${col}">${p.cwnd}</text>
        `;
      }).join('');
      const yTicks = [0, Math.round(maxY / 4), Math.round(maxY / 2), Math.round((3 * maxY) / 4), maxY].map((v) => {
        const y = mapY(v);
        return `<line x1="${ox}" y1="${y}" x2="${ox + gw}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3" /><text x="${ox - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--text-subtle)">${v}</text>`;
      }).join('');

      return `
        <svg viewBox="0 0 760 245" class="sim-svg" role="img" aria-label="Đồ thị TCP Reno tương tác">
          ${yTicks}
          <line x1="${ox}" y1="${oy}" x2="${ox + gw}" y2="${oy}" stroke="var(--text-muted)" stroke-width="1.8" />
          <line x1="${ox}" y1="25" x2="${ox}" y2="${oy}" stroke="var(--text-muted)" stroke-width="1.8" />
          <text x="16" y="120" transform="rotate(-90 16 120)" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">cwnd (MSS)</text>
          <text x="${ox + gw / 2}" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">Thời gian (RTT thứ t)</text>
          <polyline points="${sstPoly}" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4" />
          <polyline points="${poly}" fill="none" stroke="#2563eb" stroke-width="3" />
          ${dots}
          <rect x="520" y="10" width="218" height="24" rx="6" fill="var(--surface-alt)" stroke="var(--border)" />
          <text x="629" y="26" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">🔵 cwnd   🟠 ssthresh (nét đứt)</text>
        </svg>
      `;
    }
  };
})(window);

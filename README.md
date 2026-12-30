# Nhập môn Mạng máy tính — UIT (IT005)

Tổng hợp tài liệu lý thuyết, đề thi Giữa kỳ & Cuối kỳ, bộ lộ trình ôn tập và **Web App PWA ôn thi cuối kỳ** trong thư mục `docs/` (deploy miễn phí trên GitHub Pages).

## Web App Ôn thi Cuối kỳ (PWA — `docs/`)

- **Link GitHub Pages (sau khi bật Pages):** `https://onedev3112.github.io/UIT-IT005/`
- **Chạy thuần tĩnh:** HTML/CSS/JS + JSON + KaTeX + `manifest.json` + `sw.js` (không cần bước build, hỗ trợ cài **Add to Home Screen** trên điện thoại & giao diện Sáng / Tối).
- **Nội dung bám chuẩn giới hạn cuối kỳ UIT (`Ch1–Ch5`):**
  - **13 bài giảng video YouTube** (`youtube-nocookie.com/embed/...`) khớp 1-đối-1 với playlist bài giảng IT005, kèm *Bức tranh lớn*, kiến thức cốt lõi, công thức KaTeX, trích dẫn đúng mã nguồn & trang PDF (tính từ 1), khung *Bẫy đề thi & lỗi slide gốc*, tìm kiếm tiếng Việt không mất focus, đánh dấu đã xem và nút nhảy thẳng sang **Slide gốc** & **Mô phỏng quy trình** của từng bài.
  - **Trình xem Slide PDF trực tiếp (PDF.js — 12 bộ slide chuẩn Ch1–Ch5):** xem mượt ngay trong app trên cả Laptop và iOS/Android, có lọc theo chương, bookmark nhảy nhanh tới đúng mục trọng tâm, phóng to/thu nhỏ, toàn màn hình, phím mũi tên và vuốt trang trên điện thoại.
  - **Phòng thí nghiệm Mô phỏng Trực quan (8 quy trình động):** hoạt họa từng bước + chạy tự động + soi Header gói tin theo thời gian thực cho: *(1)* Đóng gói 5 tầng & Store-and-Forward (`d_trans` vs `d_prop`), *(2)* HTTP Non-Persistent vs Persistent & DNS Iterative/Recursive, *(3)* Go-Back-N vs Selective Repeat khi mất gói, *(4)* TCP 3-Way Handshake/Seq–ACK/FIN & đồ thị tương tác TCP Reno (`+1 RTT`, `3 Dup ACKs`, `Timeout`), *(5)* Phân mảnh IPv4 (bẫy chia hết cho 8) & NAT LAN↔WAN, *(6)* Thuật toán định tuyến Dijkstra từng bước, *(7)* Truy vết MAC/IP qua Switch & Router + Switch tự học + ARP, *(8)* CSMA/CD (đụng độ & Backoff) vs CSMA/CA (Wi-Fi RTS/CTS/NAV/ACK).
  - **Ngân hàng 154 câu hỏi (4 dạng):** `108` trắc nghiệm A–D, `16` Đúng/Sai, `16` điền từ/số ngắn (chấm thông minh không phân biệt hoa/thường/dấu) và `14` tự luận/tính toán (nháp tự do + chấm tự động kết quả chốt + lời giải từng bước + tự chấm Đúng/Sai), gồm 94 câu trích từ đề thi cuối kỳ UIT (đã lọc chương không thi, bỏ nét bút viết tay & loại câu đề lỗi in) + 60 câu bổ trợ.
  - **2 chế độ luyện tập & thi thử:** Lọc theo chương/dạng/nguồn/chỉ câu từng sai và **Thi thử chuẩn UIT 40 câu / 75 phút** (Ch1: 2, Ch2: 4, Ch3: 6, Ch4: 17, Ch5: 11), tự gom câu sai và thống kê theo chương.
  - **Đồng bộ Laptop ↔ Điện thoại:** Lưu `localStorage`, hỗ trợ **Xuất / Nhập file JSON** và **GitHub Gist Auto-Sync** (token chỉ lưu cục bộ trong trình duyệt máy bạn, không commit vào repo; gộp tiến độ thông minh không ghi đè mất bài).

### Cách bật GitHub Pages (Deploy miễn phí)

1. Mở repository trên GitHub → chọn tab **Settings** → mục **Pages** (cột trái).
2. Tại **Build and deployment → Source**, chọn **Deploy from a branch**.
3. Chọn Branch **`main`**, thư mục **`/docs`**, rồi bấm **Save**.
4. Chờ 1–2 phút, truy cập `https://onedev3112.github.io/UIT-IT005/` (trên điện thoại chọn *Thêm vào màn hình chính / Add to Home Screen* để dùng như app).

### Chạy thử cục bộ (Local Preview)

```bash
python -m http.server 8080 --directory docs
```

Sau đó mở `http://localhost:8080` trên trình duyệt. Kiểm tra lại dữ liệu JSON & tính toán bằng `python tmp/study_audit/verify_pwa.py`.

---

## Cấu trúc thư mục

- **docs/**: Web App PWA ôn thi cuối kỳ (HTML/CSS/JS/JSON/ảnh sơ đồ).
- **Lý thuyết/**: Slide PDF Chương 1–5 và tài liệu LMS (`Lý thuyết/LMS/`).
- **Giữa Kỳ/** & **Cuối kỳ/**: Đề thi các năm và thông báo giới hạn ôn tập.
- **output/**: Kế hoạch, tổng hợp lý thuyết, công thức và ngân hàng bài tập Markdown.

Tiếp tục ôn từ [memory.md](memory.md). Quy tắc làm việc ở [AGENTS.md](AGENTS.md).
Chi tiết câu trả lời và lịch sử học đã tách theo chương trong `memory/`; chỉ đọc phần cần dùng.

## Đánh giá sau kỳ thi giữa kỳ — 06/11/2026

Người học đánh giá **cấu trúc học hiện tại rất tốt** và xác nhận đã thi xong giữa kỳ với **kết quả tốt**. Giữ cách tổ chức hiện tại: học bám nguồn lý thuyết, ôn theo chặng, tự kiểm và chữa bài, lưu điểm dừng cùng những chỗ cần củng cố.

Theo thông tin người học bổ sung, **khả năng cao cuối kỳ cũng có kiến thức giữa kỳ**. Giữ nguyên toàn bộ tài liệu và các output kiến thức trong `output/` để dùng lại khi ôn cuối kỳ.

Xem [đánh giá và ghi nhận sau giữa kỳ](DANH_GIA_SAU_GIUA_KY.md). Mốc học và các câu chưa trả lời vẫn được lưu trong [memory.md](memory.md).

## Lịch sử cập nhật

### 27/10/2026 — Xử lý phình context

Đã xử lý việc dồn quá nhiều ghi chép vào `memory.md`, khiến mỗi lượt ôn phải nạp nhiều context, sử dụng token chưa hiệu quả và làm chậm phản hồi. File này giảm từ khoảng 74,1 KB xuống 2,2 KB, chỉ giữ mốc học hiện tại và liên kết; lịch sử, kết quả tự kiểm và ghi chú chi tiết được giữ đầy đủ trong `memory/` theo từng chương.

Quy tắc trong `AGENTS.md` chuyển sang đọc phần liên quan khi cần, dùng lại bản trích xuất đã đối chiếu và bỏ cập nhật tiến độ trùng ở nhiều tệp. Kiến thức lấy chính từ ba PDF lý thuyết đã gửi; đề thi lấy đúng năm PDF đã chọn. Nội dung, phạm vi và tiến trình học được giữ nguyên.

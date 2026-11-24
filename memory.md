# Mốc học — 24/11/2026 (Khởi tạo giai đoạn Cuối kỳ)

**Trạng thái hiện tại:** Đã hoàn tất xây dựng và kiểm chứng bộ tài liệu ôn tập **Cuối kỳ** (giữ nguyên 100% tài liệu & output Giữa kỳ). Đợt học tương tác Cuối kỳ **chưa bắt đầu** (`0/18 chặng = 0%`). Giảng viên chưa giới hạn bỏ phần nào; người học còn **hơn 1 tháng** mới thi (quỹ học 2–3 giờ/ngày).

- **Bài tiếp theo khi bắt đầu học:** **Chặng 1 — Ch3 mở rộng: TCP Điều khiển tắc nghẽn** (`AIMD`, `cwnd`, `ssthresh`, `min(rwnd, cwnd)`, Slow Start / Congestion Avoidance / Fast Recovery & FSM, T3 tr.96–102) — **CHƯA GIẢNG**.
- **Câu đang chờ trả lời (Cuối kỳ):** Không có.
- **Tiến độ Cuối kỳ theo chặng (chưa phải mức thành thạo):**
  - **Ch3 mở rộng (Chặng 1–2):** `0/2 = 0%` (T3 tr.95–109; TCP điều khiển tắc nghẽn là `[TRỌNG TÂM CK]`).
  - **Chương 4 — Tầng mạng (Chặng 3–10):** `0/8 = 0%` (T4 172 trang; trọng tâm Subnet/CIDR, Phân mảnh IP, LPM, DHCP, NAT, Dijkstra, RIP vs OSPF).
  - **Chương 5 — Tầng liên kết & LAN (Chặng 11–16):** `0/6 = 0%` (T5 90 trang; trọng tâm Parity 2D/CRC, CSMA/CD & ALOHA, ARP/MAC, MAC/IP qua Router vs Switch, Switch tự học, Collision/Broadcast Domain, lệnh mạng).
  - **Luyện đề & phần mở rộng (Chặng 17–18):** `0/2 = 0%` (4 đề CK 161 lượt câu + ôn truy hồi Ch1–Ch3 giao thoa + phần B/C: QUIC, VC, BGP, SDN, SNMP, VLAN).

## Bộ tài liệu Cuối kỳ mới (đã rà soát độc lập bằng subagent)

- [Lộ trình & thứ tự ôn Cuối kỳ](output/LO_TRINH_ON_NMMMT_CUOI_KY.md): ma trận đủ 161 lượt câu (4 đề `CK22`, `CK-DE1`, `CK-DE2`, `CK-C1` kèm tách chú thích phần cũ `CK-C1`), 18 chặng bám trang PDF, nhịp 12 ngày lõi + 6 ngày luyện đề và danh sách lỗi nguồn.
- [Tổng hợp lý thuyết & bẫy đề Cuối kỳ](output/TONG_HOP_KIEN_THUC_VA_BAY_DE_CUOI_KY.md): tóm tắt trực diện Ch3 mở rộng, Ch4, Ch5, lệnh mạng thực hành và 21 bẫy đề thi.
- [Công thức & quy trình giải Cuối kỳ](output/CONG_THUC_VA_QUY_TRINH_GIAI_CUOI_KY.md): 15 công thức có điều kiện + 11 quy trình giải từng bước có ví dụ tự soạn đã kiểm chứng.
- [Ngân hàng 40 bài tập luyện phản xạ Cuối kỳ](output/NGAN_HANG_BAI_TAP_CUOI_KY.md): 40 câu tự soạn theo 10 dạng đề CK, tách riêng đề tự luyện và lời giải chi tiết từng bước.

## Mốc Giữa kỳ giữ lại để ôn truy hồi phần giao thoa (~15% đề CK)

Đã thi xong giữa kỳ ngày 03/11/2026 với kết quả tốt theo người học ([đánh giá sau giữa kỳ](DANH_GIA_SAU_GIUA_KY.md)). Giữ nguyên trạng thái chưa suy thành thạo và các câu chưa trả lời cũ từ mốc 06/11/2026:
- **Ch1:** đã tổng ôn; bộ 20 câu 01/11 đúng 19/19 câu đã chọn (C13 chưa chọn/đã giải thích); giữ điểm yếu gỡ/đóng gói ở router & tự trình bày phép tính.
- **Ch2:** 8/8 chặng cơ sở = 100% (không phải thành thạo); bộ 80 câu đã chữa C1–20 (C17 đánh dấu ôn lại), C21–30 chưa đưa.
- **Ch3 cơ sở (đến T3 tr.94):** 9/9 chặng = 100% (không phải thành thạo); EstimatedRTT C1–3 đúng 2/3, DevRTT/TimeoutInterval C4–5 chưa làm; D19/E01 và E02/D20 đã có key tự giải nhưng chưa có bài làm của người học; đề mẫu cô 15 câu đúng 10/14 câu đã làm.
- **Điểm yếu GK cần truy hồi khi ôn CK:** HTTP nhiều object/304/ghép URL, UDP Length, MSS/header, ACK với app đọc, `rwnd` và hai chiều Seq/ACK.

## Liên kết mở theo nhu cầu

- Nhật ký chương: [Ch1](memory/chuong-1.md) · [Ch2](memory/chuong-2.md) · [Ch3](memory/chuong-3.md) · [Ch4](memory/chuong-4.md) · [Ch5](memory/chuong-5.md)
- Tra nhanh Giữa kỳ: [Tổng hợp 3 chương đầu](output/TONG_HOP_KIEN_THUC_NMMMT_3_CHUONG.md) · [Bảng giao thức](output/TINH_NANG_CAC_GIAO_THUC_NMMMT.md) · [EstimatedRTT/DevRTT](output/ESTIMATED_RTT.md) · [Thứ tự học GK](output/THU_TU_HOC_NMMMT.md)
- [Nguồn và lịch sử](memory/nguon-va-lich-su.md): danh sách nguồn GK & CK, SHA256, quyết định phạm vi và lịch sử kiểm kê.

Quy tắc đọc và cập nhật: [AGENTS.md](AGENTS.md). Đây là nơi duy nhất ghi mốc hiện tại; các mốc trong nhật ký chương là lịch sử tại thời điểm ghi.

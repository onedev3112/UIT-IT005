# Lộ trình và thứ tự ôn tập Cuối kỳ — Nhập môn Mạng máy tính (IT005)

Lộ trình dành cho giai đoạn ôn **Cuối kỳ** với quỹ học **2–3 giờ/ngày** và thời gian chuẩn bị **hơn 1 tháng** (cập nhật ngày 24/11/2026). Tài liệu giữ nguyên toàn bộ hệ thống kiến thức Giữa kỳ trong `output/` để tra cứu lại phần giao thoa, đồng thời tập trung vào các nội dung **chưa thi Giữa kỳ**: phần mở rộng Chương 3 (TCP điều khiển tắc nghẽn & QUIC), Chương 4 (Tầng mạng), Chương 5 (Tầng liên kết và LAN) và nhóm lệnh mạng thực hành.

Trong tài liệu này, mọi số trang là **trang PDF tính từ 1** (có thể khác số in ở góc slide). Ký hiệu `CK22 C29` nghĩa là Câu 29 của đề `CK22`.

---

## 1. Phạm vi nguồn và ma trận 4 đề Cuối kỳ (161 lượt câu)

Giảng viên chưa giới hạn bỏ phần nào ở nửa sau học phần, nên toàn bộ nội dung T3 (phần còn lại), T4 và T5 đều được bao phủ và phân mức ưu tiên `A / B / C` dựa trên bằng chứng từ 4 bộ đề trong thư mục `Cuối kỳ/`. Tất cả 4 đề đều chỉ lấy phần câu hỏi (không dùng file đáp án hay nét tô màu tham khảo làm căn cứ).

### Danh sách nguồn Cuối kỳ

| Mã | Tài liệu gốc | Phạm vi & đặc điểm |
|---|---|---|
| **T3-CK** | [[BHT CNPM] NMMMT_Chương 3_Tầng vận chuyển.pdf](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%203_Tầng%20vận%20chuyển.pdf) | Phần chưa thi GK: **trang PDF 95–109** (TCP điều khiển tắc nghẽn, QUIC/HTTP3, tổng kết). |
| **T4 / LT4** | [[BHT CNPM] NMMMT_Chương 4_Tầng mạng.pdf](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%204_Tầng%20mạng.pdf) | Đọc đủ **172 trang** (4.1–4.7: Router, IPv4, Phân mảnh, Subnet/CIDR, DHCP, NAT, ICMP, IPv6, Dijkstra, DV, RIP/OSPF/BGP, SDN, SNMP, Multicast). |
| **T5 / LT5** | [[BHT CNPM] NMMMT_Chương 5_Tầng liên kết.pdf](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%205_Tầng%20liên%20kết.pdf) | Đọc đủ **90 trang** (Lỗi Parity/CRC, Đa truy cập ALOHA/CSMA/CD, MAC/ARP, Ethernet, Switch, VLAN, Kịch bản web). |
| **CK22** | [[BHTCNPM] NMMMT 2022-2023 CK1.pdf](../Cuối%20kỳ/%5BBHTCNPM%5D%20NMMMT%202022-2023%20CK1.pdf) | **40 câu** trắc nghiệm, 6 trang ảnh scan (Mã đề 111, 75 phút). |
| **CK-DE1** | [[BHTCNPM] NMMMT LostTime CK1 DE1.pdf](../Cuối%20kỳ/%5BBHTCNPM%5D%20NMMMT%20LostTime%20CK1%20DE1.pdf) | **40 câu** trắc nghiệm, 8 trang văn bản + hình (Mã đề 1, 75 phút; câu 20 in nhầm số "Câu 40"). |
| **CK-DE2** | [[BHTCNPM] NMMMT LostTime CK1 DE2.pdf](../Cuối%20kỳ/%5BBHTCNPM%5D%20NMMMT%20LostTime%20CK1%20DE2.pdf) | **40 câu** trắc nghiệm, 8 trang ảnh scan (Mã đề 111, 75 phút). |
| **CK-C1** | [[BHTCNPM] NMMMT LostTime CK DeC1.pdf](../Cuối%20kỳ/%5BBHTCNPM%5D%20NMMMT%20LostTime%20CK%20DeC1.pdf) | **41 câu** (40 trắc nghiệm, có câu chọn 2–3 ý + Câu 41 tự luận điền bảng Dijkstra 11 nút), 6 trang (Đề Khóa 1, 60 phút; có 5 câu vật lý/cáp cũ + 1 câu 7 tầng OSI, được tách chú thích riêng). |

### Phân bố 161 lượt câu theo đề và nhóm kiến thức

Mỗi câu được gán **đúng một nhóm chính** để tránh đếm hai lần. Do có câu trùng/biến thể giữa các đề (như câu chia lớp C `/26`, câu Longest Prefix Matching, câu NAT sửa số liệu, câu `CK-C1` lặp C7=C17 và C15=C33), số liệu bên dưới là **lượt câu**, không coi là 161 quan sát độc lập.

| Bộ đề | Ch3 mở rộng (Tắc nghẽn) | Chương 4 (Tầng mạng) | Chương 5 (Liên kết & LAN) | Lệnh mạng | Giao thoa GK (Ch1) | Giao thoa GK (Ch2) | Giao thoa GK (Ch3 cơ sở) | Giáo trình cũ (`CK-C1`) | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **CK22** | 2 | 19 | 12 | 0 | 1 | 3 | 3 | 0 | **40** |
| **CK-DE1** | 3 | 20 | 11 | 1 | 2 | 1 | 2 | 0 | **40** |
| **CK-DE2** | 4 | 17 | 12 | 1 | 1 | 4 | 1 | 0 | **40** |
| *Tổng 3 đề hiện đại* | *9 (7,5%)* | *56 (46,7%)* | *35 (29,2%)* | *2 (1,7%)* | *4 (3,3%)* | *8 (6,7%)* | *6 (5,0%)* | *0 (0%)* | ***120*** |
| **CK-C1** *(đề cũ)* | 0 | 19 | 11 | 1 | 1* | 2 | 2 | 5 | **41** |
| **Tổng cả 4 đề** | **9 (5,6%)** | **75 (46,6%)** | **46 (28,6%)** | **3 (1,9%)** | **5 (3,1%)** | **10 (6,2%)** | **8 (5,0%)** | **5 (3,1%)** | **161** |

*\*Ghi chú `CK-C1`:* `C36` hỏi thứ tự 7 tầng OSI (xếp tạm vào `Ch1` nhưng gắn cờ giáo trình cũ). 5 câu `Giáo trình cũ` (`C11, C25, C35, C37, C39`) hỏi cáp UTP chéo/thẳng, đầu nối RJ-45/BNC/AUI, `10Base-T`, định nghĩa Wi-Fi — không có trong 3 đề hiện đại và không phải trọng tâm slide hiện hành; chỉ đọc lướt nhận diện, không dành thời gian chính.

### Bảng tần suất các chủ đề `[TRỌNG TÂM CK]`

| Hạng | Chủ đề | Thuộc | Tổng 4 đề | Trong 3 đề hiện đại | Mức ưu tiên |
|---:|---|---|---:|---:|---|
| 1 | **Chia Subnet, CIDR, dải host, Broadcast, thiết kế IP** `[TRỌNG TÂM CK]` | Ch4 | 31 | 24 | **A** |
| 2 | **Định tuyến Dijkstra (Link-State) & so sánh OSPF / RIP (DV)** `[TRỌNG TÂM CK]` | Ch4 | 13 | 11 | **A** |
| 3 | **TCP Điều khiển tắc nghẽn (AIMD, Slow Start/CA/FR, đồ thị Reno)** `[TRỌNG TÂM CK]` | Ch3-CK | 9 | 9 | **A** |
| 4 | **Switch tự học & cập nhật bảng MAC (1 Switch và 2 Switch)** `[TRỌNG TÂM CK]` | Ch5 | 9 | 8 | **A** |
| 5 | **IP tổng quát, Class A/B/C, Private/Public IP, đếm IP topo** | Ch4 | 9 | 4 | **A** |
| 6 | **Truy vết địa chỉ MAC/IP qua Router vs qua Switch** `[TRỌNG TÂM CK]` | Ch5 | 8 | 8 | **A** |
| 7 | **Phân mảnh IPv4 (xuôi & bài toán ngược tìm MTU/payload)** `[TRỌNG TÂM CK]` | Ch4 | 7 | 7 | **A** |
| 8 | **Phát hiện/sửa lỗi: CRC (XOR) & Parity 2 chiều** `[TRỌNG TÂM CK]` | Ch5 | 7 (+1 chung) | 7 (+1 chung) | **A** |
| 9 | **Địa chỉ MAC & giao thức ARP** `[TRỌNG TÂM CK]` | Ch5 | 6 | 4 | **A** |
| 10 | **DHCP (4 bước, thông tin cấp phát, bẫy tầng Application)** `[TRỌNG TÂM CK]` | Ch4 | 5 | 4 | **A** |
| 11 | **Đa truy cập: CSMA/CD (các bước, Backoff) & ALOHA** `[TRỌNG TÂM CK]` | Ch5 | 5 (+1 CDMA) | 4 | **A** |
| 12 | **Collision Domain & Broadcast Domain** `[TRỌNG TÂM CK]` | Ch5 | 5 | 1 | **A** |
| 13 | **Longest Prefix Matching & bảng routing (`route print`/`add`)** `[TRỌNG TÂM CK]` | Ch4 | 4 | 3 | **A** |
| 14 | **Bảng chuyển đổi NAT (chiều đi & chiều về)** `[TRỌNG TÂM CK]` | Ch4 | 3 | 3 | **A** |
| 15 | **Lệnh mạng thực hành (`ipconfig`, `ping`, `tracert`, `arp`)** | Thực hành | 3 | 2 | **A–B** |
| 16 | **Kiến thức giao thoa Giữa kỳ (Ch1 độ trễ, Ch2 HTTP/DNS, Ch3 TCP cơ sở)** | Ch1–3 | 23 | 18 | **Ôn truy hồi** |

*Ghi chú đối soát tổng số lượt câu:* 16 nhóm trên gồm `149` lượt câu; `12` lượt câu lẻ/nhỏ còn lại để đủ `161` gồm: `5` câu giáo trình cũ (`CK-C1` C11, C25, C35, C37, C39), `2` tổng quan Ch4 (`CK-C1` C5, C8), `1` IPv4 header (`CK-C1` C9), `2` dịch vụ Ch5 (`CK-DE2` C2; `CK-C1` C38) và `2` Ethernet frame (`CK22` C38; `CK-C1` C34).

---

## 2. Quy ước ưu tiên và chiến lược ôn trong hơn 1 tháng

- **Mức A (`[TRỌNG TÂM CK]`):** Phải làm chắc bằng tay mà không nhìn tài liệu — giải thích được cơ chế, thực hiện đủ bước tính toán và tránh được các bẫy đề thường gặp.
- **Mức B:** Học ngay sau A; nắm bản chất, làm được ví dụ tiêu biểu (VD: Distance Vector Bellman-Ford, ICMP/Traceroute, IPv6/Tunneling, Ethernet frame, VLAN cơ bản, kịch bản web tổng hợp).
- **Mức C:** Phần có trong slide T3/T4/T5 nhưng chưa thấy câu trực tiếp trong 4 đề (QUIC/HTTP3, Virtual Circuit, Switching fabric & lập lịch WFQ/RR/Priority, BGP chi tiết, SDN/OpenFlow, SNMP/NETCONF/YANG, Broadcast/Multicast routing, DOCSIS). Vì bạn còn hơn 1 tháng, ta dành **Giai đoạn 3** để nắm khái niệm cốt lõi phòng trường hợp đề năm nay đổi ma trận.

### Ba giai đoạn ôn tập (quỹ 2–3 giờ/ngày)

1. **Giai đoạn 1 — 12 ngày lõi (Chặng 1 → 18):** Học chắc 100% nội dung mới theo đúng thứ tự phụ thuộc: `TCP tắc nghẽn` → `Ch4 IPv4/Subnet/Phân mảnh/NAT/DHCP/LPM` → `Ch4 Routing (Dijkstra/DV/RIP/OSPF)` → `Ch5 Lỗi/Đa truy cập/ARP/MAC/Switch/Domain` → `Lệnh mạng & phần mở rộng B/C`.
2. **Giai đoạn 2 — 6 ngày luyện đề & truy hồi Giữa kỳ:** Làm trọn vẹn 4 đề CK theo đúng giờ thi (75 phút/đề), chấm theo cơ chế bằng lý thuyết, ghi nhật ký lỗi và ôn truy hồi 15% kiến thức Ch1–Ch3 cơ sở qua các file Giữa kỳ đã có.
3. **Giai đoạn 3 — Thời gian đệm đến ngày thi (2+ tuần):** Luyện lại ngân hàng bài tập phản xạ theo dạng còn yếu, ôn nhanh các mục B/C (IPv6, ICMP, BGP, SDN, VLAN, QUIC) và làm lại các câu từng sai sau 3–5 ngày.

---

## 3. Phân nhóm nội dung từng chương theo mức A/B/C

### 3.1. Chương 3 mở rộng — Điều khiển tắc nghẽn TCP & QUIC (T3 tr.95–109)

| Tiểu phần | Mức | Trang PDF T3 | Câu đối chiếu |
|---|---|---|---|
| **AIMD, `cwnd`, `ssthresh`, `min(rwnd, cwnd)`** `[TRỌNG TÂM CK]` | **A** | tr.88–89 (`rwnd`), tr.96–98 + bổ sung chuẩn TCP | `CK22` C19; `CK-DE2` C18 |
| **Slow Start, Congestion Avoidance, Fast Recovery & FSM** `[TRỌNG TÂM CK]` | **A** | tr.98–102 | `CK22` C37; `CK-DE1` C28–30; `CK-DE2` C26–28 |
| **QUIC / HTTP3 & phát triển tầng vận chuyển** | **C** | tr.104–108 | Chưa có trực tiếp trong 4 đề CK |

### 3.2. Chương 4 — Tầng mạng (T4 tr.1–172)

| Tiểu phần | Mức | Trang PDF T4 | Câu đối chiếu |
|---|---|---|---|
| **Tổng quan Data/Control plane, Forwarding vs Routing, Best-effort** | **B** | tr.4–12 | `CK-C1` C5, C8 |
| **Virtual Circuit vs Datagram network** | **C** | tr.13–21 | Chưa có trực tiếp trong 4 đề CK |
| **Longest Prefix Matching & bảng chuyển tiếp / `route print`** `[TRỌNG TÂM CK]` | **A** | tr.24–30 | `CK22` C12; `CK-DE1` C5, C25; `CK-C1` C12 |
| **Cấu trúc router: Switching fabric, HOL blocking, buffer, FCFS/Priority/RR/WFQ** | **C** | tr.23, 31–46 | Chưa có trực tiếp trong 4 đề CK |
| **IPv4 header & Phân mảnh IP (xuôi + ngược tìm MTU/payload)** `[TRỌNG TÂM CK]` | **A** | tr.48–51 | `CK22` C29–31, C36; `CK-DE1` C27; `CK-DE2` C32–33; `CK-C1` C9 |
| **Địa chỉ IPv4, Class A/B/C, Private IP, Subnetting & CIDR** `[TRỌNG TÂM CK]` | **A** | tr.52–57, 65–71 | `CK22` C2, C4, C8, C10–11, C16, C32, C35; `CK-DE1` C1–2, C4, C7, C11, C13, C17, C22, C26, C35, C40; `CK-DE2` C1, C5, C13–14, C16, C29–31, C39; `CK-C1` C4, C6, C10, C14–16, C19, C21, C23, C26, C31, C33 |
| **DHCP (4 bước DORA, cổng UDP 67/68, thông tin cấp phát)** `[TRỌNG TÂM CK]` | **A** | tr.58–64 | `CK22` C24; `CK-DE1` C9, C12; `CK-DE2` C15; `CK-C1` C27 |
| **NAT (bảng chuyển đổi WAN–LAN, chiều đi & về)** `[TRỌNG TÂM CK]` | **A** | tr.70–74 | `CK22` C9; `CK-DE1` C18; `CK-DE2` C12 |
| **ICMP (Ping/Traceroute) & IPv6 (128-bit, 40B header, Tunneling)** | **B** | tr.75–82 | `CK-DE1` C7 (kích thước IPv6 16 byte), C19 (`ping`/`tracert`) |
| **Thuật toán Link-State (Dijkstra: bảng, cây ngắn nhất, bảng forwarding)** `[TRỌNG TÂM CK]` | **A** | tr.89–97 | `CK22` C13–14; `CK-DE1` C32–34; `CK-DE2` C23–25; `CK-C1` C41 |
| **Thuật toán Distance Vector (Bellman-Ford, đếm đến vô cực) & so sánh LS–DV** | **B** | tr.98–118 | Nền trực tiếp cho RIP (`CK22` C18; `CK-DE2` C6; `CK-C1` C30) |
| **Định tuyến Internet: AS, RIP (hop count) vs OSPF (cost)** `[TRỌNG TÂM CK]` | **A** | tr.120–130 | `CK22` C17–18; `CK-DE2` C6; `CK-C1` C30 |
| **BGP (eBGP/iBGP), SDN/OpenFlow, Quản lý mạng (SNMP/NETCONF/YANG), Broadcast/Multicast** | **C** | tr.131–171 | Chưa có trực tiếp trong 4 đề CK |

### 3.3. Chương 5 — Tầng liên kết và LAN (T5 tr.1–90)

| Tiểu phần | Mức | Trang PDF T5 | Câu đối chiếu |
|---|---|---|---|
| **Dịch vụ tầng liên kết, NIC, half/full-duplex** | **B** | tr.4–10 | `CK-DE2` C2; `CK-C1` C38 |
| **Phát hiện/sửa lỗi: Parity 2 chiều, Checksum, CRC (XOR)** `[TRỌNG TÂM CK]` | **A** | tr.11–16 | `CK22` C25–26; `CK-DE1` C6, C21, C23, C36; `CK-DE2` C34, C40 |
| **Đa truy cập: TDMA/FDMA, Slotted & Pure ALOHA, CSMA/CD & Backoff, Taking-turns** `[TRỌNG TÂM CK]` | **A** | tr.18–39 | `CK22` C6; `CK-DE1` C24; `CK-DE2` C4, C7; `CK-C1` C2, C24 |
| **Địa chỉ MAC (48-bit), ARP (Request broadcast / Reply unicast)** `[TRỌNG TÂM CK]` | **A** | tr.41–47 | `CK22` C22; `CK-DE1` C3, C37; `CK-DE2` C35; `CK-C1` C13, C20 |
| **Truy vết địa chỉ MAC & IP khi đi qua Router vs qua Switch** `[TRỌNG TÂM CK]` | **A** | tr.48–53 | `CK22` C33–34, C39–40; `CK-DE1` C38–39; `CK-DE2` C37–38 |
| **Ethernet frame, 802.3, xử lý frame lỗi (hủy bỏ)** | **B** | tr.55–60 | `CK22` C38; `CK-C1` C34 |
| **Switch tự học, lọc/chuyển tiếp, bảng MAC (1 & nhiều Switch), Switch vs Router** `[TRỌNG TÂM CK]` | **A** | tr.62–73 | `CK22` C7, C20–21; `CK-DE1` C16; `CK-DE2` C3, C20–22; `CK-C1` C18 |
| **Collision Domain & Broadcast Domain** `[TRỌNG TÂM CK]` | **A** | T5 tr.56, 63, 73, 75 + bổ sung | `CK-DE1` C14; `CK-C1` C1, C7, C17, C22 |
| **VLAN (port-based, trunk 802.1Q) & Kịch bản tổng hợp truy cập web** | **B–C** | tr.75–90 | Tích hợp DHCP→ARP→DNS→TCP→HTTP (rất tốt để ghép toàn môn) |

### 3.4. Lệnh mạng thực hành & Liên kết ôn lại phần giao thoa Giữa kỳ

- **Lệnh mạng cần nắm (`A–B`):** `ipconfig` / `ifconfig`, `ping`, `tracert`, `arp`, `route print` (`CK-DE1` C19, C25; `CK-DE2` C10; `CK-C1` C3, C12). Phần này tóm gọn ngay trong [TONG_HOP_KIEN_THUC_VA_BAY_DE_CUOI_KY.md](TONG_HOP_KIEN_THUC_VA_BAY_DE_CUOI_KY.md).
- **Không lặp lại lý thuyết Ch1–Ch3 cơ sở:** 23 lượt câu giao thoa trong 4 đề CK (`CK22` C1, C3, C5, C15, C23, C27–28; `CK-DE1` C8, C10, C15, C20, C31; `CK-DE2` C8–9, C11, C17, C19, C36; `CK-C1` C28–29, C32, C36, C40) đều đã có đầy đủ trong:
  - [Tổng hợp kiến thức 3 chương đầu](TONG_HOP_KIEN_THUC_NMMMT_3_CHUONG.md)
  - [Bảng tính năng các giao thức](TINH_NANG_CAC_GIAO_THUC_NMMMT.md)
  - [Bài chuyên sâu EstimatedRTT & DevRTT](ESTIMATED_RTT.md)

---

## 4. Thứ tự học 18 chặng Cuối kỳ và nhịp 12 ngày lõi + 6 ngày luyện đề

### Danh sách 18 chặng theo thứ tự phụ thuộc

| Chặng | Khi học | Chương & nội dung | Trang PDF nguồn | Việc cần làm & mục tiêu đạt |
|---:|---|---|---|---|
| **1** | Ngày 1 | **Ch3-CK — TCP Điều khiển tắc nghẽn: AIMD, Slow Start, CA, FR** `[TRỌNG TÂM CK]` | T3 tr.96–102 | Phân biệt `cwnd` và `rwnd`; nhớ `min(rwnd, cwnd)`; vẽ lại FSM chuyển trạng thái khi timeout vs 3 duplicate ACKs. |
| **2** | Ngày 1–2 | **Ch3-CK — Luyện đọc đồ thị TCP Reno & đếm segment** `[TRỌNG TÂM CK]` | T3 tr.98–102 | Đọc được mốc timeout vs 3 dup ACKs, tính `ssthresh` tại mọi thời điểm $t$, cộng dồn số segment gửi ở RTT thứ $k$. Làm `CK22` C19, C37; `CK-DE1` C28–30; `CK-DE2` C18, C26–28. |
| **3** | Ngày 2 | **Ch4 — Tổng quan tầng mạng, Data/Control plane & Longest Prefix Matching** `[TRỌNG TÂM CK]` | T4 tr.4–12, 23–30 | Phân biệt forwarding/routing, data/control plane; thành thạo tra bảng LPM 4 dòng (`CK22` C12; `CK-DE1` C5). |
| **4** | Ngày 3 | **Ch4 — IPv4 Header & Phân mảnh IP (xuôi và ngược)** `[TRỌNG TÂM CK]` | T4 tr.48–51 | Nhớ nguyên tắc payload mảnh đầu/giữa là bội số của 8; giải trọn bài xuôi (MTU 2000, gói 6000 → 4 mảnh!) và bài ngược tìm MTU/payload (`CK22` C29–31, C36; `CK-DE1` C27; `CK-DE2` C32–33). |
| **5** | Ngày 4 | **Ch4 — Địa chỉ IPv4, Classful, Private/Public & Subnet cơ bản** `[TRỌNG TÂM CK]` | T4 tr.52–57, 69–71 | Thuộc dải Class A/B/C và 3 dải Private IP; tính nhanh Network ID, Broadcast, dải host và kiểm tra 2 IP cùng subnet (`CK22` C2, C4, C32, C35; `CK-DE1` C1–2, C4, C17, C26, C35, C40). |
| **6** | Ngày 5 | **Ch4 — Chia Subnet nâng cao, CIDR, thiết kế mạng & đếm IP** `[TRỌNG TÂM CK]` | T4 tr.54–57, 65–68 | Thành thạo chia mạng thành $k$ subnet theo số host tối thiểu (nhớ $2^h - 2$ và cổng router!); làm `CK22` C8, C10–11, C16; `CK-DE1` C7, C11, C13, C22; `CK-DE2` C1, C5, C13–14, C16, C29–31, C39. |
| **7** | Ngày 6 | **Ch4 — DHCP & NAT** `[TRỌNG TÂM CK]` | T4 tr.58–64, 70–74 | Nhớ 4 bước DORA, 4 thông tin DHCP cấp (không cấp MAC!), DHCP thuộc tầng **Application**; đọc chuẩn bảng NAT chiều đi & về (`CK22` C9, C24; `CK-DE1` C9, C12, C18; `CK-DE2` C12, C15). |
| **8** | Ngày 6–7 | **Ch4 — Thuật toán Link-State (Dijkstra)** `[TRỌNG TÂM CK]` | T4 tr.88–97 | Lập đủ bảng bước `0, 1, 2...` gồm `N'`, `D(v), p(v)`; dựng cây đường đi ngắn nhất và suy ra bảng forwarding tại nút nguồn (`CK22` C13–14; `CK-DE1` C32–34; `CK-DE2` C23–25; `CK-C1` C41). |
| **9** | Ngày 7 | **Ch4 — Distance Vector (Bellman-Ford), RIP vs OSPF** `[TRỌNG TÂM CK]` | T4 tr.98–130 | Hiểu phương trình Bellman-Ford, đếm đến vô cực, poison reverse; phân biệt chắc RIP (DV, hop count, max 15) với OSPF (LS, Dijkstra, link cost) (`CK22` C17–18; `CK-DE2` C6; `CK-C1` C30). |
| **10** | Ngày 8 | **Ch4 — ICMP, Traceroute, IPv6 & Tunneling (mức B)** | T4 tr.75–82 | Nắm vai trò ICMP trong `ping`/`tracert`, IPv6 128-bit (16 byte), header cố định 40 byte, không checksum/không phân mảnh tại router, nguyên lý tunneling. |
| **11** | Ngày 8–9 | **Ch5 — Dịch vụ tầng liên kết & Phát hiện/sửa lỗi: Parity 2D, Checksum, CRC** `[TRỌNG TÂM CK]` | T5 tr.4–16 | Tìm chính xác tọa độ `(hàng, cột)` bit lỗi ở Parity 2D; chia XOR tính `R` và kiểm tra gói nhận CRC; thuộc công thức `remainder[D·2^r / G]` (`CK22` C25–26; `CK-DE1` C6, C21, C23, C36; `CK-DE2` C2, C34, C40). |
| **12** | Ngày 9 | **Ch5 — Đa truy cập: TDMA/FDMA, ALOHA, CSMA/CD & Backoff** `[TRỌNG TÂM CK]` | T5 tr.18–39 | Phân biệt 3 nhóm MAC; hiểu vì sao Pure ALOHA (18%) kém Slotted ALOHA (37%); thuộc thứ tự 5–6 bước CSMA/CD và Binary Exponential Backoff (`CK22` C6; `CK-DE1` C24; `CK-DE2` C4, C7; `CK-C1` C2, C24). |
| **13** | Ngày 10 | **Ch5 — Địa chỉ MAC, ARP & Ethernet Frame** `[TRỌNG TÂM CK]` | T5 tr.41–47, 55–60 | MAC 48-bit (6 byte); ARP Request gửi broadcast `FF-FF-FF-FF-FF-FF`, ARP Reply unicast; Ethernet không kết nối, không tin cậy, gặp lỗi thì hủy frame (`CK22` C22, C38; `CK-DE1` C3, C37; `CK-DE2` C35). |
| **14** | Ngày 10–11 | **Ch5 — Truy vết MAC/IP qua Router vs qua Switch** `[TRỌNG TÂM CK]` | T5 tr.48–53 | Quy tắc vàng: qua **Router** thì IP giữ nguyên (nếu không NAT), MAC đổi ở mỗi chặng; qua **Switch** thì cả IP và MAC giữ nguyên (`CK22` C33–34, C39–40; `CK-DE1` C38–39; `CK-DE2` C37–38). |
| **15** | Ngày 11 | **Ch5 — Switch tự học (1 & 2 Switch), Switch vs Router & Collision/Broadcast Domain** `[TRỌNG TÂM CK]` | T5 tr.62–73, 75 | Mô phỏng chuẩn lọc nội bộ vs flood trên 2 switch (`CK-DE2` C20–22; `CK22` C7, C20–21; `CK-DE1` C16); đếm chính xác Collision Domain và Broadcast Domain (`CK-DE1` C14; `CK-C1` C1, C7, C22). |
| **16** | Ngày 12 | **Lệnh mạng thực hành + Kịch bản tổng hợp yêu cầu Web** | T5 tr.82–90 + bổ sung | Đọc output `ipconfig`, `route print`, phân biệt `ping`/`tracert`/`arp`/`route add` (`CK-DE1` C19, C25; `CK-DE2` C10; `CK-C1` C3, C12); lần theo chuỗi DHCP→ARP→DNS→TCP→HTTP. |
| **17** | Giai đoạn 2 | **Luyện trọn 4 đề CK bấm giờ + ôn truy hồi Ch1–Ch3 giao thoa** | 4 đề CK + output GK | Làm `CK22` → `CK-DE1` → `CK-DE2` → `CK-C1`; chữa theo cơ chế, rà lại các câu Ch1–Ch3 giao thoa. |
| **18** | Giai đoạn 3 | **Phần mở rộng B/C phòng đổi ma trận đề** | T3 tr.104–108; T4 tr.13–21, 31–46, 131–171; T5 tr.75–80 | Đọc lấy ý chính: QUIC/HTTP3, Virtual Circuit, Switching fabric & lập lịch, BGP (eBGP/iBGP), SDN/OpenFlow, SNMP/NETCONF/YANG, Broadcast/Multicast, VLAN 802.1Q. |

### Nhịp học gợi ý (mỗi ngày cơ sở: 110 phút học + 10 phút nghỉ = 2 giờ; tăng cường tối đa +60 phút)

| Ngày | 110 phút học cơ sở | Nếu có thêm tối đa 60 phút | Mốc tự kiểm cuối ngày |
|---|---|---|---|
| **1** | Chặng 1 (60') + Chặng 2 (50'): TCP tắc nghẽn & đồ thị Reno | Làm 5 bài đồ thị TCP Reno trong ngân hàng bài tập | Tự đọc được 3 dup ACKs, timeout, `ssthresh` và đếm segment |
| **2** | Chặng 2 chữa lỗi (30') + Chặng 3 (80'): Tổng quan Ch4 & LPM | Luyện thêm 3 bảng LPM | Giải đúng LPM không nhầm độ dài tiền tố |
| **3** | Chặng 4 (110'): IPv4 header + Phân mảnh IP xuôi & ngược | Luyện 4 bài phân mảnh (gồm bẫy chia hết cho 8) | Tự tính được số mảnh, `offset`, `flag`, MTU và payload gốc |
| **4** | Chặng 5 (110'): IPv4, Class, Private IP & Subnet cơ bản | Đổi nhị phân nhanh + 8 bài tìm NetID/Broadcast/cùng subnet | Tính nhẩm nhanh block size (`256 - octet`) cho mọi `/17`–`/30` |
| **5** | Chặng 6 (110'): Chia Subnet theo số host, thiết kế IP, đếm IP | Luyện trọn nhóm bài Subnet khó (gồm bẫy `.0` hợp lệ, 255 host) | Thiết kế được khối IP cho sơ đồ nhiều LAN + router |
| **6** | Chặng 7 (65': DHCP & NAT) + Chặng 8 mở đầu (45': Dijkstra) | Luyện bảng NAT chiều đi/về và 1 đồ thị Dijkstra | Không nhầm tầng DHCP; đọc chuẩn bảng NAT |
| **7** | Chặng 8 (60': Dijkstra đầy đủ) + Chặng 9 (50': DV, RIP vs OSPF) | Tự làm Câu 41 `CK-C1` (11 nút) hoặc 2 đồ thị Dijkstra | Lập đủ bảng Dijkstra → cây ngắn nhất → bảng forwarding |
| **8** | Chặng 10 (40': ICMP/IPv6) + Chặng 11 (70': Parity 2D & CRC) | Luyện 3 bảng Parity 2D + 4 phép chia XOR CRC | Tìm đúng `(hàng, cột)` lỗi và chia XOR CRC không nhầm bit |
| **9** | Chặng 11 chữa lỗi (25') + Chặng 12 (85': ALOHA, CSMA/CD, Backoff) | So sánh bảng 3 nhóm MAC + luyện trắc nghiệm CSMA/CD | Sắp đúng thứ tự bước CSMA/CD và phân biệt Pure/Slotted ALOHA |
| **10** | Chặng 13 (55': MAC, ARP, Ethernet) + Chặng 14 (55': MAC/IP qua Router) | Vẽ tay sơ đồ A–R–B chiều đi và chiều về | Phân biệt rõ IP/MAC thay đổi thế nào ở từng chặng |
| **11** | Chặng 14 luyện thêm (35': Router vs Switch) + Chặng 15 (75': Switch 1–2 tầng & Domain) | Tự mô phỏng `CK-DE2` C20–22 và đếm Domain trên 3 sơ đồ | Hiểu rõ lọc nội bộ ở Switch 1 khiến Switch 2 không thấy frame |
| **12** | Chặng 16 (60': Lệnh mạng + Web synthesis) + Truy hồi toàn Ch3–Ch5 (50') | Làm 15 câu tổng hợp trong ngân hàng bài tập | Đọc nhanh `ipconfig`/`route print` và ghép đủ chuỗi giao thức |
| **13–14** | Làm **CK22** (75') + chữa kỹ (35') → hôm sau làm **CK-DE1** (75') + chữa (35') | Ôn truy hồi Ch1–Ch3 cơ sở từ các câu sai | Hoàn thành 2 đề chuẩn 40 câu & ghi nhật ký lỗi |
| **15–16** | Làm **CK-DE2** (75') + chữa (35') → hôm sau làm **CK-C1** (60') + chữa (50') | Làm lại toàn bộ câu sai của 4 đề | Đã cọ xát đủ 161 lượt câu nguồn đề |
| **17–18** | Chữa 3 dạng yếu nhất + tổng ôn 15% kiến thức giao thoa Giữa kỳ | Tự làm lại phần tự luyện ngân hàng bài tập | Củng cố độ chính xác & tốc độ làm bài |
| **Còn lại** | Chặng 18 (phần mở rộng B/C: QUIC, VC, BGP, SDN, SNMP, VLAN) + ôn quay vòng | Mỗi 3–4 ngày làm lại 15–20 câu phản xạ | Vững cả trọng tâm lẫn phần mở rộng trước ngày thi |

---

## 5. Lưu ý các chỗ sai, mơ hồ và lỗi in ấn trong nguồn (đã kiểm trực tiếp)

### A. Lỗi dịch thuật / trình bày trong slide lý thuyết (T4, T5)

1. **T4 tr.49 (IPv4 header):** Chú thích ghi `Kích thước header (byte)` cho trường `head. len` (4 bit IHL). Thực chất IHL tính theo **đơn vị 32-bit (4 byte)** (ví dụ `IHL = 5` tương ứng header chuẩn `20 byte`).
2. **T4 tr.69 (NAT):** Dịch nhầm *"NAT giúp cạn kiệt không gian địa chỉ IPv4"* — nguyên bản tiếng Anh là *"helps alleviate IPv4 address exhaustion"* (tức giúp **giảm bớt / trì hoãn** sự cạn kiệt địa chỉ IPv4).
3. **T4 tr.94 (Bảng chuyển tiếp Dijkstra):** Cột `điểm đến` in lặp hai dòng `x` (`v, x, y, w, x`); dòng cuối đúng phải là **`z → (u, x)`**.
4. **T4 tr.113–114 (Ví dụ Distance Vector):** Ở tr.113, ô kết quả `DV in c` in đảo `Dc(d)=2, Dc(e)=∞` trái với phép tính phía trên (`Dc(d)=∞, Dc(e)=2`). Ở tr.114, ba khung `DV in f`, `DV in h`, `DV in d` đều in nhầm ký hiệu `Dc(...)` thay vì `Df(...)`, `Dh(...)`, `Dd(...)`.
5. **T5 tr.15 (CRC):** Dịch *"độ dài r là số bit lỗi có thể được phát hiện"* dễ gây hiểu nhầm thành mọi mẫu lỗi bất kỳ. Chính xác: với bộ sinh $G$ dài $r+1$ bit, CRC phát hiện chắc chắn mọi **cụm lỗi liên tiếp (burst error)** có độ dài $\le r$ bit (tức nhỏ hơn $r+1$ bit).
6. **T5 tr.50 (Đóng gói qua Router R):** Dịch nhầm *"datagram bị loại bỏ, được chuyển tới tầng IP tại R"* — nguyên bản tiếng Anh là *"datagram extracted"* (tức **tách/trích xuất** datagram khỏi frame Ethernet để đưa lên tầng IP tại R, không phải hủy bỏ).
7. **T5 tr.69 (Bảng chuyển tiếp Switch):** Tiêu đề bảng in `Cổng | MAC | TTL`, trong khi dữ liệu bên dưới ghi `A | 1 | 60` (`MAC | Cổng | TTL`).
8. **T5 tr.79–80 (VLAN 802.1Q):** Nhãn khung gốc ghi *"frame chuẩn 802.1"* / *"Ethernet frame 802.1"* — chuẩn Ethernet là **802.3**; còn **802.1Q** là chuẩn gắn thẻ VLAN.
9. **T5 tr.88 (Kịch bản web):** Hình vẽ dịch máy `"SYN"` thành `"đồng bộ hóa"` và `"SYNACK"` thành `"TỔNG HỢP"`; khi đọc vẫn hiểu đúng là `TCP SYN` và `TCP SYNACK`.

### B. Lỗi in ấn / bẫy đặc biệt trong 4 bộ đề Cuối kỳ

1. **`CK22` C25 (CRC):** Đề ghi `bộ khởi tạo G = 10001001 (gồm r bit)`. Lưu ý theo T5 tr.15, độ dài của $G$ là **$r + 1$ bit** (`10001001` có 8 bit $\Rightarrow r + 1 = 8 \Rightarrow r = 7$ bit CRC), phát hiện tất cả cụm lỗi có chiều dài **bé hơn 8 bit** (tức $\le 7$ bit). Câu chữ `(gồm r bit)` trong đề là cách viết chưa nhất quán với ký hiệu slide.
2. **`CK22` C28 (Độ trễ):** Ghi *"thời gian trễ hai chiều (end-to-end)"* — đây là lỗi dịch từ *end-to-end* (đầu-cuối một chiều), vì $10\text{ Mb} / 4\text{ Mbps} = 2{,}5\text{ s}$ (không nhân 2).
3. **`CK-DE1` C14 (Broadcast/Collision Domain):** Dòng phương án bị dính chữ thành `C. 4; D. 77; 9` (thực chất là lỗi dàn trang từ `C. 4; 7` và `D. 7; 9`).
4. **`CK-DE1` C20:** Bị in nhầm số thứ tự thành **"Câu 40"** ở trang 4 (nằm giữa Câu 19 và Câu 21); trong thống kê này vẫn đánh chuẩn là **C20**.
5. **`CK-DE1` C39 (Truy vết IP trên sơ đồ):** Đề hỏi *"A gửi một gói tin đến **D**. Hãy xác định địa chỉ IP nguồn và IP đích tại vị trí (3)."* Tuy nhiên trên hình, vị trí `(3)` nằm trên nhánh của **B** (`128.119.14.69`), gói đi từ A sang D không đi qua `(3)`, và trong 4 phương án cũng không có IP của D (`128.119.80.180`) mà có IP của B (`128.119.14.69`). Đề đã in nhầm chữ `D` thay vì `B`.
6. **`CK-DE2` C19 (Độ trễ Ch1):** Đề cho gói kích thước $10^9$ **Bytes**, tốc độ $100\text{ Mbit/s}$, $d = 5000\text{ km}$, $s = 2\times 10^8\text{ m/s}$. Tính đúng phải là $d_{\text{trans}} = (8\times 10^9)/10^8 = 80\text{ s}$ và $d_{\text{prop}} = 0{,}025\text{ s} \Rightarrow 80{,}025\text{ s}$, nhưng không có trong 4 đáp án (`10.025`, `2.25`, `160.025`, `1.25`) — tác giả đề đã quên đổi Byte sang bit ($\times 8$) nên ra `10.025 s`. Khi học tuyệt đối vẫn đổi Byte $\to$ bit chuẩn xác!
7. **Quy ước thời điểm tắc nghẽn 3 duplicate ACKs giữa `CK-DE1` C28 và `CK-DE2` C26:** Khi đồ thị TCP Reno giảm từ đỉnh tại `RTT = k` xuống giá trị `cwnd/2 + 3` ở `RTT = k + 1`, đề **`CK-DE1` C28** hỏi theo mốc đỉnh trước khi giảm (`t = 26 RTT` khi đồ thị tụt ở `26 → 27`), trong khi đề **`CK-DE2` C26** ghi đáp án theo mốc vừa thấy giảm (`t = 13 RTT` khi đồ thị tụt ở `12 → 13`, không có lựa chọn `12`). Cần quan sát cả hai mốc `k` và `k + 1` so với 4 lựa chọn của đề.
8. **`CK-C1` (đề cũ Khóa 1):**
   - Trang 2 file PDF có 3 dòng tô chữ đỏ sẵn ở C7, C8, C9 — trong đó **C8 tô đỏ sai** (`d. Một số loại Switch hoạt động ở tầng network` là phát biểu ĐÚNG vì có Layer-3 Switch; phát biểu SAI là `b. Đơn vị dữ liệu cơ sở của tầng network là segment` vì phải là datagram/packet!). Tuyệt đối không tin chữ tô đỏ trong file sưu tầm.
   - Đề tự lặp nội dung hai cặp: `C7 = C17` và `C15 = C33`.
   - Quy ước đếm số subnet ở `CK-C1` C6: theo chuẩn CIDR hiện đại (RFC 1878 / `CK-DE1` C13) dùng $2^n$ (64 subnet); theo chuẩn classful rất cũ (RFC 950 bỏ subnet toàn 0 và toàn 1) dùng $2^n - 2$ (62 subnet). Xem hướng dẫn nhận diện cả hai quy ước trong [CONG_THUC_VA_QUY_TRINH_GIAI_CUOI_KY.md](CONG_THUC_VA_QUY_TRINH_GIAI_CUOI_KY.md).

---

## 6. Đối chiếu đầy đủ 161 lượt câu của 4 đề Cuối kỳ

Dữ liệu máy kiểm chứng lưu tại [ck_question_classification.json](../tmp/study_audit/ck_question_classification.json) và thông tin hash/số trang tại [ck_manifest.json](../tmp/study_audit/ck_manifest.json).

| Đề | Ch3 mở rộng (Tắc nghẽn) | Chương 4 (Tầng mạng) | Chương 5 (Liên kết & LAN) | Lệnh mạng | Giao thoa GK (Ch1 / Ch2 / Ch3 cơ sở) | Giáo trình cũ (`CK-C1`) |
|---|---|---|---|---|---|---|
| **CK22** (40c) | 19, 37 | 2, 4, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 24, 29, 30, 31, 32, 35, 36 | 6, 7, 20, 21, 22, 25, 26, 33, 34, 38, 39, 40 | — | Ch1: 28 · Ch2: 3, 5, 15 · Ch3: 1, 23, 27 | — |
| **CK-DE1** (40c) | 28, 29, 30 | 1, 2, 4, 5, 7, 9, 11, 12, 13, 17, 18, 22, 25, 26, 27, 32, 33, 34, 35, 40 | 3, 6, 14, 16, 21, 23, 24, 36, 37, 38, 39 | 19 | Ch1: 8, 31 · Ch2: 20*(in "40")* · Ch3: 10, 15 | — |
| **CK-DE2** (40c) | 18, 26, 27, 28 | 1, 5, 6, 12, 13, 14, 15, 16, 23, 24, 25, 29, 30, 31, 32, 33, 39 | 2, 3, 4, 7, 20, 21, 22, 34, 35, 37, 38, 40 | 10 | Ch1: 19 · Ch2: 8, 9, 17, 36 · Ch3: 11 | — |
| **CK-C1** (41c) | — | 4, 5, 6, 8, 9, 10, 12, 14, 15, 16, 19, 21, 23, 26, 27, 30, 31, 33, 41 | 1, 2, 7, 13, 17, 18, 20, 22, 24, 34, 38 | 3 | Ch1: 36*(OSI)* · Ch2: 28, 29 · Ch3: 32, 40 | 11, 25, 35, 37, 39 |

---

## 7. Tài liệu đi kèm trong bộ ôn Cuối kỳ

- [Tổng hợp lý thuyết trọng tâm & Bẫy đề thi Cuối kỳ](TONG_HOP_KIEN_THUC_VA_BAY_DE_CUOI_KY.md)
- [Hệ thống công thức & Quy trình giải bài tập chuẩn Cuối kỳ](CONG_THUC_VA_QUY_TRINH_GIAI_CUOI_KY.md)
- [Ngân hàng bài tập luyện phản xạ Cuối kỳ (kèm lời giải chi tiết)](NGAN_HANG_BAI_TAP_CUOI_KY.md)
- Tài liệu Giữa kỳ giữ nguyên để ôn truy hồi phần giao thoa: [TONG_HOP_KIEN_THUC_NMMMT_3_CHUONG.md](TONG_HOP_KIEN_THUC_NMMMT_3_CHUONG.md), [TINH_NANG_CAC_GIAO_THUC_NMMMT.md](TINH_NANG_CAC_GIAO_THUC_NMMMT.md), [ESTIMATED_RTT.md](ESTIMATED_RTT.md).

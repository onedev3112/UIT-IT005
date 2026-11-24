# Tổng hợp lý thuyết trọng tâm & Bẫy đề thi Cuối kỳ — NMMMT (IT005)

Bản tra nhanh ngày 24/11/2026 bám sát nguồn lý thuyết chính **T3 (tr.95–109)**, **T4 (172 trang)** và **T5 (90 trang)**, đối chiếu ma trận 4 đề Cuối kỳ (161 lượt câu). Các mục gắn thẻ **`[TRỌNG TÂM CK]`** là phần xuất hiện dày đặc trong đề thi các năm trước.

Kiến thức Giữa kỳ (Ch1–Ch3 cơ sở) không lặp lại ở đây; khi cần ôn phần giao thoa (~15% đề CK), tra trực tiếp tại [Tổng hợp 3 chương đầu](TONG_HOP_KIEN_THUC_NMMMT_3_CHUONG.md) và [Tính năng các giao thức](TINH_NANG_CAC_GIAO_THUC_NMMMT.md).

---

## Chương 3 (phần mở rộng) — TCP Điều khiển tắc nghẽn & QUIC

Nguồn chính: [T3 — Chương 3](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%203_Tầng%20vận%20chuyển.pdf), trang PDF **95–109**.

### 3.6. Điều khiển tắc nghẽn TCP `[TRỌNG TÂM CK]` (T3 tr.96–102)

- **Bản chất:** Bên gửi tự điều chỉnh tốc độ truyền bằng cửa sổ tắc nghẽn **`cwnd`** (congestion window — số lượng dữ liệu/segment được phép đang truyền trên mạng chưa ACK) để tránh làm quá tải router trong mạng, **khác** với điều khiển luồng `rwnd` (bảo vệ bộ đệm của bên nhận).
- **Ràng buộc đồng thời `cwnd` và `rwnd` (bổ sung chuẩn TCP/Kurose–Ross kết hợp T3 tr.88–89 và tr.97–98):** Lượng dữ liệu chưa ACK của bên gửi bị giới hạn bởi **`min(rwnd, cwnd)`** — luôn lấy giá trị nhỏ hơn giữa hai cửa sổ (`CK-DE2` C18).
- **AIMD (Additive Increase, Multiplicative Decrease — tr.96):** Khi chưa mất gói, tăng tuyến tính `+1 MSS` mỗi RTT để thăm dò băng thông; khi phát hiện mất gói (dấu hiệu tắc nghẽn), giảm theo cấp số nhân (giảm một nửa).
- **`ssthresh` (slow-start threshold — tr.97, 99):** Ngưỡng chuyển từ tăng hàm mũ (Slow Start) sang tăng tuyến tính (Congestion Avoidance). Khi xảy ra sự kiện mất gói, luôn cập nhật **`ssthresh = cwnd / 2`** (tính theo giá trị `cwnd` ngay trước khi xảy ra mất gói).

**Ba giai đoạn hoạt động của TCP Reno (T3 tr.98–102):**

| Giai đoạn | Điều kiện vào | Cách tăng `cwnd` | Khi có **3 duplicate ACKs** | Khi có **Timeout** |
|---|---|---|---|---|
| **Slow Start** | Bắt đầu kết nối (`cwnd = 1 MSS`) hoặc sau Timeout | Tăng **cấp số nhân**: mỗi ACK mới `+1 MSS` $\Rightarrow$ **nhân đôi mỗi RTT** (`1 → 2 → 4 → 8...`) | `ssthresh = cwnd / 2`, `cwnd = ssthresh + 3`, chuyển sang **Fast Recovery**, phát lại gói thiếu | `ssthresh = cwnd / 2`, `cwnd = 1 MSS`, giữ ở **Slow Start**, phát lại gói thiếu |
| **Congestion Avoidance** | Từ Slow Start khi **`cwnd >= ssthresh`** *(tr.101 ghi `>=`, tr.102 ghi `>`)* hoặc từ Fast Recovery khi nhận **new ACK** | Tăng **tuyến tính**: mỗi ACK mới cộng `MSS × (MSS / cwnd)` $\Rightarrow$ **`+1 MSS` mỗi RTT** | `ssthresh = cwnd / 2`, `cwnd = ssthresh + 3`, chuyển sang **Fast Recovery**, phát lại gói thiếu | `ssthresh = cwnd / 2`, `cwnd = 1 MSS`, quay về **Slow Start**, phát lại gói thiếu |
| **Fast Recovery** | Nhận đủ **3 duplicate ACKs** từ Slow Start hoặc Congestion Avoidance | Mỗi duplicate ACK tiếp theo: `cwnd = cwnd + MSS`; khi nhận **new ACK**: đặt `cwnd = ssthresh` và sang **Congestion Avoidance** | *(Đã ở Fast Recovery; nhận thêm dup ACK thì tăng `cwnd` thêm 1 MSS)* | `ssthresh = cwnd / 2`, `cwnd = 1 MSS`, quay về **Slow Start**, phát lại gói thiếu |

> **Phân biệt nhanh trên đồ thị TCP Reno:**
> - Đồ thị tụt thẳng xuống **`cwnd = 1`** $\Rightarrow$ **Timeout** (bắt đầu lại Slow Start).
> - Đồ thị tụt xuống khoảng **một nửa** (hoặc `cwnd/2 + 3` theo slide T3 tr.100, 102) rồi tiếp tục tăng tuyến tính `+1` $\Rightarrow$ **3 duplicate ACKs** (Fast Recovery $\to$ Congestion Avoidance).

### 3.7. Sự phát triển tầng vận chuyển — QUIC & HTTP/3 (T3 tr.104–108, mức C)

- **QUIC (Quick UDP Internet Connections):** Giao thức chạy ở **tầng ứng dụng trên nền UDP**, dùng trong **HTTP/3**.
- **Đặc điểm chính:** Gom thiết lập kết nối tin cậy + mã hóa TLS vào **1 bắt tay (1 RTT)** thay vì 2 bắt tay nối tiếp (TCP + TLS); ghép nhiều luồng (stream) độc lập trên một kết nối QUIC nên **tránh lỗi nghẽn đầu hàng (no HOL blocking)** khi một luồng mất gói; vẫn dùng kiểm soát lỗi và kiểm soát tắc nghẽn chung tương tự TCP.

---

## Chương 4 — Tầng mạng (Network Layer)

Nguồn chính: [T4 — Chương 4](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%204_Tầng%20mạng.pdf), trang PDF **1–172**.

### 4.1. Tổng quan, Data Plane vs Control Plane & Mô hình dịch vụ (T4 tr.4–21)

- **Vai trò tầng mạng:** Chuyển **datagram (packet)** từ **host nguồn đến host đích** (host-to-host); chạy trên cả host và router. Đơn vị dữ liệu là **datagram/packet** (không phải segment!).
- **Forwarding (Data Plane — mức dữ liệu):** Chức năng **cục bộ trên mỗi router** (phần cứng, cỡ nanosecond), tra bảng forwarding để đẩy gói từ cổng vào sang cổng ra phù hợp.
- **Routing (Control Plane — mức điều khiển):** Chức năng **toàn mạng** (phần mềm, cỡ millisecond), tính toán đường đi nguồn–đích để tạo bảng forwarding. Có 2 cách tiếp cận: truyền thống (phân tán trên từng router) và **SDN** (tập trung logic tại bộ điều khiển từ xa).
- **Mô hình dịch vụ Internet:** **Best-effort** (nỗ lực tốt nhất) — không bảo đảm băng thông, không bảo đảm không mất gói, không bảo đảm thứ tự, không bảo đảm độ trễ.
- **Datagram network vs Virtual Circuit (VC) network (tr.14–21, mức C):** Internet là mạng **datagram** (phi kết nối ở tầng mạng, router không lưu trạng thái kết nối, định tuyến theo IP đích). Mạng VC (ATM, Frame Relay, X.25) có bước thiết lập cuộc gọi, mỗi gói mang VC ID thay đổi theo chặng và router phải lưu trạng thái kết nối.

### 4.2. Kiến trúc Router & Longest Prefix Matching `[TRỌNG TÂM CK]` (T4 tr.23–46)

- **Longest Prefix Matching (LPM — tr.27–30):** Khi tra bảng chuyển tiếp bằng địa chỉ IP đích, nếu IP đích khớp với nhiều dòng tiền tố cùng lúc, router **luôn chọn dòng có tiền tố dài nhất (nhiều bit cố định nhất)**. Dòng `Còn lại` / `0.0.0.0/0` là tuyến mặc định (default route, độ dài 0 bit) chỉ dùng khi không khớp dòng nào khác.
- **Cấu trúc router (tr.23–25, 31–45, mức C):** Gồm cổng đầu vào (Line termination → Link layer → Lookup/Forwarding), **Switching fabric** (3 kiểu: qua bộ nhớ, qua bus, qua mạng kết nối/crossbar — hỗ trợ song song cao nhất), cổng đầu ra (buffer, quản lý loại bỏ drop-tail/RED/ECN, lập lịch **FCFS/FIFO**, **Priority**, **Round Robin**, **WFQ**).
- **Head-of-the-Line (HOL) blocking (tr.37):** Xảy ra tại hàng đợi **cổng đầu vào** khi gói đứng đầu bị chặn tranh chấp cổng ra, làm kẹt các gói phía sau dù cổng ra của chúng đang rảnh.

### 4.3. Định dạng IPv4 & Phân mảnh IP `[TRỌNG TÂM CK]` (T4 tr.48–51)

- **IPv4 Header chuẩn (tr.49):** Dài **20 byte** (khi không có `options`), tổng độ dài datagram tối đa 64 KB (`16-bit length`), thường $\le 1500\text{ byte}$. Các trường quan trọng:
  - `Source IP` (32 bit) và `Destination IP` (32 bit).
  - `TTL (Time to Live)`: số hop tối đa còn lại, giảm 1 tại mỗi router; về 0 thì router hủy gói và gửi ICMP báo lỗi.
  - `Upper layer (Protocol)`: chỉ giao thức tầng trên (TCP, UDP, ICMP...).
  - `Header checksum`: kiểm tra lỗi phần **header IPv4** (tính lại tại mỗi router vì TTL thay đổi).
  - **Bộ ba phân mảnh:** `16-bit Identification (ID)` (cùng giá trị cho mọi mảnh thuộc cùng một datagram gốc), `Fragment Flag / MF` (`1` = còn mảnh sau, `0` = mảnh cuối cùng hoặc không phân mảnh), `Fragment Offset` (vị trí byte bắt đầu của phần payload mảnh này so với payload gốc, tính theo **đơn vị 8 byte**).
- **Quy tắc phân mảnh IP (tr.50–51):**
  - Xảy ra tại **router** (hoặc host gửi) khi **kích thước gói tin IP > MTU** của đường truyền kế tiếp (`CK22` C31).
  - Các mảnh chỉ được **tổng hợp lại (reassembly) tại host đích**, không tổng hợp tại router trung gian.
  - Mỗi mảnh là một IP datagram độc lập mang riêng **IP header (20 byte)**.
  - **Bắt buộc:** Phần payload của mọi mảnh **trừ mảnh cuối cùng** phải là **bội số của 8 byte** để `Offset = số byte payload đứng trước / 8` luôn là số nguyên!

### 4.4. Địa chỉ IPv4, Classful, Private IP, Subnet & CIDR `[TRỌNG TÂM CK]` (T4 tr.52–57, 65–71)

- **Địa chỉ IPv4:** Dài **32 bit** (4 octet, mỗi octet 8 bit từ `0` đến `255`), gắn với **từng interface** của host hoặc router (router có nhiều interface nên có nhiều địa chỉ IP; switch tầng 2 không cần IP để chuyển tiếp frame).
- **Cấu trúc địa chỉ:** Gồm **phần mạng (Network / Subnet prefix)** ở các bit bậc cao và **phần host** ở các bit bậc thấp.
- **Định nghĩa Subnet (tr.54–56):** Tập các interface có thể liên lạc vật lý với nhau mà **không qua router** (tách từng interface ra khỏi host/router để đếm các "đảo" mạng độc lập).
- **CIDR (`a.b.c.d/x` — tr.57):** Định tuyến liên miền không phân lớp; độ dài tiền tố mạng `x` tùy ý (`0..32`), giúp phân bổ IP linh hoạt và **tập hợp tuyến đường (route aggregation)** theo phân cấp.

**Phân lớp địa chỉ IPv4 truyền thống (Classful — bổ sung chuẩn để làm câu nhận diện lớp trong đề UIT):**

| Lớp | Bit đầu tiên | Dải Octet thứ nhất | Mặt nạ mặc định | Số bit Host mặc định | Ghi chú trong đề thi |
|---|---|---|---|---:|---|
| **A** | `0` | `1` – `126` *(thực chất `0`–`127`)* | `/8` (`255.0.0.0`) | 24 | `127.0.0.0/8` là địa chỉ **loopback** (`127.0.0.1`), không cấp cho host ngoài mạng. |
| **B** | `10` | `128` – `191` | `/16` (`255.255.0.0`) | 16 | Thường ra bài chia subnet mượn $n$ bit ở octet 3. |
| **C** | `110` | `192` – `223` | `/24` (`255.255.255.0`) | 8 | Thường ra bài chia subnet mượn $n$ bit ở octet 4. |
| **D** | `1110` | `224` – `239` | — | — | Dành cho **Multicast**. |
| **E** | `1111` | `240` – `255` | — | — | Dự phòng nghiên cứu. |

**3 dải địa chỉ IP riêng tư (Private IP — T4 tr.71, chuẩn RFC 1918):** Không được định tuyến trực tiếp trên Internet công cộng; dùng trong mạng cục bộ kết hợp với NAT:
- **`10.0.0.0/8`** (`10.0.0.0` – `10.255.255.255`)
- **`172.16.0.0/12`** (`172.16.0.0` – `172.31.255.255`) — *chú ý `172.32.0.0` đã là Public IP!*
- **`192.168.0.0/16`** (`192.168.0.0` – `192.168.255.255`)

### 4.5. DHCP `[TRỌNG TÂM CK]` (T4 tr.58–64)

- **Chức năng:** Cấp phát động cấu hình mạng cho host ("cắm là chạy"), cho phép thuê và tái sử dụng IP.
- **Tầng giao thức (BẪY KINH ĐIỂN):** Dù dạy trong Chương 4, **DHCP là giao thức tầng Ứng dụng (Application layer)**, chạy trên **UDP** (Client port **68**, Server port **67**), đóng gói qua `DHCP → UDP → IP → Ethernet` (T4 tr.61, 63; `CK22` C24; `CK-DE1` C9).
- **4 bước trao đổi (DORA — tr.59, 61):**
  1. **`DHCP Discover`** (Client $\to$ Broadcast `255.255.255.255`, src `0.0.0.0:68` $\to$ dst `:67`) — tìm DHCP server.
  2. **`DHCP Offer`** (Server $\to$ Broadcast) — đề xuất IP (`yiaddr`) và thời hạn thuê (`lifetime`).
  3. **`DHCP Request`** (Client $\to$ Broadcast) — xác nhận chọn IP từ server tương ứng.
  4. **`DHCP ACK`** (Server $\to$ Broadcast) — chính thức cấp phát.
  *(Hai bước Discover/Offer có thể bỏ qua nếu client nhớ và xin gia hạn lại IP cũ.)*
- **4 thông tin DHCP cung cấp (tr.62):** (1) **Địa chỉ IP**, (2) **Subnet Mask**, (3) **Default Gateway** (IP của first-hop router), (4) **Tên và địa chỉ IP của DNS Server**. **DHCP KHÔNG cấp địa chỉ MAC (Physical Address)** vì MAC gắn sẵn trên NIC (`CK-DE2` C15).

### 4.6. NAT (Network Address Translation) `[TRỌNG TÂM CK]` (T4 tr.70–74)

- **Mục đích:** Cho phép nhiều thiết bị trong mạng cục bộ (dùng IP private) dùng chung **một địa chỉ IPv4 công cộng (WAN IP)** khi truy cập Internet, phân biệt các phiên bằng **số hiệu cổng (port)** khác nhau.
- **Cơ chế hai chiều (tr.72–73):**
  - **Chiều đi (LAN $\to$ WAN):** Router NAT thay cặp `(IP nguồn LAN, port nguồn LAN)` thành `(IP WAN của router, port WAN mới)`, đồng thời lưu ánh xạ vào **NAT translation table**. IP/port đích không đổi.
  - **Chiều về (WAN $\to$ LAN):** Router nhận gói có đích là `(IP WAN, port WAN)`, tra bảng NAT để thay cặp địa chỉ **đích** trở lại `(IP LAN, port LAN)` rồi chuyển vào mạng cục bộ. IP/port nguồn (server ngoài) không đổi.
- **Tranh cãi kiến trúc (tr.74):** NAT can thiệp vào số port (tầng 4) tại một thiết bị tầng 3, phá vỡ nguyên tắc phân tầng và end-to-end; gây khó khăn khi máy bên ngoài muốn chủ động kết nối tới server nằm sau NAT.

### 4.7. ICMP & IPv6 (T4 tr.75–82, mức B)

- **ICMP (tr.75–76):** Truyền thông tin điều khiển và báo lỗi tầng mạng (nằm ngay trên IP, đóng gói trong IP datagram).
  - **`Ping`:** Dùng `Type 8, Code 0` (Echo Request) và `Type 0, Code 0` (Echo Reply).
  - **`Traceroute` (`tracert`):** Gửi chuỗi gói thăm dò tăng dần `TTL = 1, 2, 3...`. Router thứ $n$ giảm TTL về 0, hủy gói và trả **`ICMP Type 11, Code 0` (TTL expired)**. Khi gói tới đích (với cổng UDP không tồn tại trong mô hình slide), đích trả **`ICMP Type 3, Code 3` (Port unreachable)** để dừng.
- **IPv6 (tr.77–82):**
  - Địa chỉ dài **128 bit = 16 byte** (`CK-DE1` C7).
  - Header cố định **40 byte** để router xử lý nhanh hơn.
  - **Bỏ 3 thứ so với IPv4:** (1) Không có `header checksum`, (2) **Không phân mảnh/tổng hợp tại router trung gian** (nếu gói quá lớn, router hủy và báo lỗi về nguồn), (3) Không có trường `options` cố định trong header chính (chuyển sang `Next Header`).
  - **Chuyển đổi IPv4 $\leftrightarrow$ IPv6 bằng Đường hầm (Tunneling — tr.79–82):** Đóng gói toàn bộ IPv6 datagram làm **payload** bên trong một IPv4 datagram khi đi qua đoạn mạng chỉ hỗ trợ IPv4.

### 4.8. Thuật toán Routing & Giao thức định tuyến Internet `[TRỌNG TÂM CK]` (T4 tr.88–133)

**So sánh Link-State (Dijkstra / OSPF) và Distance Vector (Bellman-Ford / RIP):**

| Tiêu chí | **Link-State (LS)** | **Distance Vector (DV)** |
|---|---|---|
| **Thông tin đầu vào** | **Toàn cục (Global):** mọi router biết đủ đồ thị và mọi trọng số cạnh (nhờ link-state broadcast) | **Phi tập trung (Decentralized):** ban đầu chỉ biết chi phí tới hàng xóm trực tiếp, trao đổi vector khoảng cách với hàng xóm |
| **Thuật toán cốt lõi** | **Dijkstra** — lặp mở rộng tập nút đã chốt $N'$ | **Bellman-Ford:** $D_x(y) = \min_v \{ c_{x,v} + D_v(y) \}$ |
| **Giao thức tiêu biểu (Intra-AS)** | **OSPF** (chạy trực tiếp trên IP; metric linh hoạt: chi phí/băng thông/độ trễ; có xác thực; hỗ trợ phân cấp 2 cấp: area & backbone) | **RIP** (metric = **số hop**, mỗi link = 1, tối đa **15 hop**, `16` = vô cực; trao đổi mỗi 30s, timeout 180s) |
| **Độ phức tạp & hội tụ** | Độ phức tạp thuật toán $O(n^2)$ (tối ưu $O(n\log n)$), thông điệp $O(n^2)$; hội tụ nhanh nhưng có thể dao động nếu chi phí phụ thuộc tải | Hội tụ chậm hơn; **"tin tốt đi nhanh, tin xấu đi chậm"** (bài toán **đếm đến vô cực** — giảm thiểu bằng *poison reverse*) |
| **Tác động khi 1 router lỗi** | Chỉ phát sai chi phí cạnh kề; mỗi router tự tính bảng riêng | Có thể quảng bá đường đi ngắn giả tới mọi nơi (**black-holing**), lỗi lan truyền khắp mạng |

- **Định tuyến phân cấp & Hệ thống tự quản (AS — tr.120–123):** Chia Internet thành các AS để mở rộng quy mô và tách quyền quản trị.
  - **Intra-AS (nội miền):** RIP, OSPF, EIGRP, IS-IS — chú trọng **hiệu suất** (đường ngắn/chi phí thấp nhất).
  - **Inter-AS (liên miền):** **BGP (Border Gateway Protocol)** — chú trọng **chính sách** hơn hiệu suất; gồm **eBGP** (trao đổi khả năng tiếp cận giữa các AS lân cận) và **iBGP** (phân phối thông tin đó tới mọi router trong nội bộ AS) *(mức C, tr.131–133)*.

### 4.9. SDN, Quản lý mạng & Broadcast/Multicast (T4 tr.134–171, mức C)

- **SDN (tr.134–155):** Tách riêng Data plane (switch chuyển tiếp tổng quát match-plus-action theo bảng luồng) và Control plane (bộ điều khiển tập trung logic, giao tiếp với switch qua **Southbound API / OpenFlow** trên TCP và với ứng dụng điều khiển qua **Northbound API**).
- **Quản lý mạng (tr.156–165):** **SNMP** (Manager–Agent–MIB; lệnh `GetRequest`, `SetRequest`, `Response`, `Trap`) và **NETCONF/YANG** (cấu hình chủ động toàn mạng, YANG mô hình hóa dữ liệu).
- **Broadcast & Multicast routing (tr.166–170):** Broadcast đơn giản dùng flooding nhưng gây lặp/bão phát sóng $\to$ khắc phục bằng kiểm soát flooding / spanning tree; Multicast xây cây kết nối nhóm đích (source-based tree hoặc group-shared tree).

---

## Chương 5 — Tầng liên kết và Mạng cục bộ (Link Layer & LAN)

Nguồn chính: [T5 — Chương 5](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%205_Tầng%20liên%20kết.pdf), trang PDF **1–90**.

### 5.1. Dịch vụ tầng liên kết & Phát hiện/Sửa lỗi `[TRỌNG TÂM CK]` (T5 tr.4–16)

- **Vai trò:** Chuyển **frame** (đóng gói IP datagram) giữa hai nút **liền kề vật lý** qua một đường liên kết; triển khai chủ yếu trong **NIC (card mạng)** kết hợp phần cứng và phần mềm.
- **Song công (Full-duplex) vs Bán song công (Half-duplex — tr.8):** Full-duplex cho phép cả hai đầu truyền **đồng thời**; Half-duplex cả hai đều truyền được nhưng **không cùng lúc** (`CK-C1` C38).

**So sánh các kỹ thuật phát hiện và sửa lỗi (T5 tr.12–16):**

| Kỹ thuật | Khả năng phát hiện / sửa lỗi | Ghi chú trọng tâm |
|---|---|---|
| **Parity bit đơn (1D)** | Chỉ **phát hiện** lỗi bit đơn (hoặc số lẻ bit lỗi) | Không xác định được vị trí để sửa; bỏ lọt khi số bit lỗi là chẵn. |
| **Parity bit hai chiều (2D)** `[TRỌNG TÂM CK]` | **Phát hiện VÀ sửa** được **1 bit lỗi đơn** | Giao điểm của **hàng sai parity** và **cột sai parity** chính là tọa độ bit lỗi (`CK-DE1` C6, C21; `CK-DE2` C40). |
| **Internet Checksum** | Chỉ **phát hiện** lỗi (không sửa) | Cộng bù 1 theo từ 16-bit (đã học ở Ch3; `CK-DE1` C23). |
| **CRC (Cyclic Redundancy Check)** `[TRỌNG TÂM CK]` | **Phát hiện** lỗi rất mạnh (dùng trong Ethernet, Wi-Fi), không tự sửa | $G$ dài **$r + 1$ bit**, thêm $r$ bit kiểm tra $R = \text{remainder}[D \cdot 2^r / G]$ theo chia modulo 2 (XOR). Bên nhận chia $\langle D, R \rangle$ cho $G$: dư `0` = không phát hiện lỗi. Phát hiện mọi cụm lỗi $< r + 1$ bit (`CK22` C25–26; `CK-DE1` C36; `CK-DE2` C34). |

### 5.2. Các giao thức đa truy cập (MAC) `[TRỌNG TÂM CK]` (T5 tr.18–39)

Ba lớp giao thức chia sẻ kênh broadcast dùng chung:

1. **Phân hoạch kênh (Channel Partitioning):** Chia tĩnh theo thời gian (**TDMA**), tần số (**FDMA**) hoặc mã (**CDMA** — *bổ sung tên đầy đủ:* Code Division Multiple Access, T5 tr.21, 39 chỉ nhắc *"mã"*). Công bằng khi tải cao, nhưng lãng phí khe/tần số khi một số nút không truyền.
2. **Truy cập ngẫu nhiên (Random Access):** Cho truyền hết băng thông $R$, chấp nhận đụng độ và khôi phục bằng truyền lại.
   - **Slotted ALOHA (tr.25–27):** Đồng bộ khe thời gian bằng 1 frame; chỉ bắt đầu truyền ở đầu slot; hiệu suất cực đại **$1/e \approx 37\%$**.
   - **Pure (Unslotted) ALOHA (tr.28):** **Không đồng bộ thời gian**, có frame là gửi ngay $\Rightarrow$ khoảng dễ đụng độ rộng gấp đôi $[t_0 - 1, t_0 + 1]$ $\Rightarrow$ hiệu suất cực đại chỉ **$1/(2e) \approx 18\%$** (`CK22` C6).
   - **CSMA (tr.29–30):** Nghe kênh trước khi gửi (*listen before transmit*), vẫn có thể đụng độ do **độ trễ lan truyền ($t_{\text{prop}}$)** khi 2 nút ở xa chưa nghe thấy nhau.
   - **CSMA/CD (dùng trong Ethernet có dây — tr.31–33):** Vừa gửi vừa nghe; phát hiện đụng độ thì **hủy ngay việc truyền**, phát **tín hiệu tắc nghẽn (jam signal)** rồi chờ ngẫu nhiên theo **Binary Exponential Backoff** (`K` chọn ngẫu nhiên trong $\{0, 1, \dots, 2^m - 1\}$, đợi $K \times 512$ bit-time, sau đó quay lại nghe kênh) (`CK-DE1` C24; `CK-DE2` C4, C7; `CK-C1` C2).
   - **CSMA/CA (tr.39):** Dùng trong **Wi-Fi (802.11)** vì môi trường không dây khó phát hiện đụng độ khi đang phát.
3. **Luân phiên (Taking Turns — tr.34–36):** Thăm dò tập trung (*Polling*) và truyền thẻ bài (*Token passing* — Token Ring, FDDI, Bluetooth). Nhược điểm: overhead điều khiển và điểm lỗi duy nhất (bộ điều khiển / thẻ bài).

### 5.3. Địa chỉ MAC, ARP & Đóng gói qua Router vs Switch `[TRỌNG TÂM CK]` (T5 tr.41–53)

- **Địa chỉ MAC (địa chỉ LAN / địa chỉ vật lý / địa chỉ Ethernet):** Dài **48 bit = 6 byte** (12 ký tự hex, VD `1A-2F-BB-76-09-AD`), không gian $2^{48}$ địa chỉ, ghi trong ROM của NIC do IEEE phân bổ; dùng cục bộ trong **cùng một mạng con (LAN)**. Khác IP ở chỗ MAC phẳng (mang tính di động như số CCCD), còn IP phân cấp (như địa chỉ nhà).
- **ARP (Address Resolution Protocol — tr.44–47):** Phân giải **IP $\to$ MAC** của một nút nằm **trong cùng mạng LAN** (`CK-DE1` C3).
  - Bảng ARP lưu `<IP, MAC, TTL>` (TTL thường ~20 phút).
  - **ARP Request:** Gửi **broadcast tầng 2** với MAC đích **`FF-FF-FF-FF-FF-FF`** (`CK-DE2` C35) $\Rightarrow$ Switch chuyển tiếp ra **tất cả các cổng trừ cổng nhận vào** (`CK-DE1` C37).
  - **ARP Reply:** Nút có IP trùng khớp gửi **unicast** trực tiếp về MAC của nút hỏi.
  - **Trường hợp gửi tới host KHÁC mạng con:** Host nguồn **KHÔNG** dùng ARP để hỏi MAC của host đích xa, mà dùng ARP hỏi MAC của **Default Gateway (cổng router gần nhất)**!
- **Quy tắc bất biến khi truy vết MAC và IP trên đường đi `[TRỌNG TÂM CK]` (tr.48–53):**
  - **Qua Switch (tầng 2):** Switch chỉ đọc MAC đích để chuyển tiếp, **KHÔNG sửa** MAC nguồn, MAC đích, IP nguồn, IP đích.
  - **Qua Router (tầng 3, không NAT):**
    - **`IP nguồn` và `IP đích`:** **GIỮ NGUYÊN** là IP của host nguồn ban đầu và host đích cuối cùng suốt hành trình!
    - **`MAC nguồn` và `MAC đích`:** **THAY ĐỔI Ở TỪNG CHẶNG (hop-by-hop)** — tại mỗi đoạn liên kết, `MAC nguồn` = MAC của cổng vừa phát frame (host nguồn hoặc cổng ra của router), `MAC đích` = MAC của cổng nhận kế tiếp trên đoạn đó (cổng vào của router hoặc host đích).

### 5.4. Ethernet, Switch tự học & Miền đụng độ / Quảng bá `[TRỌNG TÂM CK]` (T5 tr.55–73)

- **Ethernet Frame (tr.57–59):** Gồm `Preamble (8B)` | `MAC đích (6B)` | `MAC nguồn (6B)` | `Type (2B)` | `Data/Payload` | `CRC (4B)`. Ethernet là dịch vụ **không kết nối** và **không tin cậy** (không gửi ACK/NAK; nếu kiểm tra CRC thấy lỗi thì **hủy bỏ frame** — `CK22` C38).
- **Switch Ethernet tự học (tr.62–71):** Thiết bị tầng 2, trong suốt, cắm là chạy (*plug-and-play*).
  - **Học (Learning):** Mỗi khi nhận 1 frame ở cổng $p$, Switch luôn ghi/cập nhật cặp **`(MAC nguồn, cổng p, TTL)`** vào bảng chuyển tiếp (`CK-DE2` C3). *Không bao giờ học từ MAC đích!*
  - **Chuyển tiếp / Lọc (Forwarding / Filtering):** Tra **MAC đích** trong bảng:
    1. **Chưa có** trong bảng (hoặc là MAC broadcast `FF-FF-FF-FF-FF-FF`) $\Rightarrow$ **Flood** ra tất cả các cổng **trừ cổng nhận vào**.
    2. **Đã có** và cổng đích **khác** cổng nhận vào $\Rightarrow$ **Chuyển tiếp chọn lọc** chỉ ra đúng cổng đích đó.
    3. **Đã có** và cổng đích **trùng** cổng nhận vào (nguồn và đích cùng nhánh) $\Rightarrow$ **Lọc bỏ (drop)** frame.

**So sánh Hub / Repeater — Switch / Bridge — Router & Quy tắc đếm Domain `[TRỌNG TÂM CK]`** *(bổ sung chuẩn phân tầng 1–3 cho phần T5 chỉ nhắc ngắn về miền xung đột/quảng bá tại tr.56, 63, 75, phục vụ trực tiếp `CK-DE1` C14; `CK-C1` C1, C7, C17, C22)*:

| Thiết bị | Tầng làm việc | Chia Collision Domain (Vùng đụng độ)? | Chia Broadcast Domain (Vùng quảng bá)? | Ghi chú quan trọng |
|---|---|---|---|---|
| **Hub / Repeater** | Tầng 1 (Physical) | **KHÔNG** (tất cả cổng chung 1 CD) | **KHÔNG** (tất cả cổng chung 1 BD) | Khuếch đại/lặp tín hiệu ra mọi cổng; dễ gây xung đột. |
| **Switch / Bridge** | Tầng 2 (Data Link) | **CÓ** (mỗi cổng/liên kết là 1 CD riêng) | **KHÔNG** (mặc định toàn bộ Switch chung 1 BD, trừ khi chia VLAN) | Dùng bảng MAC; không cần IP để chuyển tiếp frame; cho phép truyền full-duplex không xung đột. |
| **Router** | Tầng 3 (Network) | **CÓ** (mỗi cổng là 1 CD riêng) | **CÓ** (mỗi cổng là 1 BD / 1 mạng con riêng) | Chặn gói broadcast tầng 2 (`FF-FF-FF-FF-FF-FF`); mỗi cổng có 1 IP và 1 MAC riêng. |

- **VLAN (T5 tr.75–80, mức B–C):** Chia một switch vật lý thành nhiều LAN ảo độc lập để **tách miền quảng bá** và cách ly lưu lượng. Giao tiếp giữa các VLAN khác nhau cần **Router** (định tuyến tầng 3). Cổng nối nhiều switch mang nhiều VLAN gọi là **Trunk port**, dùng chuẩn **IEEE 802.1Q** chèn thẻ 4 byte (TPID `0x8100` + 12-bit VLAN ID + 3-bit ưu tiên) rồi tính lại CRC.
- **Kịch bản tổng hợp truy cập `www.google.com` (T5 tr.82–89, mức B):** Thứ tự chuẩn khi máy mới cắm vào LAN: **1. DHCP** (lấy IP, Subnet mask, Default Gateway, DNS server) $\to$ **2. ARP** (tìm MAC của Default Gateway) $\to$ **3. DNS** (UDP gửi qua router để tìm IP web server) $\to$ **4. TCP 3-way handshake** (`SYN → SYNACK → ACK`) $\to$ **5. HTTP GET / Response**.

---

## Phần bổ trợ: Lệnh mạng thực hành hay gặp trong đề Cuối kỳ

*(Bổ sung thực hành đối chiếu từ `CK-DE1` C19, C25; `CK-DE2` C10; `CK-C1` C3, C12 — không in chi tiết trên slide lý thuyết nhưng xuất hiện đều trong đề thi)*

| Lệnh | Hệ điều hành | Công dụng chính cần nhận diện | Điểm hay hỏi trong đề |
|---|---|---|---|
| **`ipconfig`** / **`ifconfig`** | Windows / Linux | Xem thông tin cấu hình địa chỉ IP, Subnet Mask, Default Gateway, DNS, **Physical Address (MAC)** | Trong `ipconfig /all`, `Physical Address` là MAC 6 byte (`B8-2A-72-B4-CF-25`), đừng nhầm với `DHCPv6 Client DUID` dài hơn hoặc `IPv6 Link-local` (`fe80::...`) (`CK-DE2` C10). |
| **`ping`** | Windows / Linux | Kiểm tra kết nối giữa hai host (dùng ICMP Echo Request/Reply) | Đo RTT và kiểm tra đích có phản hồi hay không (`CK-DE1` C19). |
| **`tracert`** / **`traceroute`** | Windows / Linux | Liệt kê danh sách các router (hop) dọc đường đi từ nguồn tới đích | Hoạt động dựa trên tăng dần `TTL` và nhận `ICMP Type 11` (`CK-DE1` C19). |
| **`arp`** (VD `arp -a`) | Windows / Linux | Hiển thị/quản lý bảng ánh xạ giữa địa chỉ IP và địa chỉ MAC trong mạng LAN | Chỉ lưu các IP nằm cùng mạng con (kể cả Default Gateway) (`CK-DE1` C19). |
| **`route print`** / **`route add`** | Windows / Linux | Xem hoặc thêm tuyến vào bảng định tuyến trên máy | Trong `route print`: cột **`Interface`** (hoặc dòng mask `255.255.255.255` với Gateway `127.0.0.1`) cho biết **IP của chính máy đó**; dòng `0.0.0.0 / 0.0.0.0` cho biết **Default Gateway** (`CK-DE1` C25). Trong `route add -net <mạng đích> netmask <mask> gw <IP cổng kế tiếp>`, `gw` phải là IP nằm **cùng mạng con** với router đang cấu hình (`CK-C1` C12). |

---

## Bẫy đề thi & Điểm dễ nhầm lẫn (Cuối kỳ)

Tổng hợp trực tiếp các lỗi khiến sinh viên mất điểm nhiều nhất khi đối chiếu 4 đề CK:

### 1. Bẫy TCP Điều khiển tắc nghẽn (Ch3-CK)
1. **Nhầm `cwnd` và `rwnd`:** `cwnd` do bên gửi ước lượng theo tình trạng mạng; `rwnd` do bên nhận quảng bá theo bộ đệm trống. Lượng gửi tối đa luôn là **`min(rwnd, cwnd)`**, không lấy giá trị lớn hơn và không cộng hai giá trị.
2. **Đếm sai mốc `ssthresh`:** `ssthresh` chỉ thay đổi **khi xảy ra sự kiện mất gói** (timeout hoặc 3 duplicate ACKs), bằng **một nửa `cwnd` ngay trước sự kiện mất đó** — không đổi trong suốt giai đoạn tăng sau đó cho đến lần mất gói tiếp theo.
3. **Nhầm chuyển trạng thái FSM:** Từ Congestion Avoidance nhận `new ACK` thì **vẫn ở Congestion Avoidance** (chỉ tăng tuyến tính), **không** nhảy sang Fast Recovery (`CK22` C37). Fast Recovery chỉ vào khi nhận **3 duplicate ACKs**.
4. **Đọc nhầm mốc RTT của 3 duplicate ACKs:** Kiểm tra xem đề hỏi mốc đỉnh $t = k$ (ngay trước khi tụt) hay mốc $t = k + 1$ (tại điểm vừa tụt xuống `cwnd/2 + 3`) để đối chiếu với 4 phương án (`CK-DE1` C28 dùng $k = 26$, `CK-DE2` C26 dùng $k + 1 = 13$).
5. **Đếm sai "Segment thứ $N$ gửi ở RTT thứ mấy":** Phải **cộng dồn** số segment gửi trong mỗi RTT từ `RTT = 1` trở đi (đọc đúng chiều cao `cwnd` trên đồ thị ở từng RTT!), không đọc nhầm trực tiếp giá trị trục tung hay trục hoành (`CK-DE2` C28).

### 2. Bẫy Chia Subnet & Địa chỉ IPv4 (Ch4)
6. **Quên trừ 2 khi tính số host sử dụng được:** Mỗi subnet có $h$ bit host chứa tối đa $2^h$ địa chỉ nhưng chỉ cấp được **$2^h - 2$ host** (trừ địa chỉ mạng đầu tiên và broadcast cuối cùng). Đặc biệt:
   - Mạng `/24` chỉ chứa tối đa **254 host**, **KHÔNG đủ** cho 255 host (`CK-DE2` C13, C14; `CK-C1` C31)!
   - Chia `/24` thành 8 subnet `/27` thì mỗi subnet có **30 host**, không phải 32 (`CK-DE1` C11).
7. **Nhầm địa chỉ có `.0` ở octet cuối luôn là Network ID:** Sai hoàn toàn với prefix ngắn hơn `/24`! Ví dụ mạng `143.169.64.0/19` có dải `143.169.64.0` – `143.169.95.255`, nên **`143.169.95.0/19` là địa chỉ host hoàn toàn hợp lệ** (vì 13 bit host là `11111 00000000`, không toàn 0 và không toàn 1 — `CK-DE1` C17)!
8. **Nhầm dải IP Private `172.16.0.0/12`:** Dải private chỉ chạy từ **`172.16.x.x` đến `172.31.x.x`**. Các địa chỉ như `172.32.0.0/16` đã là **Public IP** (`CK-DE2` C14).
9. **Đếm sai số IP trên sơ đồ mạng:** Quên đếm **các cổng (interface) của Router** (mỗi cổng nối 1 subnet cần 1 IP) hoặc **đếm nhầm Switch** (Switch tầng 2 không cần IP để chuyển tiếp frame — `CK-DE2` C39). Khi chọn khối IP tổng cho sơ đồ nhiều router (`CK-DE2` C13), phải tính cả đường nối giữa các router và cộng thêm 1 IP cho cổng router trong mỗi LAN!
10. **Chọn sai giữa Network ID và Host IP làm Default Gateway:** Default Gateway của một PC phải là **địa chỉ host hợp lệ nằm cùng subnet** với PC đó — không được là địa chỉ mạng (`.144` ở `/28`) hay địa chỉ broadcast (`.159` ở `/28` — `CK-DE2` C1).

### 3. Bẫy Phân mảnh IP, DHCP, NAT & Định tuyến (Ch4)
11. **Quên điều kiện payload mỗi mảnh đầu/giữa phải chia hết cho 8:** Với `MTU = 2000 B` và IP header `20 B`, payload tối đa lý thuyết là `1980 B`, nhưng `1980` **không chia hết cho 8**! Phải làm tròn xuống bội số lớn nhất của 8 là **`1976 B`**! Do đó datagram `6000 B` (payload `5980 B`) cần tới **4 mảnh** ($3 \times 1976 = 5928 < 5980$), khiến mảnh thứ 3 vẫn có **`Flag = 1`** (`CK-DE1` C27)!
12. **Nhầm `length` của mảnh cuối cùng thành `MTU` trong bài toán phân mảnh ngược:** Trong bài cho mảnh thứ 3 có `length = 1260, flag = 0, offset = 370`, mảnh cuối thường nhỏ hơn MTU! Phải tính MTU từ **`offset × 8 / (số mảnh trước đó) + 20`** ($370 \times 8 / 2 + 20 = 1500\text{ B}$), và tính tổng payload gốc bằng **`offset × 8 + (length_cuối − 20)`** (đừng quên trừ 20B header của mảnh cuối! — `CK22` C29–30; `CK-DE2` C32–33).
13. **Tưởng DHCP thuộc tầng Network:** DHCP dạy trong Chương 4 nhưng nằm ở **tầng Application** (chạy trên UDP port 67/68). Ngoài ra, DHCP không cấp địa chỉ MAC.
14. **Học tủ đáp án bảng NAT:** Đề `CK22` C9 dùng lại đúng hình của `CK-DE1` C18 nhưng **đổi dòng bảng NAT** (`5002` từ `10.0.0.3` sang `10.0.0.1`). Luôn tra trực tiếp `(IP WAN, port WAN)` ở gói trả về với từng dòng trong bảng.
15. **Lẫn lộn giữa RIP và OSPF trên cùng một đồ thị:** Trên cùng đồ thị có trọng số cạnh (`CK22` C17–18), **OSPF** chọn đường có **tổng trọng số nhỏ nhất** (Dijkstra), còn **RIP** coi mọi cạnh đều bằng 1 và chọn đường **ít số hop nhất**!
16. **Ghi nhầm bảng forwarding Dijkstra:** Cột `Link` trong bảng forwarding tại nút `u` là **cạnh đi bước đầu tiên xuất phát từ `u`** (VD `(u, x)`), **KHÔNG phải** nút liền trước `p(v)` của đích cuối cùng (`CK-DE1` C34; `CK-DE2` C25).

### 4. Bẫy Tầng liên kết: Lỗi, CSMA/CD, Switch & MAC/IP (Ch5)
17. **Đếm sai chỉ số hàng/cột Parity 2D hoặc nhầm chẵn/lẻ:** Luôn kiểm tra trước xem bảng dùng **even parity (tổng bit 1 là chẵn)** hay **odd parity** bằng cách đếm thử 2–3 hàng/cột đầu; hàng 1 tính từ trên xuống, cột 1 tính từ trái sang (không tính cột parity cuối vào dữ liệu khi gọi tọa độ trừ khi chính bit parity lỗi).
18. **Quên thêm $r$ số `0` vào cuối $D$ khi tính CRC (hoặc đếm sai $r$):** Nếu $G$ có độ dài $k$ bit thì $r = k - 1$ (VD $G = 1001$ dài 4 bit $\Rightarrow r = 3$, thêm **3 số `0`** vào cuối $D$ trước khi chia XOR). Khi bên nhận kiểm tra chuỗi $\langle D, R \rangle$ đã nhận thì **KHÔNG** thêm `0` nữa mà chia thẳng cho $G$!
19. **Nghĩ Switch học cả MAC đích, hoặc quên Switch lọc frame nội bộ:** Switch **CHỈ học từ MAC nguồn**; khi Switch 1 đã biết đích nằm cùng nhánh/trên chính Switch 1, nó sẽ **chuyển tiếp nội bộ và KHÔNG đẩy frame sang Switch 2**, nên bảng MAC của Switch 2 hoàn toàn không cập nhật gì (`CK-DE2` C21)!
20. **Nhầm thay đổi MAC/IP giữa Router và Switch:**
    - Qua **Switch**: cả IP lẫn MAC đều giữ nguyên (`CK22` C34; `CK-DE1` C38).
    - Qua **Router**: IP giữ nguyên từ đầu đến cuối; MAC đổi ở mỗi chặng (cẩn thận chiều phản hồi B $\to$ A: khi A nhận frame từ Router, **MAC nguồn là cổng phía A của Router**, không phải MAC của B! — `CK-DE2` C38).
21. **Đếm sai Broadcast Domain & Collision Domain:** Mỗi cổng nối dây của **Switch** tách thành 1 Collision Domain riêng nhưng **gom chung** thành 1 Broadcast Domain; **Router** tách **cả hai** (mỗi đoạn nối giữa 2 router là 1 BD và 1 CD riêng!).

---

## Nguồn bổ sung làm rõ (không thay nguồn slide chính)

Các mục dưới đây được đối chiếu từ chuẩn chính thống để làm rõ phần đề có hỏi nhưng slide T3/T4/T5 không trình bày chi tiết:
- **Ràng buộc cửa sổ gửi TCP $\min(\text{cwnd}, \text{rwnd})$:** Chuẩn TCP / Kurose & Ross (kết hợp `rwnd` tại T3 tr.88–89 với `cwnd` tại T3 tr.97–98; hỏi trực tiếp ở `CK-DE2` C18).
- **Phân lớp địa chỉ IPv4 (Class A/B/C/D/E) & Loopback `127.0.0.0/8`:** [RFC 791](https://www.rfc-editor.org/rfc/rfc791) & [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122).
- **3 dải Private IP (`10/8`, `172.16/12`, `192.168/16`):** [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918) (đã nhắc ngắn gọn tại T4 tr.71).
- **Quy tắc đếm subnet hiện đại $2^n$ (CIDR/subnet-zero) so với quy ước cũ $2^n - 2$:** [RFC 1878](https://www.rfc-editor.org/rfc/rfc1878).
- **So sánh thiết bị Hub/Repeater/Bridge/Switch/Router & quy tắc đếm Collision/Broadcast Domain (và tên đầy đủ CDMA):** Bổ sung theo kiến thức chuẩn mạng LAN/OSI để giải `CK-DE1` C14 và `CK-C1` C1, C7, C17, C22, C24 (slide T5 chỉ nhắc Switch/Router và khái niệm miền xung đột/quảng bá ở tr.56, 63, 73, 75).
- **Công dụng các lệnh hệ thống (`ipconfig`, `ping`, `tracert`, `arp`, `route`):** tài liệu chuẩn công cụ mạng Windows/Linux phục vụ trực tiếp các câu thực hành trong `CK-DE1`, `CK-DE2`, `CK-C1`.

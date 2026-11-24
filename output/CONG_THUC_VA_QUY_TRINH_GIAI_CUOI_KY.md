# Hệ thống công thức & Quy trình giải bài tập chuẩn Cuối kỳ — NMMMT (IT005)

Tài liệu tổng hợp toàn bộ **công thức có điều kiện** và **11 quy trình giải từng bước (step-by-step)** không nhảy bước cho mọi dạng bài tính toán/phân tích xuất hiện trong 4 đề Cuối kỳ (`CK22`, `CK-DE1`, `CK-DE2`, `CK-C1`). Mọi ví dụ mẫu dưới đây đều là **ví dụ tự soạn** đã được kiểm chứng bằng phép tính độc lập; số trang dẫn về nguồn lý thuyết gốc [T3](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%203_Tầng%20vận%20chuyển.pdf), [T4](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%204_Tầng%20mạng.pdf), [T5](../Lý%20thuyết/%5BBHT%20CNPM%5D%20NMMMT_Chương%205_Tầng%20liên%20kết.pdf).

---

## 0. Bảng tổng hợp công thức Cuối kỳ (có điều kiện áp dụng)

| STT | Chủ đề | Công thức chuẩn | Điều kiện & lưu ý bẫy |
|---:|---|---|---|
| 1 | **Cửa sổ gửi hiệu dụng TCP** | $\text{LastByteSent} - \text{LastByteAcked} \le \min(\text{cwnd}, \text{rwnd})$ | Luôn lấy giá trị **nhỏ hơn** giữa `cwnd` và `rwnd` (T3 tr.88–89 `rwnd`, tr.97–98 `cwnd` + bổ sung chuẩn TCP/Kurose–Ross). |
| 2 | **TCP Reno — Slow Start** | $\text{cwnd}(t) = 2 \cdot \text{cwnd}(t-1)$ | Mỗi RTT tăng gấp đôi (mỗi ACK mới `+1 MSS`) đến khi $\text{cwnd} \ge \text{ssthresh}$ (T3 tr.98, 100). |
| 3 | **TCP Reno — Congestion Avoidance** | $\text{cwnd}(t) = \text{cwnd}(t-1) + 1\text{ MSS}$ | Tăng tuyến tính `+1 MSS` mỗi RTT (mỗi ACK mới `+ MSS·(MSS/cwnd)`) (T3 tr.100, 102). |
| 4 | **TCP Reno — Khi có Timeout** | $\text{ssthresh}_{\text{mới}} = \lfloor \text{cwnd}/2 \rfloor$, $\text{cwnd}_{\text{mới}} = 1\text{ MSS}$ | Chuyển ngay về **Slow Start** (T3 tr.100–102). |
| 5 | **TCP Reno — Khi có 3 duplicate ACKs** | $\text{ssthresh}_{\text{mới}} = \lfloor \text{cwnd}/2 \rfloor$, $\text{cwnd}_{\text{mới}} = \text{ssthresh}_{\text{mới}} + 3$ *(theo T3 tr.100, 102)* | Vào **Fast Recovery**; khi có new ACK đặt `cwnd = ssthresh` rồi sang Congestion Avoidance. |
| 6 | **Số subnet & số host CIDR** | Số subnet $= 2^{n_{\text{mượn}}}$ *(CIDR)*; Số host dùng được $= 2^h - 2$ với $h = 32 - x$ | Trừ 2 vì bỏ **Network ID** (host toàn 0) và **Broadcast** (host toàn 1). Quy ước classful rất cũ dùng $2^{n}-2$ subnet. |
| 7 | **Bước nhảy Subnet (Block Size)** | $\Delta = 256 - M_{\text{biến thiên}} = 2^{8 - k}$ | $M_{\text{biến thiên}}$ là octet khác `255` và khác `0` của Subnet Mask ($k$ là số bit 1 trong octet đó). |
| 8 | **Phân mảnh IP — Payload tối đa/mảnh** | $P_{\max} = \lfloor (\text{MTU} - H_{\text{IP}}) / 8 \rfloor \times 8$ | $H_{\text{IP}} = 20\text{ byte}$ (chuẩn). Mọi mảnh đầu/giữa **bắt buộc** có payload chia hết cho 8 (T4 tr.51). |
| 9 | **Phân mảnh IP — Fragment Offset** | $\text{Offset}_i = \dfrac{\sum \text{Payload các mảnh trước mảnh } i}{8}$ | Mảnh đầu tiên luôn có `Offset = 0`; mảnh cuối có `MF = 0`, các mảnh trước có `MF = 1`. |
| 10 | **Phân mảnh IP ngược (từ mảnh cuối thứ $m$)** | $P_{\text{mỗi mảnh trước}} = \dfrac{\text{Offset}_m \times 8}{m - 1}$; $\text{MTU} = P_{\text{mỗi mảnh trước}} + H_{\text{IP}}$; $P_{\text{gốc}} = \text{Offset}_m \times 8 + (\text{Length}_m - H_{\text{IP}})$ | Áp dụng khi $m-1$ mảnh đầu đều đạt kích thước tối đa bằng nhau và `MF = 0` ở mảnh $m$. |
| 11 | **Dijkstra (Link-State)** | $D(v) = \min\big(D(v),\; D(w) + c_{w,v}\big)$ | Cập nhật cho mọi đỉnh $v$ kề $w$ và **chưa thuộc $N'$** (T4 tr.92). |
| 12 | **Bellman-Ford (Distance Vector)** | $D_x(y) = \min_v \big\{ c_{x,v} + D_v(y) \big\}$ | Lấy min qua mọi láng giềng trực tiếp $v$ của $x$ (T4 tr.98). |
| 13 | **CRC (Mã kiểm tra vòng)** | $R = \text{remainder}_{\text{mod } 2}\!\left[\dfrac{D \cdot 2^r}{G}\right]$, khung gửi $\langle D, R \rangle = D \cdot 2^r \oplus R$ | Độ dài $G$ là **$r + 1$ bit** $\Rightarrow$ dịch trái $D$ đúng **$r$ bit 0** rồi chia XOR. Phát hiện mọi cụm lỗi $< r + 1$ bit (T5 tr.15–16). |
| 14 | **Hiệu suất đa truy cập** | Slotted ALOHA: $1/e \approx 37\%$; Pure ALOHA: $1/(2e) \approx 18\%$; CSMA/CD: $\dfrac{1}{1 + 5\,t_{\text{prop}}/t_{\text{trans}}}$ | T5 tr.27–28, 33. |
| 15 | **CSMA/CD Binary Exponential Backoff** | Sau lần đụng độ thứ $m$: chọn ngẫu nhiên $K \in \{0, 1, \dots, 2^m - 1\}$, đợi $K \times 512 \text{ bit-time}$ | Trong Ethernet chuẩn, $m$ bị giới hạn trần $10$ khi tính $2^{\min(m,10)}-1$ (T5 tr.32 nêu dạng tổng quát $2^m - 1$). |

---

## Quy trình 1: Đọc đồ thị điều khiển tắc nghẽn TCP Reno `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T3 tr.96–102. Áp dụng cho các dạng `CK-DE1` C28–30, `CK-DE2` C26–28.*

### Các bước thực hiện (không nhảy bước)
1. **Bước 1 — Đọc bảng tọa độ `(RTT, cwnd)` trên đồ thị:** Ghi rõ giá trị `cwnd` (trục tung, đơn vị segment) tại các mốc chuyển đổi chính của trục hoành `t = 1, 2, 3...` (đơn vị RTT).
2. **Bước 2 — Phân loại sự kiện mất gói ở mỗi đoạn đồ thị tụt xuống:**
   - Tụt thẳng xuống **`cwnd = 1`** $\Rightarrow$ **Timeout**.
   - Tụt xuống **nửa đỉnh** (hoặc `đỉnh/2 + 3` theo quy ước đồ thị rút gọn của T3 tr.100 và đề UIT) rồi tăng tuyến tính `+1` ngay từ mức đó $\Rightarrow$ **3 duplicate ACKs** *(lưu ý: đồ thị rút gọn đề UIT không vẽ thêm bước hạ từ `ssthresh + 3` về `ssthresh` khi có `new ACK` như FSM đầy đủ ở T3 tr.102)*.
   - *Lưu ý mốc thời gian:* Nếu đồ thị tụt từ đỉnh ở `t = k` sang giá trị mới ở `t = k + 1`, ghi nhận cả hai mốc `k` và `k + 1` để đối chiếu quy ước của đề (xem lưu ý trong [LO_TRINH_ON_NMMMT_CUOI_KY.md](LO_TRINH_ON_NMMMT_CUOI_KY.md)).
3. **Bước 3 — Xác định `ssthresh` tại thời điểm $t$ bất kỳ:**
   - Tìm **sự kiện mất gói gần nhất đứng trước $t$**.
   - Lấy giá trị **`cwnd` tại đỉnh ngay trước khi tụt** chia đôi (lấy phần nguyên): $\text{ssthresh} = \lfloor \text{cwnd}_{\text{đỉnh}} / 2 \rfloor$.
   - Nếu trước $t$ chưa có sự kiện mất gói nào, đọc giá trị `cwnd` nơi đồ thị chuyển từ tăng gấp đôi sang tăng `+1` (đó là `ssthresh` ban đầu).
4. **Bước 4 — Xác định các khoảng Slow Start và Congestion Avoidance:**
   - Đoạn nào `cwnd` tăng gấp đôi mỗi RTT (`1 → 2 → 4 → 8...`) đến chạm `ssthresh` $\Rightarrow$ **Slow Start**.
   - Đoạn nào `cwnd` tăng đều `+1` mỗi RTT (đường thẳng dốc đều) $\Rightarrow$ **Congestion Avoidance**.
5. **Bước 5 — Tìm "Segment thứ $N$ được gửi tại RTT thứ mấy":**
   - Lập bảng **cộng dồn** số segment gửi theo từng RTT: $\text{Tổng}(t) = \sum_{i=1}^{t} \text{cwnd}(i)$.
   - Segment thứ $N$ thuộc RTT $t$ khi $\text{Tổng}(t-1) < N \le \text{Tổng}(t)$.

### Ví dụ mẫu (tự soạn)
Cho chuỗi giá trị `cwnd` (segment) theo RTT của TCP Reno:
- `t = 1..4`: `1, 2, 4, 8`
- `t = 5..10`: `9, 10, 11, 12, 13, 14`
- `t = 11..17`: `10, 11, 12, 13, 14, 15, 16`
- `t = 18..21`: `1, 2, 4, 8`
- `t = 22..24`: `9, 10, 11`

**Giải từng bước:**
1. **Phân loại sự kiện mất gói:**
   - Giữa `t = 10` (`cwnd = 14`) và `t = 11` (`cwnd = 10`): `10 = 14/2 + 3` (không tụt về 1) $\Rightarrow$ **3 duplicate ACKs**; $\text{ssthresh}_{\text{mới}} = 14 / 2 = 7$.
   - Giữa `t = 17` (`cwnd = 16`) và `t = 18` (`cwnd = 1`): tụt thẳng về 1 $\Rightarrow$ **Timeout**; $\text{ssthresh}_{\text{mới}} = 16 / 2 = 8$.
2. **Tính `ssthresh`:** Tại `t = 15` (sau lần 3 dup ACKs, trước Timeout) $\Rightarrow \text{ssthresh} = 7$. Tại `t = 20` (sau Timeout ở `t = 17`) $\Rightarrow \text{ssthresh} = 8$.
3. **Các khoảng Slow Start:** `t = 1–4` (`1→2→4→8`, ban đầu `ssthresh = 8`) và `t = 18–21` (`1→2→4→8`).
4. **Hỏi: Segment thứ 40 được gửi tại RTT thứ mấy?**
   - `t=1`: `1` (tổng `1`) | `t=2`: `2` (tổng `3`) | `t=3`: `4` (tổng `7`) | `t=4`: `8` (tổng `15`) | `t=5`: `9` (tổng `24`) | `t=6`: `10` (tổng `34`) | `t=7`: `11` (tổng `45`).
   - Vì $34 < 40 \le 45$ $\Rightarrow$ Segment thứ 40 được gửi tại **RTT thứ 7**.

---

## Quy trình 2: Tính Subnet, Network ID, Broadcast & Kiểm tra cùng Subnet `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T4 tr.52–57. Áp dụng cho `CK22` C2, C4, C8, C10, C32, C35; `CK-DE1` C1–2, C4, C17, C26; `CK-DE2` C1, C5; `CK-C1` C4, C16, C21.*

### Bảng tra nhanh Mặt nạ — Prefix — Bước nhảy $\Delta$

| Bit mượn trong octet ($k$) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Giá trị octet Mask** | `128` | `192` | `224` | `240` | `248` | `252` | `254` | `255` |
| **Prefix nếu ở Octet 3** | `/17` | `/18` | `/19` | `/20` | `/21` | `/22` | `/23` | `/24` |
| **Prefix nếu ở Octet 4** | `/25` | `/26` | `/27` | `/28` | `/29` | `/30` | `/31` | `/32` |
| **Bước nhảy $\Delta = 256 - M$** | `128` | `64` | `32` | `16` | `8` | `4` | `2` | `1` |

### Các bước thực hiện (phương pháp Block Size nhanh & chính xác)
1. **Bước 1 — Đổi sang dạng `/x` và xác định octet biến thiên (interesting octet):**
   - `/8` đến `/16`: biến thiên ở **Octet 2**; `/17` đến `/24`: biến thiên ở **Octet 3**; `/25` đến `/32`: biến thiên ở **Octet 4**.
2. **Bước 2 — Tính bước nhảy $\Delta = 256 - M_{\text{biến thiên}}$.**
3. **Bước 3 — Tìm Network ID:**
   - Các octet đứng trước octet biến thiên: **giữ nguyên**.
   - Octet biến thiên: tìm **bội số lớn nhất của $\Delta$ nhỏ hơn hoặc bằng giá trị hiện tại**, tức $\text{NetOctet} = \lfloor \text{Octet} / \Delta \rfloor \times \Delta$.
   - Các octet đứng sau octet biến thiên (nếu có): đặt về **`0`**.
4. **Bước 4 — Tìm Broadcast Address:**
   - Các octet đứng trước: **giữ nguyên**.
   - Octet biến thiên: $\text{BcastOctet} = \text{NetOctet} + \Delta - 1$.
   - Các octet đứng sau (nếu có): đặt về **`255`**.
5. **Bước 5 — Xác định dải Host hợp lệ & kiểm tra cùng Subnet:**
   - **Host đầu tiên** = Network ID `+ 1` ở octet 4; **Host cuối cùng** = Broadcast `− 1` ở octet 4.
   - Hai IP **cùng Subnet** (liên thông trực tiếp không qua router) $\iff$ **có cùng Network ID** (và không nằm ngoài khoảng `[Net, Bcast]`).
   - **Kiểm tra bẫy:** Địa chỉ kết thúc `.0` hoặc `.255` vẫn là **host hợp lệ** nếu nó nằm nghiêm ngặt giữa `Host đầu` và `Host cuối` (VD trong `/19`, `/20`, `/23`)!

### Ví dụ mẫu (tự soạn)
- **Ví dụ 2A:** Tìm Network ID, Broadcast, dải Host và số host của `198.51.100.173` với Subnet Mask `255.255.255.224`.
  1. Mask `.224` ở Octet 4 $\Rightarrow$ `/27` ($h = 32 - 27 = 5$ bit host).
  2. Bước nhảy $\Delta = 256 - 224 = 32$. Các bội số của 32: `0, 32, 64, 96, 128, 160, 192...`
  3. Vì $160 \le 173 < 192$ $\Rightarrow$ **Network ID:** `198.51.100.160/27`.
  4. **Broadcast:** $160 + 32 - 1 = 191$ $\Rightarrow$ `198.51.100.191`.
  5. **Dải Host hợp lệ:** `198.51.100.161` – `198.51.100.190` ($2^5 - 2 = 30$ host).

- **Ví dụ 2B (bẫy `.0` hợp lệ):** Hỏi `172.20.47.0` với Subnet Mask `255.255.240.0` (`/20`) có gán được cho host không?
  1. Octet biến thiên là **Octet 3** (`240`), $\Delta = 256 - 240 = 16$. Các bội số: `0, 16, 32, 48...`
  2. Vì $32 \le 47 < 48$ $\Rightarrow$ **Network ID:** `172.20.32.0/20`, **Broadcast:** `172.20.47.255`.
  3. Dải Host: `172.20.32.1` – `172.20.47.254`. Vì `172.20.47.0` nằm trong khoảng này $\Rightarrow$ **CÓ, hoàn toàn hợp lệ cho host!**

---

## Quy trình 3: Chia Subnet theo yêu cầu số mạng con / số host & Đếm IP topo `[TRỌNG TÂM CK]`

*Áp dụng cho `CK22` C11, C16; `CK-DE1` C11, C13, C22; `CK-DE2` C13–14, C16, C29–31, C39; `CK-C1` C6, C10, C19, C31.*

### Các bước thực hiện
1. **Bài toán chia đều thành $S$ mạng con bằng nhau (cùng kích thước):**
   - **Bước 1:** Tìm số bit mượn tối thiểu $n$ sao cho $2^n \ge S$ *(chú ý nếu đề ghi "chia mạng lớp B/C thành $S$ mạng con theo CIDR" dùng $2^n \ge S$; chỉ dùng $2^n - 2 \ge S$ khi đề cũ buộc chọn duy nhất theo quy ước đó)*.
   - **Bước 2:** Nếu đề còn cho số host tối thiểu $H_{\max}$ của mạng con lớn nhất, tìm số bit host tối thiểu $h$ sao cho **$2^h - 2 \ge H_{\max}$** (nhớ cộng thêm 1 nếu đề yêu cầu cả cổng router mà chưa gộp vào số host!).
   - **Bước 3:** Kiểm tra điều kiện tương thích: $x_{\text{gốc}} + n + h \le 32$. Chọn prefix mới $x_{\text{mới}} = 32 - h$ (nếu ưu tiên tối đa hóa số mạng con đủ host) hoặc $x_{\text{gốc}} + n$ (nếu chỉ yêu cầu chia đúng thành $2^n$ mạng bằng nhau).
   - **Bước 4:** Liệt kê lần lượt từng mạng con theo bước nhảy $\Delta$ để đối chiếu IP hợp lệ.
2. **Bài toán chọn khối IP tổng cho sơ đồ nhiều LAN nối qua các Router (VLSM — như `CK-DE2` C13):**
   - **Bước 1:** Với mỗi LAN có $H_i$ host, cộng thêm 1 cổng router $\to$ chọn kích thước khối $2^{h_i}$ nhỏ nhất sao cho $2^{h_i} - 2 \ge H_i + 1$ *(hoặc $H_i$ nếu $H_i$ đã tính tổng thiết bị; trong thực tế luôn kiểm tra ranh giới như $255 > 254 \Rightarrow$ bắt buộc nâng lên $512$)*.
   - **Bước 2:** Đừng quên đếm **mỗi đường nối giữa 2 router** là 1 subnet point-to-point cần tối thiểu **`/30` = 4 địa chỉ** ($2^2 - 2 = 2$ IP cho 2 đầu router).
   - **Bước 3:** Cộng tổng số địa chỉ tất cả subnet $T = \sum 2^{h_i} + 4 \times (\text{số link router–router})$. Chọn prefix tổng `/x` sao cho **$2^{32-x} \ge T$** và nằm trong dải Private IP hợp lệ nếu thiết kế mạng nội bộ.
3. **Bài toán đếm số IP tối thiểu để mạng hoạt động (`CK-DE2` C39):**
   - Đếm **mỗi Host/Laptop/Server = 1 IP** + **mỗi cổng (interface) đang nối dây của Router = 1 IP**.
   - **KHÔNG cộng Switch / Hub** (thiết bị tầng 1–2 không cần IP để chuyển tiếp frame).

### Ví dụ mẫu (tự soạn)
Cho khối `172.18.40.0/22`, chia thành 3 mạng con có kích thước bằng nhau đáp ứng tối thiểu `40`, `110`, `200` host.
1. Mạng con lớn nhất cần `200` host $\Rightarrow$ tìm $h$: $2^7 - 2 = 126 < 200$; $2^8 - 2 = 254 \ge 200 \Rightarrow$ cần **$h = 8$ bit host** $\Rightarrow$ prefix mới `/24` (`255.255.255.0`).
2. Số bit mượn $n = 24 - 22 = 2 \Rightarrow$ tạo được $2^2 = 4 \ge 3$ mạng con bằng nhau (thỏa mãn!).
3. 4 mạng con `/24`: `172.18.40.0/24`, `172.18.41.0/24`, `172.18.42.0/24`, `172.18.43.0/24` (mỗi mạng tối đa **254 host**).

---

## Quy trình 4: Tra bảng chuyển tiếp bằng Longest Prefix Matching (LPM) & `route print` `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T4 tr.27–30. Áp dụng cho `CK22` C12; `CK-DE1` C5, C25; `CK-C1` C12.*

### Các bước thực hiện
1. **Bước 1:** Viết địa chỉ IP đích dạng nhị phân 32 bit (chia nhóm 8 bit thẳng hàng với các dòng trong bảng).
2. **Bước 2:** Kiểm tra từng dòng từ trên xuống (đừng dừng ở dòng khớp đầu tiên!): đánh dấu **tất cả các dòng có phần tiền tố khớp hoàn toàn từ trái sang phải** với IP đích, ghi lại **số bit khớp** của từng dòng.
3. **Bước 3:** Trong các dòng khớp, chọn dòng có **số bit khớp LỚN NHẤT**. Nếu không có dòng tiền tố nào khớp, chọn dòng **`Còn lại` / `0.0.0.0/0`**.
4. **Đọc `route print` trên Windows:**
   - Tìm IP của chính máy đang chạy lệnh: xem cột **`Interface`** ở dòng `0.0.0.0` (hoặc dòng có Netmask `255.255.255.255` với Gateway `127.0.0.1`).
   - Tìm Default Gateway: xem cột **`Gateway`** của dòng `Network Destination = 0.0.0.0`, `Netmask = 0.0.0.0`.

### Ví dụ mẫu (tự soạn)
Bảng forwarding:
- Dòng 0: `10101100 00010000 0010` (20 bit) $\to$ Interface `0`
- Dòng 1: `10101100 00010000 0010110` (23 bit) $\to$ Interface `1`
- Dòng 2: `10101100 00010000 00101` (21 bit) $\to$ Interface `2`
- Dòng 3: `Còn lại` (0 bit) $\to$ Interface `3`

Xét đích `10101100 00010000 00101101 00110100`:
- Dòng 0: khớp đủ **20 bit** đầu.
- Dòng 1: khớp đủ **23 bit** đầu.
- Dòng 2: khớp đủ **21 bit** đầu.
- Dòng 3: khớp mặc định **0 bit**.
$\Rightarrow$ Cả 3 dòng đầu đều khớp nhưng dòng 1 có tiền tố dài nhất (**23 bit**) $\Rightarrow$ chuyển tiếp ra **Interface 1**.

---

## Quy trình 5: Phân mảnh IPv4 — Chiều xuôi & Chiều ngược `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T4 tr.50–51. Áp dụng cho `CK22` C29–31, C36; `CK-DE1` C27; `CK-DE2` C32–33.*

### 5A. Bài toán chiều xuôi (cho kích thước Datagram gốc, IP Header $H$ và MTU)
1. **Bước 1 — Tách Payload gốc:** $P_{\text{gốc}} = \text{TotalLength}_{\text{gốc}} - H$ (chuẩn $H = 20\text{ byte}$).
2. **Bước 2 — Tính Payload tối đa cho mỗi mảnh đầu/giữa (CHÚ Ý BẪY CHIA HẾT CHO 8!):**
   $$P_{\max} = \left\lfloor \frac{\text{MTU} - H}{8} \right\rfloor \times 8$$
3. **Bước 3 — Tính số mảnh:** $m = \lceil P_{\text{gốc}} / P_{\max} \rceil$.
4. **Bước 4 — Lập bảng cho từng mảnh $i = 1 \dots m$:**
   - Mảnh $1 \dots m-1$: `Payload` $= P_{\max}$, `Length` $= P_{\max} + H$, `MF (flag)` $= 1$, `Offset` $= (i - 1) \times (P_{\max} / 8)$.
   - Mảnh cuối $m$: `Payload` $= P_{\text{gốc}} - (m - 1) P_{\max}$, `Length` $= \text{Payload}_m + H$, `MF (flag)` $= 0$, `Offset` $= (m - 1) \times (P_{\max} / 8)$.
   - Tất cả các mảnh có **cùng `Identification (ID)`**.

**Ví dụ mẫu 5A (có bẫy chia hết cho 8 — tự soạn):** IP Datagram dài **5000 byte** (header 20 byte) đi qua liên kết có **MTU = 1800 byte**.
1. $P_{\text{gốc}} = 5000 - 20 = 4980\text{ byte}$.
2. $\text{MTU} - 20 = 1780$ không chia hết cho 8 ($1780 / 8 = 222{,}5$) $\Rightarrow P_{\max} = 222 \times 8 = \mathbf{1776\text{ byte}}$!
3. Số mảnh: $\lceil 4980 / 1776 \rceil = 3$ mảnh ($2 \times 1776 = 3552$, còn lại $4980 - 3552 = 1428\text{ byte}$).
4. Bảng kết quả:

| Mảnh | Payload (byte) | Total Length (byte) | Flag (`MF`) | Offset (`đơn vị 8B`) |
|---:|---:|---:|---:|---:|
| 1 | 1776 | 1796 | 1 | `0` |
| 2 | 1776 | 1796 | 1 | `1776 / 8 = 222` |
| 3 | 1428 | 1448 | 0 | `3552 / 8 = 444` |

### 5B. Bài toán chiều ngược (cho thông tin mảnh cuối cùng thứ $m$, suy ra MTU và Payload gốc)
1. **Bước 1:** Xác nhận `flag (MF) = 0` (đúng là mảnh cuối) và số mảnh bằng nhau đứng trước nó là **$m - 1$**.
2. **Bước 2 — Tính tổng số byte payload đứng trước mảnh $m$:** $B_{\text{trước}} = \text{Offset}_m \times 8$.
3. **Bước 3 — Tính Payload của mỗi mảnh trước và MTU:**
   $$P_{\text{trước}} = \frac{B_{\text{trước}}}{m - 1}, \qquad \text{MTU} = P_{\text{trước}} + H_{\text{IP}}$$
   *(Lưu ý: $\text{MTU}$ là giá trị nhỏ nhất thỏa $P_{\max} = P_{\text{trước}}$; với bài thi UIT chuẩn như $P_{\text{trước}} = 1480$, $H = 20 \Rightarrow \text{MTU} = 1500\text{ byte}$.)*
4. **Bước 4 — Tính Payload của mảnh cuối và tổng Payload gốc:**
   $$P_{\text{cuối}} = \text{Length}_m - H_{\text{IP}}, \qquad P_{\text{gốc}} = B_{\text{trước}} + P_{\text{cuối}}$$
   *(Nếu đề hỏi **kích thước toàn bộ IP Datagram gốc**, cộng thêm $H_{\text{IP}}$: $\text{TotalLength}_{\text{gốc}} = P_{\text{gốc}} + H_{\text{IP}}$.)*

**Ví dụ mẫu 5B (tự soạn):** Một IP Datagram bị phân mảnh; mảnh thứ **4** có `length = 840`, `flag = 0`, `offset = 555`, IP header `20 byte`. Tìm MTU và tổng payload gốc.
1. Có $4 - 1 = 3$ mảnh đứng trước mảnh 4.
2. Tổng payload đứng trước mảnh 4: $B_{\text{trước}} = 555 \times 8 = \mathbf{4440\text{ byte}}$.
3. Payload mỗi mảnh trước: $4440 / 3 = 1480\text{ byte} \Rightarrow \mathbf{MTU} = 1480 + 20 = \mathbf{1500\text{ byte}}$.
4. Payload mảnh 4: $840 - 20 = 820\text{ byte} \Rightarrow$ **Tổng payload gốc** $= 4440 + 820 = \mathbf{5260\text{ byte}}$ (kích thước datagram gốc $= 5280\text{ byte}$).

---

## Quy trình 6: Truy vết bảng chuyển đổi NAT `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T4 tr.72–73. Áp dụng cho `CK22` C9; `CK-DE1` C18; `CK-DE2` C12.*

### Các bước thực hiện
1. **Bước 1 — Xác định chiều gói tin:**
   - **LAN $\to$ WAN (gửi ra ngoài):** Thay **nguồn `S`** từ cột `LAN side` sang cột `WAN side`; giữ nguyên đích `D`.
   - **WAN $\to$ LAN (trả lời đi vào):** Tra **đích `D`** của gói đến trong cột **`WAN side`** (phải khớp **cả IP WAN lẫn Port WAN**!), rồi thay đích `D` thành cặp `(IP LAN, Port LAN)` cùng dòng; giữ nguyên nguồn `S`.
2. **Bước 2 — Đối chiếu lại từng dòng bảng trên đề:** Tuyệt đối không nhớ đáp án từ đề năm trước vì đề thi rất hay tráo IP/port trong cùng sơ đồ (`CK22` C9 vs `CK-DE1` C18).

### Ví dụ mẫu (tự soạn)
Bảng NAT: `(203.0.113.5, 4101) ↔ (10.1.0.10, 52000)` và `(203.0.113.5, 4102) ↔ (10.1.0.12, 52000)`.
- Gói trả về từ server ngoài có `S = (198.51.100.80, 443)`, `D = (203.0.113.5, 4102)`.
- Tra cột WAN tìm `(203.0.113.5, 4102)` $\Rightarrow$ khớp dòng 2 $\Rightarrow$ router đổi đích thành `D = (10.1.0.12, 52000)` và giao tới máy **`10.1.0.12`**.

---

## Quy trình 7: Thuật toán Link-State (Dijkstra) & So sánh OSPF vs RIP `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T4 tr.91–95, 125–129. Áp dụng cho `CK22` C13–14, C17–18; `CK-DE1` C32–34; `CK-DE2` C6, C23–25; `CK-C1` C30, C41.*

### Các bước giải Dijkstra từ nút nguồn `u` (không nhảy bước)
1. **Bước 0 (Khởi tạo):**
   - Đặt $N' = \{u\}$.
   - Với mọi nút $v \neq u$: nếu có cạnh trực tiếp $(u, v)$ thì $D(v) = c_{u,v},\; p(v) = u$; ngược lại $D(v) = \infty$.
2. **Vòng lặp (Bước $1, 2, \dots, |N|-1$):**
   - Chọn đỉnh $w \notin N'$ có **$D(w)$ nhỏ nhất** hiện tại (nếu bằng nhau thì chọn tùy ý) rồi thêm $w$ vào $N'$.
   - Với mọi láng giềng $v$ của $w$ mà $v \notin N'$: tính $D(w) + c_{w,v}$. Nếu **nhỏ hơn** $D(v)$ cũ thì cập nhật $D(v) \leftarrow D(w) + c_{w,v}$ và $p(v) \leftarrow w$; ngược lại giữ nguyên.
3. **Dựng cây đường đi ngắn nhất từ `u`:** Giữ lại đúng tập cạnh $\{(p(v), v) \mid v \neq u\}$ từ giá trị $p(v)$ cuối cùng của mỗi đỉnh.
4. **Lập bảng Forwarding trong `u`:** Với mỗi đích $v \neq u$, lần ngược chuỗi tiền nhiệm $v \to p(v) \to \dots \to x \to u$ để tìm **đỉnh $x$ kề trực tiếp với $u$** $\Rightarrow$ ghi mục **`v | (u, x)`**.
5. **Nếu đề hỏi thêm RIP trên cùng đồ thị (`CK22` C18):** Bỏ qua mọi trọng số cạnh, gán **mọi cạnh = 1 hop**, rồi chọn đường đi có **ít cạnh nhất**.

### Ví dụ mẫu (tự soạn)
Cho đồ thị vô hướng 6 nút $\{u, v, w, x, y, z\}$ với các cạnh: `(u,v)=2, (u,x)=3, (u,w)=9, (v,x)=4, (v,w)=3, (x,y)=2, (w,y)=4, (w,z)=5, (y,z)=2`. Tìm đường đi ngắn nhất từ `u`.

**Bảng chạy Dijkstra:**

| Bước | $N'$ | $D(v), p(v)$ | $D(w), p(w)$ | $D(x), p(x)$ | $D(y), p(y)$ | $D(z), p(z)$ |
|---:|---|---|---|---|---|---|
| **0** | `u` | **2, u** | 9, u | 3, u | $\infty$ | $\infty$ |
| **1** | `uv` | — | 5, v *(min(9, 2+3))* | **3, u** *(min(3, 2+4))* | $\infty$ | $\infty$ |
| **2** | `uvx` | — | **5, v** | — | 5, x *(3+2)* | $\infty$ |
| **3** | `uvxw` | — | — | — | **5, x** *(min(5, 5+4))* | 10, w *(5+5)* |
| **4** | `uvxwy` | — | — | — | — | **7, y** *(min(10, 5+2))* |
| **5** | `uvxwyz` | — | — | — | — | — |

- **Cây đường đi ngắn nhất từ `u`:** gồm 5 cạnh `(u, v)`, `(v, w)`, `(u, x)`, `(x, y)`, `(y, z)`.
- **Bảng Forwarding tại `u`:** lần ngược về `u`:
  - `v` $\to (u, v)$ | `w` ($u \to v \to w$) $\to (u, v)$ | `x` $\to (u, x)$ | `y` ($u \to x \to y$) $\to (u, x)$ | `z` ($u \to x \to y \to z$) $\to (u, x)$.

---

## Quy trình 8: Cập nhật Distance Vector theo Bellman-Ford (mức B)

*Nguồn lý thuyết: T4 tr.98–118.*

1. **Bước 1:** Ghi chi phí trực tiếp $c_{x,v}$ từ nút đang xét $x$ đến các láng giềng trực tiếp $v$ (không kề trực tiếp thì bỏ qua).
2. **Bước 2:** Khi nhận vector $D_v(\cdot)$ từ các láng giềng $v$, với từng đích $y \neq x$, tính $c_{x,v} + D_v(y)$ qua mọi láng giềng $v$ và lấy **giá trị nhỏ nhất** làm $D_x(y)$ mới (láng giềng đạt min chính là next-hop).
3. **Bước 3:** Chỉ gửi DV mới cho các láng giềng nếu có ít nhất một giá trị $D_x(y)$ thay đổi.

**Ví dụ mẫu (tự soạn):** Nút `x` có 2 láng giềng `a` ($c_{x,a} = 3$) và `b` ($c_{x,b} = 2$). Biết $D_a(z) = 4$ và $D_b(z) = 6$.
$\Rightarrow D_x(z) = \min\{3 + 4,\; 2 + 6\} = \min\{7, 8\} = \mathbf{7}$ (đi qua láng giềng `a`).

---

## Quy trình 9: Kiểm tra Parity 2 chiều (2D) & Phép chia XOR của CRC `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T5 tr.13, 15–16. Áp dụng cho `CK22` C25–26; `CK-DE1` C6, C21, C36; `CK-DE2` C34, C40.*

### 9A. Xác định tọa độ bit lỗi bằng Parity 2 chiều
1. **Bước 1 — Xác định quy ước chẵn (even) hay lẻ (odd):** Đếm tổng số bit `1` (gồm cả bit dữ liệu và bit parity cuối hàng) ở 3 hàng đầu; nếu đa số hàng có tổng bit `1` là **số chẵn** $\Rightarrow$ **Even parity** (chuẩn của T5 tr.13 và các đề UIT).
2. **Bước 2 — Quét từng hàng (từ trên xuống, hàng 1, 2, 3...):** Đếm tổng bit `1` gồm cả bit parity cột ngoài cùng bên phải. Hàng nào tổng bit `1` là **số lẻ** (với even parity) $\Rightarrow$ đánh dấu **Hàng lỗi $i$**.
3. **Bước 3 — Quét từng cột (từ trái sang, cột 1, 2, 3...):** Đếm tổng bit `1` gồm cả bit parity hàng dưới cùng. Cột nào tổng bit `1` là **số lẻ** $\Rightarrow$ đánh dấu **Cột lỗi $j$**.
4. **Bước 4 — Kết luận:** Nếu không có hàng/cột nào sai $\Rightarrow$ không phát hiện lỗi. Nếu sai đúng 1 hàng $i$ và 1 cột $j$ $\Rightarrow$ bit lỗi nằm tại **`Hàng i, Cột j`** (đảo bit đó để sửa).

**Ví dụ mẫu 9A (tự soạn, even parity):**

```text
1 0 1 1 0 1 | 0   (số bit 1 = 4 -> chẵn, ĐÚNG)
0 1 1 0 1 0 | 1   (số bit 1 = 4 -> chẵn, ĐÚNG)
1 1 0 0 0 1 | 0   (số bit 1 = 3 -> LẺ, HÀNG 3 LỖI!)
0 0 1 0 1 1 | 1   (số bit 1 = 4 -> chẵn, ĐÚNG)
------------+--
0 0 1 0 0 1 | 0
```
Kiểm tra từng cột (gồm bit parity dưới cùng): Cột 1 (`2`), Cột 2 (`2`), Cột 3 (`4`), **Cột 4 (`1` — LẺ!)**, Cột 5 (`2`), Cột 6 (`4`).
$\Rightarrow$ Bit lỗi nằm ở **Hàng 3, Cột 4** (sửa `0 → 1`).

### 9B. Tính CRC ở bên gửi & Kiểm tra CRC ở bên nhận (Phép chia XOR modulo 2)
- **Quy tắc XOR:** Giống nhau ra `0` (`0⊕0=0`, `1⊕1=0`), khác nhau ra `1` (`0⊕1=1`, `1⊕0=1`). **Không nhớ, không mượn!**
- **Bên gửi (tìm $R$ từ $D$ và $G$):**
  1. Đếm độ dài $G$ là $k$ bit $\Rightarrow r = k - 1$.
  2. Ghép **$r$ bit `0`** vào cuối $D$ để được $D \cdot 2^r$.
  3. Chia XOR từ trái sang phải: mỗi bước lấy $k$ bit hiện hành; nếu bit trái nhất là `1` thì XOR với $G$, nếu là `0` thì XOR với $k$ bit `0`; bỏ bit trái nhất (luôn bằng `0`) rồi hạ 1 bit tiếp theo xuống.
  4. Khi hạ hết bit, **$r$ bit cuối cùng còn lại chính là $R$**. Khung truyền đi là $\langle D, R \rangle$.
- **Bên nhận (kiểm tra chuỗi nhận $T$ với $G$):**
  1. **KHÔNG thêm bit `0`** vào cuối $T$.
  2. Chia XOR trực tiếp $T$ cho $G$. Nếu phần dư $r$ bit cuối là **`00...0`** $\Rightarrow$ không phát hiện lỗi; khác 0 $\Rightarrow$ có lỗi!

**Ví dụ mẫu 9B (tự soạn):** Tính $R$ với $D = \texttt{11010110}$, $G = \texttt{1011}$.
1. $G$ dài 4 bit $\Rightarrow r = 3 \Rightarrow D \cdot 2^3 = \texttt{11010110000}$ (11 bit).
2. Chia XOR từng bước:
   - `1101 ⊕ 1011 = 0110` $\to$ hạ `0`: `1100`
   - `1100 ⊕ 1011 = 0111` $\to$ hạ `1`: `1111`
   - `1111 ⊕ 1011 = 0100` $\to$ hạ `1`: `1001`
   - `1001 ⊕ 1011 = 0010` $\to$ hạ `0`: `0100`
   - `0100 ⊕ 0000 = 0100` $\to$ hạ `0`: `1000`
   - `1000 ⊕ 1011 = 0011` $\to$ hạ `0`: `0110`
   - `0110 ⊕ 0000 = 0110` $\to$ hạ `0`: `1100`
   - `1100 ⊕ 1011 = 0111` $\Rightarrow$ **Phần dư $R = \texttt{111}$** (3 bit).
3. Khung truyền đi: $\langle D, R \rangle = \texttt{11010110111}$. Kiểm tra bên nhận chia $\texttt{11010110111}$ cho $\texttt{1011}$ cho dư **`000`** (hợp lệ).

---

## Quy trình 10: Mô phỏng Switch tự học (1 Switch & 2 Switch nối tiếp) `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T5 tr.65–71. Áp dụng cho `CK22` C7, C20–21; `CK-DE1` C16; `CK-DE2` C3, C20–22; `CK-C1` C18.*

### Các bước thực hiện (cho mỗi frame `A → B` tại thời điểm `t`)
1. **Bước 1 — Tách chiều nếu đề ghi hai chiều `A ↔ B`:** Xử lý lần lượt **`A → B` trước**, rồi mới xử lý **`B → A` ngay sau đó** (cùng mốc thời gian `t`).
2. **Bước 2 — Tại Switch nhận frame (ở cổng vào $p_{\text{in}}$):**
   - **Học (Learning):** Ghi/cập nhật `(MAC nguồn, cổng p_in, nhãn thời gian t)` vào bảng chuyển tiếp. *(Nếu MAC nguồn đã có trong bảng thì cập nhật lại cổng/mốc thời gian mới nhất — không tạo 2 dòng trùng cùng MAC! Lưu ý: slide T5 tr.65 gọi cột 3 là "nhãn thời gian", còn tr.66, 69 ghi tiêu đề `TTL = 60` đếm ngược; trong đề thi UIT như `CK-DE2` C21, cột ghi chữ `TTL` nhưng điền giá trị mốc thời gian `t = 1, 2...` khi học được.)*
   - **Quyết định chuyển tiếp (tra MAC đích):**
     - **Chưa biết MAC đích:** **Flood** ra tất cả các cổng khác $p_{\text{in}}$ (kể cả cổng nối sang Switch thứ 2!).
     - **Đã biết MAC đích ở cổng $p_{\text{out}} \neq p_{\text{in}}$:** Chỉ đẩy ra duy nhất cổng $p_{\text{out}}$. **Đặc biệt:** Nếu $p_{\text{out}}$ là cổng nối tới host cục bộ trên chính Switch 1, frame **KHÔNG đi sang Switch 2** $\Rightarrow$ Switch 2 **không nhận frame và không cập nhật bảng!**
     - **Đã biết MAC đích ở chính cổng $p_{\text{in}}$:** Lọc bỏ (drop) frame.
3. **Bước 3 — Nếu frame được đẩy sang Switch thứ 2:** Lặp lại đúng Bước 2 tại Switch 2 với cổng vào là cổng nối giữa 2 switch!

---

## Quy trình 11: Truy vết MAC/IP qua Router vs Switch & Đếm Domain `[TRỌNG TÂM CK]`

*Nguồn lý thuyết: T5 tr.48–53, 56, 63, 73, 75. Áp dụng cho `CK22` C33–34, C39–40; `CK-DE1` C14, C38–39; `CK-DE2` C37–38; `CK-C1` C1, C7, C22.*

### 11A. Quy tắc truy vết địa chỉ tại điểm đo `(k)` trên sơ đồ
1. **Bước 1 — Xác định IP nguồn & IP đích:** Nếu sơ đồ không có NAT, tại mọi điểm đo `(k)` trên đường đi từ Host nguồn $S$ đến Host đích $D$, luôn có:
   $$\text{IP nguồn} = \text{IP}(S), \qquad \text{IP đích} = \text{IP}(D)$$
2. **Bước 2 — Xác định đoạn mạng (chặng giữa 2 thiết bị tầng 3) chứa điểm đo `(k)`:**
   - **Trường hợp 1 ($S$ và $D$ cùng mạng con, chỉ qua Switch):** `MAC nguồn = MAC(S)`, `MAC đích = MAC(D)`.
   - **Trường hợp 2 (đi qua Router $R$):**
     - Điểm `(k)` ở chặng **$S \to R$**: `MAC nguồn = MAC(S)`, `MAC đích = MAC cổng vào của R`.
     - Điểm `(k)` ở chặng **$R \to D$**: `MAC nguồn = MAC cổng ra của R`, `MAC đích = MAC(D)`.
     - *(Nếu có nhiều Router $R_1 \to R_2$, ở đoạn giữa hai router: `MAC nguồn = MAC cổng ra R1`, `MAC đích = MAC cổng vào R2`.)*
3. **Bước 3 — Kiểm tra chiều gói tin:** Nếu đề đổi sang **gói phản hồi $D \to S$**, đảo vai trò nguồn/đích và lấy đúng cổng Router nằm cùng LAN với điểm đo!

### 11B. Quy tắc đếm Broadcast Domain (BD) và Collision Domain (CD)
1. **Đếm Broadcast Domain (BD):**
   - Xem **mỗi cổng đang nối mạng của Router** là ranh giới ngăn cách BD.
   - Đếm số "vùng liên thông" tách ra khi cắt tại thân mọi Router (mỗi nhánh Switch + các PC nối vào cùng 1 cổng Router = **1 BD**; mỗi đoạn cáp nối trực tiếp giữa 2 Router = **1 BD**; đoạn từ Router ra Cloud/Internet thường tính **1 BD** nếu có liên kết vẽ rõ).
   - *Mẹo kiểm nhanh:* Không đếm Switch/Hub làm tăng BD (trừ khi đề nói rõ chia VLAN).
2. **Đếm Collision Domain (CD):**
   - **Mỗi dây nối cắm vào cổng Switch hoặc Router** tạo thành **1 CD riêng** (lưu ý một đoạn cáp nối giữa Switch–Switch, Switch–Router, Router–Router, Switch–PC chỉ tính là **1 CD** cho cả đoạn cáp đó, đừng đếm 2 đầu thành 2!).
   - Nếu trong sơ đồ có **Hub/Repeater**, toàn bộ các nhánh cắm vào cùng Hub đó gộp chung chỉ tính là **1 CD**.

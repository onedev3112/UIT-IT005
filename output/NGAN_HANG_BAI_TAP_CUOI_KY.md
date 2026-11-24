# Ngân hàng bài tập luyện phản xạ Cuối kỳ — NMMMT (IT005)

Bộ **40 bài tập tự soạn** mô phỏng sát 10 dạng bài xuất hiện dày đặc trong 4 bộ đề Cuối kỳ (`CK22`, `CK-DE1`, `CK-DE2`, `CK-C1`). **Phân biệt rõ nguồn:** đây là bộ câu tự soạn hoàn toàn mới (không chép lại nguyên văn 161 câu của 4 đề gốc) để bạn tự luyện phản xạ trước khi làm 4 đề gốc bấm giờ.

- **Cách sử dụng hiệu quả:** Tự giải từng nhóm 5–8 câu ở **Phần 1** (ghi rõ công thức và các bước trung gian), sau đó mới kéo xuống đối chiếu với **Phần 2: Lời giải chi tiết từng bước**.
- **Quy ước chung:** IP header chuẩn = `20 byte` trừ khi đề ghi khác; chia subnet mặc định dùng chuẩn CIDR ($2^n$ mạng con, $2^h - 2$ host) trừ khi có ghi chú riêng; mọi tên miền/IP/MAC trong bài đều là giả định.

---

# PHẦN 1: ĐỀ TỰ LUYỆN (40 CÂU PHÂN THEO 10 DẠNG)

## Dạng 1: Điều khiển tắc nghẽn TCP & Đồ thị TCP Reno (Câu 1–5) `[TRỌNG TÂM CK]`

*(Dữ liệu dùng chung cho Câu 1–4)*: Một kết nối **TCP Reno** (theo quy ước đồ thị rút gọn của T3 tr.100 và đề UIT: sau 3 duplicate ACKs, `cwnd` hạ xuống `cwnd/2 + 3` rồi tăng tuyến tính `+1` mỗi RTT) có bảng giá trị kích thước cửa sổ tắc nghẽn `cwnd` (đơn vị: segment) theo từng vòng truyền `t` (đơn vị: RTT, bắt đầu từ `t = 1`) như sau:

| `t` (RTT) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **`cwnd`** | 1 | 2 | 4 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 1 | 2 | 4 | 8 | 9 | 10 | 11 | 12 | 9 | 10 | 11 | 12 | 1 | 2 | 4 |

**Câu 1.** Sự kiện tắc nghẽn do nhận được **3 duplicate ACKs** xảy ra ở chuyển tiếp nào trên bảng trên?
- A. `t = 4 → 5`
- B. `t = 12 → 13`
- C. `t = 20 → 21`
- D. `t = 24 → 25`

**Câu 2.** Giá trị `ssthresh` tại thời điểm `t = 15` và tại thời điểm `t = 22` lần lượt là bao nhiêu?
- A. `8` và `6`
- B. `8` và `9`
- C. `16` và `12`
- D. `4` và `6`

**Câu 3.** Các khoảng thời gian nào sau đây kết nối đang ở giai đoạn **Slow Start**?
- A. `[1–4]`, `[13–16]`, `[25–27]`
- B. `[1–4]`, `[13–16]`, `[21–24]`
- C. `[5–12]`, `[17–20]`
- D. `[1–4]` và `[21–24]`

**Câu 4.** Giả sử kết nối bắt đầu truyền từ segment thứ 1 tại `t = 1` và mỗi RTT gửi đúng `cwnd` segment. **Segment thứ 40** được gửi tại RTT thứ mấy?
- A. RTT 6
- B. RTT 7
- C. RTT 8
- D. RTT 9

**Câu 5.** Một bên gửi TCP đang có `cwnd = 18 MSS`, `rwnd = 12 MSS` (với `MSS = 1000 byte`) và hiện có `4000 byte` đã gửi chưa được ACK. Theo cơ chế kết hợp điều khiển luồng và điều khiển tắc nghẽn, bên gửi còn được phát thêm tối đa bao nhiêu byte mới ngay lúc này?
- A. `18000 byte`
- B. `14000 byte`
- C. `12000 byte`
- D. `8000 byte`

---

## Dạng 2: Chia Subnet, CIDR, Broadcast & Kiểm tra cùng mạng con (Câu 6–13) `[TRỌNG TÂM CK]`

**Câu 6.** Cho địa chỉ IP `192.168.45.137/26`. Địa chỉ mạng (Network ID) và địa chỉ Broadcast của subnet này lần lượt là:
- A. `192.168.45.128` và `192.168.45.191`
- B. `192.168.45.128` và `192.168.45.255`
- C. `192.168.45.64` và `192.168.45.127`
- D. `192.168.45.136` và `192.168.45.143`

**Câu 7.** Host nào dưới đây **KHÔNG** cùng subnet với nút mạng có IP `203.113.74.90` và Subnet Mask `255.255.255.240`?
- A. `203.113.74.81`
- B. `203.113.74.94`
- C. `203.113.74.85`
- D. `203.113.74.96`

**Câu 8.** Địa chỉ IP nào sau đây **hợp lệ để gán cho một host** thuộc mạng con `150.80.128.0` với Subnet Mask `255.255.224.0`?
- A. `150.80.159.255/19`
- B. `150.80.160.1/19`
- C. `150.80.159.0/19`
- D. `150.80.127.254/19`

**Câu 9.** Lấy một địa chỉ lớp B để chia subnet với Subnet Mask `255.255.248.0`. Theo chuẩn CIDR hiện đại, số lượng mạng con và số host tối đa trên mỗi mạng con là:
- A. `16` mạng con và `4094` host
- B. `32` mạng con và `2046` host
- C. `32` mạng con và `2048` host
- D. `30` mạng con và `2048` host

**Câu 10.** Cho khối địa chỉ `10.20.8.0/23`. Chia thành **3 mạng con bằng nhau** sao cho số host tối thiểu trên từng mạng con lần lượt là `35`, `95` và `115` host. Subnet Mask mới cần dùng và địa chỉ IP nào sau đây **hợp lệ để cấp cho host** thuộc một trong các mạng con đã chia?
- A. `255.255.255.128` và `10.20.9.15`
- B. `255.255.255.128` và `10.20.8.127`
- C. `255.255.255.192` và `10.20.8.130`
- D. `255.255.255.0` và `10.20.9.15`

**Câu 11.** Một doanh nghiệp có 3 Router nối nối tiếp nhau (`R1 — R2 — R3`, gồm 2 đường liên kết giữa các router) và 3 mạng LAN gắn vào 3 router đó với số lượng host lần lượt là **`260` host**, **`260` host** và **`120` host** (chưa tính cổng router). Khối địa chỉ Private IP nào dưới đây là **nhỏ nhất nhưng đủ** để thiết kế IP (dùng VLSM) cho toàn bộ hệ thống trên?
- A. `192.168.0.0/22`
- B. `172.16.16.0/21`
- C. `172.32.0.0/21`
- D. `10.10.0.0/23`

**Câu 12.** Một máy tính có địa chỉ `192.168.10.202/29`. Địa chỉ IP nào sau đây có thể cấu hình làm **Default Gateway** cho máy tính này?
- A. `192.168.10.200`
- B. `192.168.10.207`
- C. `192.168.10.201`
- D. `192.168.10.1`

**Câu 13.** Cho sơ đồ mạng gồm: LAN 1 (`2 PC` nối qua `Switch 1` vào `R1`), đường nối `R1 — R2`, LAN 2 (`2 PC` nối qua `Switch 2` vào `R2`), đường nối `R2 — R3`, LAN 3 (`1 PC` nối trực tiếp vào `R3`). Cần tối thiểu bao nhiêu địa chỉ IP để toàn bộ mạng này hoạt động (không cấp IP quản trị cho Switch)?
- A. `10`
- B. `12`
- C. `14`
- D. `15`

---

## Dạng 3: Longest Prefix Matching & Bảng định tuyến (Câu 14–15) `[TRỌNG TÂM CK]`

**Câu 14.** Cho bảng forwarding của một router như sau:

| Tiền tố địa chỉ đích (Prefix) | Link interface |
|---|---|
| `11010010 00101100 0100` *(20 bit)* | `0` |
| `11010010 00101100 0100101` *(23 bit)* | `1` |
| `11010010 00101100 010010` *(22 bit)* | `2` |
| `Còn lại` | `3` |

Gói tin có địa chỉ IP đích `11010010 00101100 01001001 11000011` sẽ được chuyển tiếp ra interface nào?
- A. `0`
- B. `1`
- C. `2`
- D. `3`

**Câu 15.** Kết xuất rút gọn của lệnh `route print` trên máy Y như sau:

```text
Network Destination   Netmask           Gateway       Interface     Metric
0.0.0.0               0.0.0.0           10.10.5.1     10.10.5.42    25
127.0.0.0             255.0.0.0         127.0.0.1     127.0.0.1     1
10.10.5.0             255.255.255.0     10.10.5.42    10.10.5.42    25
10.10.5.42            255.255.255.255   127.0.0.1     127.0.0.1     25
```

Địa chỉ IP của máy Y và địa chỉ Default Gateway của máy Y lần lượt là:
- A. `10.10.5.1` và `10.10.5.42`
- B. `10.10.5.42` và `10.10.5.1`
- C. `127.0.0.1` và `10.10.5.1`
- D. `10.10.5.0` và `0.0.0.0`

---

## Dạng 4: Phân mảnh IPv4 — Xuôi & Ngược (Câu 16–18) `[TRỌNG TÂM CK]`

**Câu 16.** Một IP Datagram dài **4500 byte** (IP header 20 byte) đi qua router có liên kết ra với **MTU = 1400 byte**. Phát biểu nào sau đây là **ĐÚNG**?
- A. Datagram được phân thành 3 mảnh, mảnh thứ 3 có `MF = 0`.
- B. Datagram được phân thành 4 mảnh, mảnh thứ 3 có `MF = 1`, `Offset = 344`.
- C. Payload lớn nhất của mảnh đầu tiên là `1380 byte`.
- D. Mảnh cuối cùng có tổng kích thước (`Total Length`) là `352 byte`.

**Câu 17.** Một IP Datagram gốc (header 20 byte) bị phân mảnh khi đi qua router X. Biết mảnh thứ **3** có `Total Length = 900 byte`, `Fragment Flag (MF) = 0`, `Fragment Offset = 300`. Hãy xác định **MTU** của liên kết ra và tổng kích thước phần **Payload** của IP Datagram gốc:
- A. `MTU = 900 byte`, `Payload = 3280 byte`
- B. `MTU = 1200 byte`, `Payload = 3300 byte`
- C. `MTU = 1220 byte`, `Payload = 3280 byte`
- D. `MTU = 1220 byte`, `Payload = 3300 byte`

**Câu 18.** Một gói tin IP có phần **payload = 1500 byte** bị phân thành 3 mảnh có `Fragment Offset` lần lượt là **`0`**, **`75`**, **`150`**. Kích thước phần dữ liệu (payload) trong 3 mảnh lần lượt là:
- A. `600, 600, 300` byte
- B. `500, 500, 500` byte
- C. `75, 75, 1350` byte
- D. `620, 620, 320` byte

---

## Dạng 5: DHCP & NAT (Câu 19–21) `[TRỌNG TÂM CK]`

**Câu 19.** Phát biểu nào sau đây là **SAI** về giao thức **DHCP**?
- A. DHCP thuộc tầng Ứng dụng và sử dụng giao thức UDP (cổng 67/68).
- B. Ngoài địa chỉ IP, DHCP có thể cung cấp Subnet Mask, Default Gateway và địa chỉ DNS Server.
- C. DHCP cung cấp địa chỉ vật lý (MAC Address) cho card mạng của host mới tham gia.
- D. Thông điệp `DHCP Discover` do client gửi quảng bá (`255.255.255.255`).

**Câu 20.** Router NAT nối mạng LAN `192.168.1.0/24` ra WAN với IP công cộng `113.160.22.9`, có bảng chuyển đổi NAT:

| WAN side addr | LAN side addr |
|---|---|
| `113.160.22.9, 6001` | `192.168.1.5, 44100` |
| `113.160.22.9, 6002` | `192.168.1.8, 44100` |

Một gói tin trả lời từ web server đi vào cổng WAN của router có `Source = (93.184.216.34, 80)` và `Destination = (113.160.22.9, 6002)`. Sau khi qua router NAT đi vào LAN, gói tin sẽ có địa chỉ nguồn `S` và đích `D` là gì?
- A. `S = (93.184.216.34, 80)`, `D = (192.168.1.5, 44100)`
- B. `S = (93.184.216.34, 80)`, `D = (192.168.1.8, 44100)`
- C. `S = (113.160.22.9, 6002)`, `D = (192.168.1.8, 44100)`
- D. `S = (192.168.1.8, 44100)`, `D = (93.184.216.34, 80)`

**Câu 21.** Máy `192.168.1.5` (cùng bảng NAT Câu 20) gửi một datagram ra web server `93.184.216.34` cổng `80` từ cổng nguồn `44100`. Ngay sau khi rời khỏi cổng WAN của router NAT, cặp `Source` và `Destination` trong gói tin là:
- A. `S = (192.168.1.5, 44100)`, `D = (93.184.216.34, 80)`
- B. `S = (113.160.22.9, 6001)`, `D = (93.184.216.34, 80)`
- C. `S = (113.160.22.9, 44100)`, `D = (93.184.216.34, 80)`
- D. `S = (113.160.22.9, 6001)`, `D = (113.160.22.9, 80)`

---

## Dạng 6: Định tuyến Dijkstra (Link-State), Distance Vector, RIP vs OSPF (Câu 22–26) `[TRỌNG TÂM CK]`

*(Dữ liệu dùng chung cho Câu 22–24)*: Cho đồ thị vô hướng 6 router $\{u, v, w, x, y, z\}$ với tập cạnh và trọng số:
- `(u, v) = 4`, `(u, w) = 2`, `(u, x) = 6`
- `(v, w) = 5`, `(v, y) = 2`
- `(w, x) = 2`, `(w, y) = 7`
- `(x, y) = 4`, `(x, z) = 6`
- `(y, z) = 3`

Chạy thuật toán **Dijkstra** tìm đường đi ngắn nhất xuất phát từ đỉnh **`u`**.

**Câu 22.** Sau **Bước 0 (khởi tạo)**, các giá trị `D(v), D(w), D(x), D(y), D(z)` lần lượt là:
- A. `4, 2, 6, ∞, ∞`
- B. `4, 2, 4, 6, 9`
- C. `∞, 2, 6, 4, ∞`
- D. `2, 4, 6, ∞, ∞`

**Câu 23.** Chi phí đường đi ngắn nhất từ `u` đến các đỉnh `x`, `y`, `z` lần lượt là bao nhiêu?
- A. `6, 6, 9`
- B. `4, 6, 9`
- C. `4, 7, 10`
- D. `4, 6, 10`

**Câu 24.** Bảng **forwarding** tại router `u` (dạng `Đích → Link đi ra`) có giá trị đúng cho 5 đích `v, w, x, y, z` lần lượt là:
- A. `(u,v), (u,w), (u,x), (u,v), (u,x)`
- B. `(u,w), (u,w), (u,w), (u,w), (u,w)`
- C. `(u,v), (u,w), (u,w), (u,v), (u,v)`
- D. `(u,v), (u,w), (u,w), (u,w), (u,v)`

**Câu 25.** Cho đồ thị 5 router `{A, B, C, D, E}` với các cạnh: `(A, B) = 2`, `(A, C) = 7`, `(B, C) = 1`, `(C, D) = 1`, `(B, D) = 5`, `(D, E) = 2`, `(C, E) = 8`. Tuyến đường ngắn nhất từ **A đến E** khi chạy **OSPF** và khi chạy **RIP** lần lượt là:
- A. OSPF: `A–B–D–E`; RIP: `A–C–E`
- B. OSPF: `A–B–C–D–E`; RIP: `A–C–E`
- C. OSPF: `A–C–E`; RIP: `A–B–C–D–E`
- D. Cả OSPF và RIP đều chọn `A–B–C–D–E`

**Câu 26.** Trong thuật toán **Distance Vector** (ví dụ RIP), hiện tượng *"tin xấu lan truyền chậm — đếm đến vô cực (count-to-infinity)"* xảy ra khi nào và cơ chế nào trong slide dùng để hạn chế vòng lặp 2 nút?
- A. Khi chi phí liên kết giảm mạnh; khắc phục bằng Link-State flooding.
- B. Khi chi phí liên kết tăng mạnh (hoặc liên kết đứt); giảm thiểu vòng lặp ping-pong bằng *poison reverse* (và giới hạn `16 hop = ∞` trong RIP).
- C. Khi bộ đệm đầu vào bị HOL blocking; khắc phục bằng WFQ.
- D. Khi bảng MAC của Switch hết TTL; khắc phục bằng ARP Reply.

---

## Dạng 7: Phát hiện & Sửa lỗi — Parity 2D & CRC (Câu 27–30) `[TRỌNG TÂM CK]`

**Câu 27.** Cho ma trận dữ liệu 4 hàng × 5 cột cùng các bit **Parity 2 chiều chẵn (even parity)** bên dưới (đánh số hàng từ 1 trên xuống, cột từ 1 trái sang). Giả sử chỉ có tối đa 1 bit bị lỗi, hãy xác định tọa độ bit lỗi:

```text
1 1 0 0 1 | 1
0 1 1 1 1 | 1
1 0 1 1 0 | 1
0 0 0 1 1 | 0
----------+--
0 0 0 0 1 | 1
```

- A. Không có lỗi xảy ra
- B. Hàng 2, Cột 4
- C. Hàng 2, Cột 3
- D. Hàng 3, Cột 4

**Câu 28.** Với chuỗi dữ liệu `D = 10110101` và chuỗi sinh `G = 1011`, giá trị phần dư **CRC (`R`)** đính kèm theo `D` là:
- A. `011`
- B. `101`
- C. `100`
- D. `010`

**Câu 29.** Xét hệ thống dùng CRC với đa thức sinh **`G = 10011`**. Ở bên nhận, chuỗi bit $\langle D, R \rangle$ nào sau đây **không phát hiện lỗi**?
- A. `11010010111`
- B. `11010010101`
- C. `11010010100`
- D. `11010010001`

**Câu 30.** So sánh các kỹ thuật phát hiện/sửa lỗi tầng liên kết và vận chuyển, phát biểu nào sau đây là **ĐÚNG**?
- A. Internet Checksum có thể phát hiện và tự sửa được 1 bit lỗi đơn.
- B. CRC với bộ sinh $G$ có độ dài $r + 1$ bit có thể phát hiện mọi cụm lỗi liên tiếp có độ dài nhỏ hơn $r + 1$ bit; khi Ethernet phát hiện lỗi CRC thì hủy bỏ frame.
- C. Parity 1 chiều vừa phát hiện vừa sửa được mọi lỗi 1 bit.
- D. Nếu kiểm tra CRC cho phần dư bằng 0 thì chắc chắn 100% không có bất kỳ tổ hợp bit lỗi nào xảy ra.

---

## Dạng 8: Đa truy cập (ALOHA, CSMA/CD) & ARP / Ethernet (Câu 31–33) `[TRỌNG TÂM CK]`

**Câu 31.** Vì sao hiệu suất cực đại của **Pure ALOHA** ($\approx 18\%$) chỉ bằng một nửa so với **Slotted ALOHA** ($\approx 37\%$)?
- A. Vì Pure ALOHA bắt buộc lắng nghe sóng mang trước khi truyền.
- B. Vì Pure ALOHA không đồng bộ khe thời gian nên một frame gửi tại $t_0$ có thể đụng độ với bất kỳ frame nào bắt đầu trong khoảng $[t_0 - 1, t_0 + 1]$ (dài gấp đôi 1 frame-time).
- C. Vì Slotted ALOHA có cơ chế hủy truyền ngay khi phát hiện đụng độ như CSMA/CD.
- D. Vì Pure ALOHA chia kênh theo tần số cố định.

**Câu 32.** Trong thuật toán **CSMA/CD** của Ethernet, sau khi NIC đang truyền thì phát hiện có tín hiệu đụng độ khác, chuỗi hành động đúng tiếp theo là:
- A. Tiếp tục truyền hết frame hiện tại rồi gửi ACK yêu cầu bên kia truyền lại.
- B. Hủy bỏ việc truyền, phát tín hiệu tắc nghẽn (*jam signal*), thực hiện **Binary Exponential Backoff** (chờ ngẫu nhiên $K \times 512$ bit-time với $K \in \{0, \dots, 2^m - 1\}$), sau đó quay lại lắng nghe kênh.
- C. Chờ cố định đúng `512 ms` rồi truyền ngay không cần nghe kênh.
- D. Gửi thông điệp ARP Broadcast để hỏi kênh rảnh.

**Câu 33.** Host A (`192.168.20.15/24`) muốn gửi gói tin tới Host B (`192.168.20.88/24`). Bảng ARP của A hiện chưa có mục cho `192.168.20.88` (chỉ có mục của Default Gateway `192.168.20.1`). Hành động đầu tiên của A là gì và Switch nối với A sẽ xử lý frame đó ra sao?
- A. A gửi thẳng frame tới MAC của Default Gateway; Switch chuyển tiếp riêng cho Router.
- B. A gửi **ARP Request** với MAC đích `FF-FF-FF-FF-FF-FF`; Switch **flood** frame ra tất cả các cổng trừ cổng nhận vào từ A.
- C. A gửi **ARP Reply** với IP đích `255.255.255.255`; Switch chỉ gửi cho B.
- D. A hủy gói tin vì không biết MAC của B.

---

## Dạng 9: Switch tự học & Truy vết MAC/IP qua Router vs Switch (Câu 34–38) `[TRỌNG TÂM CK]`

*(Dữ liệu dùng chung cho Câu 34–35)*: Xét mạng LAN gồm **2 Switch nối tiếp** (`SW1` cổng `4` nối với `SW2` cổng `1`):
- `SW1` nối với: `P1` (cổng `1`), `P2` (cổng `2`), `P3` (cổng `3`), và sang `SW2` (cổng `4`).
- `SW2` nối với: sang `SW1` (cổng `1`), `Q1` (cổng `2`), `Q2` (cổng `3`), `Q3` (cổng `4`).

Ban đầu tại `t = 0`, bảng MAC của cả `SW1` và `SW2` đều **trống**. Cột thứ ba trong bảng ghi **nhãn thời gian `t`** tại thời điểm Switch học/cập nhật mục đó (theo quy ước bảng bài tập đề UIT, khác với bộ đếm ngược `TTL = 60` trên slide). Lần lượt xảy ra các trao đổi hai chiều (mỗi cặp gồm gửi đi rồi trả lời ngay):
- `t = 1`: `P1 ↔ Q2`
- `t = 2`: `P3 ↔ P1`
- `t = 3`: `P2 ↔ Q3`

**Câu 34.** Ngay sau thời điểm `t = 2`, bảng MAC của **`SW2`** chứa những dòng nào (dạng `MAC | Cổng | Nhãn t`)?
- A. `(P1, 1, 1)`, `(Q2, 3, 1)`
- B. `(P1, 1, 2)`, `(Q2, 3, 1)`, `(P3, 1, 2)`
- C. `(P1, 1, 1)`, `(Q2, 3, 1)`, `(P3, 3, 2)`
- D. Chỉ có `(Q2, 3, 1)`

**Câu 35.** Giả sử tại `t = 4`, máy **`Q1` gửi 1 frame tới `Q3`**. Khi `SW2` nhận frame này, `SW2` sẽ làm gì?
- A. Flood ra tất cả các cổng (kể cả cổng `2`).
- B. Flood ra tất cả các cổng trừ cổng `2` (tức đẩy cả sang `SW1`).
- C. Chỉ chuyển tiếp chọn lọc ra **cổng `4`** (tới `Q3`), đồng thời học `(Q1, 2, 4)`.
- D. Bỏ frame vì `Q1` và `Q3` cùng nằm trên `SW2`.

*(Dữ liệu dùng chung cho Câu 36–37)*: Cho mô hình `Host A — Switch 1 — Router R — Switch 2 — Host B`:
- `Host A`: `IP = 10.1.1.10`, `MAC = AA-AA-AA-00-00-01`
- `Router R` cổng trái (LAN 1): `IP = 10.1.1.1`, `MAC = RR-RR-RR-00-00-11`
- `Router R` cổng phải (LAN 2): `IP = 10.2.2.1`, `MAC = RR-RR-RR-00-00-22`
- `Host B`: `IP = 10.2.2.20`, `MAC = BB-BB-BB-00-00-02`

**Câu 36.** `Host A` gửi datagram tới `Host B`. Xác định `IP nguồn, IP đích, MAC nguồn, MAC đích` của frame tại đoạn cáp **giữa `Switch 2` và `Host B`** (sau khi đi qua Router R):
- A. `IP: 10.2.2.1 → 10.2.2.20`; `MAC: RR-RR-RR-00-00-22 → BB-BB-BB-00-00-02`
- B. `IP: 10.1.1.10 → 10.2.2.20`; `MAC: RR-RR-RR-00-00-22 → BB-BB-BB-00-00-02`
- C. `IP: 10.1.1.10 → 10.2.2.20`; `MAC: AA-AA-AA-00-00-01 → BB-BB-BB-00-00-02`
- D. `IP: 10.1.1.10 → 10.2.2.20`; `MAC: RR-RR-RR-00-00-11 → BB-BB-BB-00-00-02`

**Câu 37.** Tiếp theo, **`Host B` gửi phản hồi về `Host A`**. Khi `Host A` nhận frame trên đoạn giữa `Switch 1` và `Host A`, **MAC nguồn** của frame đó là địa chỉ nào? Và nếu **thay `Router R` bằng một `Switch 3`** (giả sử A và B cùng subnet), khi A gửi B tại đoạn giữa `Switch 2` và `Host B` thì **MAC nguồn** là gì?
- A. `BB-BB-BB-00-00-02` và `RR-RR-RR-00-00-22`
- B. `RR-RR-RR-00-00-11` và `AA-AA-AA-00-00-01`
- C. `RR-RR-RR-00-00-22` và `AA-AA-AA-00-00-01`
- D. `RR-RR-RR-00-00-11` và `BB-BB-BB-00-00-02`

**Câu 38.** Cho sơ đồ mạng gồm 2 Router (`R1` nối trực tiếp `R2`):
- Nhánh trái `R1` nối `Switch 1`, trên `Switch 1` cắm `3 PC`.
- Nhánh phải `R2` nối `Hub 1`, trên `Hub 1` cắm `2 PC`.
Số lượng **Broadcast Domain (BD)** và **Collision Domain (CD)** của sơ đồ này lần lượt là:
- A. `3 BD` và `6 CD`
- B. `3 BD` và `5 CD`
- C. `2 BD` và `6 CD`
- D. `3 BD` và `7 CD`

---

## Dạng 10: Lệnh mạng thực hành & Kiến thức mở rộng B/C (Câu 39–40)

**Câu 39.** Ghép đúng 4 lệnh Windows sau với công dụng tương ứng:
1. `ipconfig /all` | 2. `ping` | 3. `tracert` | 4. `arp -a`
- (a) Liệt kê các router trung gian trên đường đi từ nguồn tới đích bằng cách tăng dần TTL.
- (b) Hiển thị bảng ánh xạ địa chỉ IP sang địa chỉ MAC trong mạng LAN.
- (c) Hiển thị IPv4, Subnet Mask, Default Gateway, DNS và Physical Address (MAC) của card mạng.
- (d) Kiểm tra khả năng liên lạc đầu–cuối bằng gói ICMP Echo Request/Reply.
- A. `1-c, 2-d, 3-a, 4-b`
- B. `1-c, 2-a, 3-d, 4-b`
- C. `1-b, 2-d, 3-a, 4-c`
- D. `1-c, 2-d, 3-b, 4-a`

**Câu 40.** Phát biểu nào sau đây là **ĐÚNG** khi so sánh **IPv6** với **IPv4** và tổng hợp kịch bản truy cập trang web (T4 tr.77–81, T5 tr.84–89)?
- A. IPv6 dùng địa chỉ 128 bit (16 byte), header cố định 40 byte, bỏ header checksum và không phân mảnh tại router trung gian; khi một laptop mới cắm vào mạng truy cập web, thứ tự chuẩn là `DHCP → ARP → DNS → TCP → HTTP`.
- B. IPv6 dùng địa chỉ 64 bit và bắt buộc router trung gian phải phân mảnh khi vượt MTU.
- C. Máy mới cắm vào LAN luôn gửi DNS trước rồi mới chạy DHCP để xin IP.
- D. Giao thức SDN dùng OpenFlow chạy trên UDP để các router tự tính bảng định tuyến độc lập không cần bộ điều khiển.

---

# PHẦN 2: LỜI GIẢI CHI TIẾT TỪNG BƯỚC (KHÔNG NHẢY BƯỚC)

### Dạng 1 — TCP Điều khiển tắc nghẽn (Câu 1–5)

- **Câu 1 — Đáp án C (`t = 20 → 21`):**
  - `t = 4 → 5`: `cwnd` tăng `8 → 9` (chuyển Slow Start sang Congestion Avoidance vì đạt `ssthresh = 8`, không phải mất gói).
  - `t = 12 → 13`: tụt `16 → 1` $\Rightarrow$ **Timeout**.
  - **`t = 20 → 21`**: tụt `12 → 9` (không tụt về 1; đúng bằng `12/2 + 3 = 6 + 3 = 9` theo quy ước Fast Recovery TCP Reno của slide) $\Rightarrow$ **3 duplicate ACKs**.
  - `t = 24 → 25`: tụt `12 → 1` $\Rightarrow$ **Timeout**.
- **Câu 2 — Đáp án A (`8` và `6`):**
  - Trước `t = 15`, sự kiện mất gói gần nhất là Timeout tại `t = 12 → 13` (đỉnh `cwnd = 16`) $\Rightarrow \text{ssthresh} = 16 / 2 = \mathbf{8}$.
  - Trước `t = 22`, sự kiện mất gói gần nhất là 3 duplicate ACKs tại `t = 20 → 21` (đỉnh `cwnd = 12`) $\Rightarrow \text{ssthresh} = 12 / 2 = \mathbf{6}$.
- **Câu 3 — Đáp án A (`[1–4]`, `[13–16]`, `[25–27]`):**
  - `[1–4]`: `1 → 2 → 4 → 8` (nhân đôi mỗi RTT $\Rightarrow$ Slow Start).
  - `[13–16]`: `1 → 2 → 4 → 8` (sau Timeout, nhân đôi mỗi RTT $\Rightarrow$ Slow Start).
  - `[25–27]`: `1 → 2 → 4` (sau Timeout thứ 2, nhân đôi mỗi RTT $\Rightarrow$ Slow Start).
  - Lưu ý `[21–24]` tăng tuyến tính `9 → 10 → 11 → 12` là Congestion Avoidance.
- **Câu 4 — Đáp án B (`RTT 7`):**
  - Cộng dồn số segment gửi từng RTT:
    - `t=1`: `1` (tổng `1`) | `t=2`: `2` (tổng `3`) | `t=3`: `4` (tổng `7`) | `t=4`: `8` (tổng `15`)
    - `t=5`: `9` (tổng `24`) | `t=6`: `10` (tổng `34`) | `t=7`: `11` (tổng `45`).
  - Vì $34 < 40 \le 45$, các segment từ 35 đến 45 (trong đó có **segment thứ 40**) được gửi tại **RTT 7**.
- **Câu 5 — Đáp án D (`8000 byte`):**
  - Bước 1: Cửa sổ gửi hiệu dụng $=\min(\text{cwnd}, \text{rwnd}) = \min(18, 12)\text{ MSS} = 12 \times 1000 = 12000\text{ byte}$.
  - Bước 2: Đã gửi chưa ACK `4000 byte` $\Rightarrow$ được gửi thêm tối đa $12000 - 4000 = \mathbf{8000\text{ byte}}$.

### Dạng 2 — Chia Subnet & Địa chỉ IPv4 (Câu 6–13)

- **Câu 6 — Đáp án A (`192.168.45.128` và `192.168.45.191`):**
  - `/26` $\Rightarrow$ Mask `255.255.255.192` (octet 4 biến thiên), bước nhảy $\Delta = 256 - 192 = 64$.
  - Các bội số của 64: `0, 64, 128, 192`. Vì $128 \le 137 < 192$:
    - Network ID: **`192.168.45.128`**; Broadcast: $128 + 64 - 1 = 191 \Rightarrow$ **`192.168.45.191`**.
- **Câu 7 — Đáp án D (`203.113.74.96`):**
  - Mask `.240` (`/28`), bước nhảy $\Delta = 256 - 240 = 16$. Các bội số: `0, 16, 32, 48, 64, 80, 96`.
  - Vì $80 \le 90 < 96 \Rightarrow$ subnet của `.90` là `203.113.74.80/28` (host từ `.81` đến `.94`).
  - `203.113.74.96` thuộc subnet tiếp theo (`203.113.74.96/28`) $\Rightarrow$ **KHÔNG** cùng subnet.
- **Câu 8 — Đáp án C (`150.80.159.0/19`):**
  - Mask `255.255.224.0` (`/19`), octet 3 biến thiên, $\Delta = 256 - 224 = 32$.
  - Network ID: `150.80.128.0`; Broadcast: `150.80.(128+32-1).255 = 150.80.159.255`.
  - Dải host hợp lệ: `150.80.128.1` – `150.80.159.254`.
  - Loại A (Broadcast), loại B và D (nằm ngoài subnet). **`150.80.159.0`** nằm trong dải host $\Rightarrow$ hợp lệ!
- **Câu 9 — Đáp án B (`32` mạng con và `2046` host):**
  - Lớp B mặc định `/16`; Mask `255.255.248.0` là `/21` (vì `248 = 11111000` có 5 bit 1 ở octet 3).
  - Số bit mượn $n = 21 - 16 = 5 \Rightarrow$ số subnet $= 2^5 = \mathbf{32}$.
  - Số bit host $h = 32 - 21 = 11 \Rightarrow$ số host dùng được $= 2^{11} - 2 = 2048 - 2 = \mathbf{2046}$.
- **Câu 10 — Đáp án A (`255.255.255.128` và `10.20.9.15`):**
  - Yêu cầu lớn nhất là `115` host: $2^6 - 2 = 62 < 115$; $2^7 - 2 = 126 \ge 115 \Rightarrow$ cần $h = 7$ bit host $\Rightarrow$ prefix mới **`/25`** (`255.255.255.128`).
  - Từ `/23` chia sang `/25` mượn $2$ bit $\Rightarrow$ được $4 \ge 3$ mạng con bằng nhau: `10.20.8.0/25`, `10.20.8.128/25`, `10.20.9.0/25`, `10.20.9.128/25`.
  - `10.20.8.127` là Broadcast của mạng 1 (loại B); **`10.20.9.15`** là host hợp lệ thuộc mạng 3 (`10.20.9.1`–`10.20.9.126`).
- **Câu 11 — Đáp án B (`172.16.16.0/21`):**
  - LAN 1 (`260 + 1 = 261` IP): vượt quá `/24` (254) $\Rightarrow$ cần `/23` = **512 địa chỉ**.
  - LAN 2 (`260 + 1 = 261` IP): cần `/23` = **512 địa chỉ**.
  - LAN 3 (`120 + 1 = 121` IP): đủ với `/25` ($2^7 - 2 = 126 \ge 121$) = **128 địa chỉ**.
  - 2 đường nối giữa 3 Router (`R1—R2`, `R2—R3`): mỗi đường `/30` = `4` địa chỉ $\Rightarrow$ **8 địa chỉ**.
  - Tổng tối thiểu $= 512 + 512 + 128 + 8 = \mathbf{1160\text{ địa chỉ}}$.
  - Khối `/22` chỉ có `1024 < 1160` (loại A, D); cần tối thiểu **`/21`** (`2048` địa chỉ). Loại C vì `172.32.0.0` là **Public IP** (Private lớp B chỉ từ `172.16` đến `172.31`). Chọn **B (`172.16.16.0/21`)**.
- **Câu 12 — Đáp án C (`192.168.10.201`):**
  - `/29` $\Rightarrow$ Mask `.248`, $\Delta = 256 - 248 = 8$. Bội số của 8 gần 202: $25 \times 8 = 200$.
  - Subnet là `192.168.10.200/29` (Broadcast `.207`, dải host hợp lệ `.201` – `.206`).
  - Default Gateway phải là host hợp lệ trong cùng subnet $\Rightarrow$ loại `.200` (NetID), `.207` (Broadcast), `.1` (khác subnet) $\Rightarrow$ chọn **`192.168.10.201`**.
- **Câu 13 — Đáp án B (`12`):**
  - Switch không cần IP để chuyển tiếp tầng 2. Đếm từng interface tầng 3:
    - LAN 1: `2 PC + 1 cổng R1 = 3` IP.
    - Link `R1 — R2`: `1 cổng R1 + 1 cổng R2 = 2` IP.
    - LAN 2: `2 PC + 1 cổng R2 = 3` IP.
    - Link `R2 — R3`: `1 cổng R2 + 1 cổng R3 = 2` IP.
    - LAN 3: `1 PC + 1 cổng R3 = 2` IP.
  - Tổng $= 3 + 2 + 3 + 2 + 2 = \mathbf{12\text{ IP}}$.

### Dạng 3 — LPM & `route print` (Câu 14–15)

- **Câu 14 — Đáp án C (`Interface 2`):**
  - So khớp IP đích `11010010 00101100 01001001 11000011`:
    - Dòng 0 (20 bit `...0100`): **khớp 20 bit**.
    - Dòng 1 (23 bit `...0100101`): **KHÔNG khớp** (bit thứ 23 của đích là `0`, của bảng là `1`).
    - Dòng 2 (22 bit `...010010`): **khớp 22 bit**.
    - Dòng 3: khớp 0 bit.
  - Tiền tố dài nhất khớp là **22 bit** $\Rightarrow$ **Interface 2**.
- **Câu 15 — Đáp án B (`10.10.5.42` và `10.10.5.1`):**
  - Cột `Interface` ở tuyến mặc định và dòng host route `10.10.5.42 / 255.255.255.255 → 127.0.0.1` xác nhận IP máy Y là **`10.10.5.42`**.
  - Dòng `0.0.0.0 / 0.0.0.0` có cột `Gateway = 10.10.5.1` $\Rightarrow$ Default Gateway là **`10.10.5.1`**.

### Dạng 4 — Phân mảnh IPv4 (Câu 16–18)

- **Câu 16 — Đáp án B:**
  - Bước 1: Payload gốc $= 4500 - 20 = 4480\text{ byte}$.
  - Bước 2: $\text{MTU} - 20 = 1380$, chia 8 dư 4 $\Rightarrow P_{\max} = \lfloor 1380/8 \rfloor \times 8 = 172 \times 8 = \mathbf{1376\text{ byte}}$ (loại C).
  - Bước 3: $3 \times 1376 = 4128 < 4480 \Rightarrow$ cần **4 mảnh** (loại A):
    - Mảnh 1: payload `1376`, `Total = 1396`, `MF = 1`, `Offset = 0`.
    - Mảnh 2: payload `1376`, `Total = 1396`, `MF = 1`, `Offset = 172`.
    - **Mảnh 3:** payload `1376`, `Total = 1396`, **`MF = 1`**, **`Offset = 344`**.
    - Mảnh 4: payload $4480 - 4128 = 352$, `Total = 352 + 20 = 372 byte` (loại D), `MF = 0`, `Offset = 516`.
- **Câu 17 — Đáp án C (`MTU = 1220 byte`, `Payload = 3280 byte`):**
  - Mảnh 3 là mảnh cuối (`MF = 0`) $\Rightarrow$ có `2` mảnh bằng nhau đứng trước nó.
  - Tổng payload đứng trước mảnh 3: $300 \times 8 = 2400\text{ byte}$.
  - Payload mỗi mảnh trước: $2400 / 2 = 1200\text{ byte} \Rightarrow \mathbf{MTU} = 1200 + 20 = \mathbf{1220\text{ byte}}$.
  - Payload mảnh 3: $900 - 20 = 880\text{ byte} \Rightarrow$ **Tổng payload gốc** $= 2400 + 880 = \mathbf{3280\text{ byte}}$.
- **Câu 18 — Đáp án A (`600, 600, 300` byte):**
  - Payload mảnh 1 $= (75 - 0) \times 8 = \mathbf{600\text{ byte}}$.
  - Payload mảnh 2 $= (150 - 75) \times 8 = \mathbf{600\text{ byte}}$.
  - Payload mảnh 3 $= 1500 - (600 + 600) = \mathbf{300\text{ byte}}$.

### Dạng 5 — DHCP & NAT (Câu 19–21)

- **Câu 19 — Đáp án C:** DHCP **không** cấp địa chỉ MAC (Physical Address); MAC được nhà sản xuất ghi sẵn trên NIC. Các ý A, B, D đều đúng theo T4 tr.59–63.
- **Câu 20 — Đáp án B:** Chiều về `WAN → LAN`: giữ nguyên `Source = (93.184.216.34, 80)`; tra đích `(113.160.22.9, 6002)` ở cột WAN khớp dòng 2 $\Rightarrow$ thay đích thành **`(192.168.1.8, 44100)`**.
- **Câu 21 — Đáp án B:** Chiều đi `LAN → WAN`: tra nguồn `(192.168.1.5, 44100)` ở cột LAN khớp dòng 1 $\Rightarrow$ thay nguồn thành **`(113.160.22.9, 6001)`**, giữ nguyên đích `(93.184.216.34, 80)`.

### Dạng 6 — Dijkstra, OSPF/RIP & Distance Vector (Câu 22–26)

- **Bảng chạy Dijkstra cho Câu 22–24:**

| Bước | $N'$ | $D(v), p(v)$ | $D(w), p(w)$ | $D(x), p(x)$ | $D(y), p(y)$ | $D(z), p(z)$ |
|---:|---|---|---|---|---|---|
| **0** | `u` | 4, u | **2, u** | 6, u | $\infty$ | $\infty$ |
| **1** | `uw` | **4, u** *(min(4, 2+5))* | — | 4, w *(min(6, 2+2))* | 9, w *(2+7)* | $\infty$ |
| **2** | `uwv` | — | — | **4, w** | 6, v *(min(9, 4+2))* | $\infty$ |
| **3** | `uwvx` | — | — | — | **6, v** *(min(6, 4+4))* | 10, x *(4+6)* |
| **4** | `uwvxy` | — | — | — | — | **9, y** *(min(10, 6+3))* |
| **5** | `uwvxyz` | — | — | — | — | — |

- **Câu 22 — Đáp án A (`4, 2, 6, ∞, ∞`):** Đọc trực tiếp hàng Bước 0 (chỉ các cạnh nối trực tiếp với `u`).
- **Câu 23 — Đáp án B (`4, 6, 9`):** $D(x)=4$ (`u→w→x`), $D(y)=6$ (`u→v→y`), $D(z)=9$ (`u→v→y→z`).
- **Câu 24 — Đáp án C:** Truy ngược bước đầu tiên từ `u`:
  - `v`: `u→v` $\Rightarrow (u, v)$ | `w`: `u→w` $\Rightarrow (u, w)$ | `x`: `u→w→x` $\Rightarrow (u, w)$ | `y`: `u→v→y` $\Rightarrow (u, v)$ | `z`: `u→v→y→z` $\Rightarrow (u, v)$.
- **Câu 25 — Đáp án B:**
  - **OSPF** (tính theo trọng số cạnh): `A–B–C–D–E` có tổng chi phí $2 + 1 + 1 + 2 = \mathbf{6}$ (nhỏ hơn `A–B–D–E = 9`, `A–C–D–E = 10`, `A–C–E = 15`).
  - **RIP** (tính theo số hop, mỗi cạnh = 1): **`A–C–E`** chỉ mất **2 hop** (ít hơn mọi tuyến 3 hop và 4 hop).
- **Câu 26 — Đáp án B:** Theo T4 tr.117, 128, khi chi phí cạnh tăng vọt hoặc đứt, hai nút láng giềng có thể định tuyến vòng qua nhau tăng dần từng bước (*count-to-infinity*); *poison reverse* và giới hạn `16 hop = ∞` trong RIP giúp hạn chế vòng lặp này.

### Dạng 7 — Parity 2D & CRC (Câu 27–30)

- **Câu 27 — Đáp án B (`Hàng 2, Cột 4`):**
  - Kiểm tra hàng (even parity, gồm cả bit cuối):
    - Hàng 1: `1+1+0+0+1 + 1 = 4` (chẵn, ĐÚNG).
    - **Hàng 2:** `0+1+1+1+1 + 1 = 5` (**LẺ — LỖI!**).
    - Hàng 3: `1+0+1+1+0 + 1 = 4` (chẵn, ĐÚNG).
    - Hàng 4: `0+0+0+1+1 + 0 = 2` (chẵn, ĐÚNG).
  - Kiểm tra cột (gồm bit parity hàng cuối):
    - Cột 1 (`2`), Cột 2 (`2`), Cột 3 (`2`), **Cột 4 (`3` — LẺ, LỖI!)**, Cột 5 (`4`).
  - Giao điểm: **Hàng 2, Cột 4** (sửa `1 → 0`).
- **Câu 28 — Đáp án C (`100`):**
  - $G = \texttt{1011}$ (4 bit $\Rightarrow r = 3$) $\Rightarrow D \cdot 2^3 = \texttt{10110101000}$.
  - Chia XOR từng bước:
    - `1011 ⊕ 1011 = 0000` $\to$ hạ `0`: `0000` $\to$ hạ `1`: `0001` $\to$ hạ `0`: `0010` $\to$ hạ `1`: `0101` $\to$ hạ `0`: `1010`
    - `1010 ⊕ 1011 = 0001` $\to$ hạ `0`: `0010` $\to$ hạ `0`: `0100` $\Rightarrow$ **Phần dư $R = \texttt{100}$**.
- **Câu 29 — Đáp án B (`11010010101`):**
  - Chia XOR trực tiếp `11010010101` cho `G = 10011` (không thêm 0):
    - `11010 ⊕ 10011 = 01001` $\to$ hạ `0`: `10010`
    - `10010 ⊕ 10011 = 00001` $\to$ hạ `1`: `00011` $\to$ hạ `0`: `00110` $\to$ hạ `1`: `01101` $\to$ hạ `0`: `11010`
    - `11010 ⊕ 10011 = 01001` $\to$ hạ `1`: `10011`
    - `10011 ⊕ 10011 = 00000` $\Rightarrow$ **dư `0000`** (không phát hiện lỗi).
  - Các phương án A, C, D lần lượt cho phần dư `0010`, `0001`, `0100` (đều khác 0 $\Rightarrow$ có lỗi).
- **Câu 30 — Đáp án B:** Checksum và Parity 1D chỉ phát hiện lỗi, không sửa lỗi (loại A, C); không phương pháp phát hiện lỗi nào bảo đảm 100% không bỏ sót mọi tổ hợp lỗi (loại D, T5 tr.12).

### Dạng 8 — Đa truy cập & ARP (Câu 31–33)

- **Câu 31 — Đáp án B:** Theo T5 tr.28, Pure ALOHA không đồng bộ thời gian nên vùng dễ xung đột kéo dài $[t_0 - 1, t_0 + 1]$ (độ rộng 2 frame-time), làm hiệu suất tối đa giảm một nửa còn $1/(2e) \approx 18\%$.
- **Câu 32 — Đáp án B:** Đúng nguyên văn bước 4–5 của thuật toán CSMA/CD Ethernet tại T5 tr.32.
- **Câu 33 — Đáp án B:** `192.168.20.15/24` và `192.168.20.88/24` **cùng mạng con** `192.168.20.0/24` nên A cần MAC trực tiếp của B (không gửi qua Default Gateway). A broadcast **ARP Request** với MAC đích `FF-FF-FF-FF-FF-FF`, và Switch flood frame này ra mọi cổng trừ cổng nhận vào (T5 tr.45, 67).

### Dạng 9 — Switch tự học, Truy vết MAC/IP & Domain (Câu 34–38)

- **Câu 34 — Đáp án A (`(P1, 1, 1)`, `(Q2, 3, 1)`):**
  - Tại `t = 1: P1 ↔ Q2`:
    - `P1 → Q2`: `SW1` học `(P1, 1, 1)`, chưa biết `Q2` nên flood sang `SW2` (cổng `4→1`). `SW2` học **`(P1, 1, 1)`**, flood tới `Q2`.
    - `Q2 → P1`: `SW2` học **`(Q2, 3, 1)`**, đã biết `P1` ở cổng `1` nên đẩy riêng qua cổng `1→4`. `SW1` học `(Q2, 4, 1)` và giao cho `P1`.
  - Tại `t = 2: P3 ↔ P1`:
    - `P3 → P1`: `SW1` học `(P3, 3, 2)`. Vì `SW1` **đã biết `P1` ở cổng `1`** từ `t = 1`, `SW1` chỉ đẩy riêng ra cổng `1` (**KHÔNG flood sang `SW2`!**).
    - `P1 → P3`: `SW1` cập nhật `(P1, 1, 2)`, đã biết `P3` ở cổng `3` nên chỉ đẩy riêng ra cổng `3` (**vẫn KHÔNG đi sang `SW2`!**).
  - Do đó bảng của **`SW2`** hoàn toàn không thay đổi sau `t = 2`: chỉ gồm **`(P1, 1, 1)`** và **`(Q2, 3, 1)`**!
- **Câu 35 — Đáp án C:**
  - Trước đó tại `t = 3: P2 ↔ Q3`: `P2 → Q3` đi từ `SW1` sang `SW2` (do chưa biết `Q3`), rồi `Q3 → P2` đi qua `SW2` cổng `4` nên **`SW2` đã học `(Q3, 4, 3)`**!
  - Do đó tại `t = 4`, khi `Q1` gửi `Q3`, `SW2` học `(Q1, 2, 4)`, tra thấy `Q3` ở cổng `4` ($\neq 2$) và chỉ chuyển tiếp chọn lọc ra **cổng `4`**.
- **Câu 36 — Đáp án B:**
  - Qua Router (không NAT): `IP nguồn` và `IP đích` **giữ nguyên** là `10.1.1.10 → 10.2.2.20`.
  - Tại đoạn sau Router (LAN 2, từ Router tới B qua Switch 2 — Switch không sửa MAC): `MAC nguồn` = cổng phải Router (`RR-RR-RR-00-00-22`), `MAC đích` = `Host B` (`BB-BB-BB-00-00-02`).
- **Câu 37 — Đáp án B (`RR-RR-RR-00-00-11` và `AA-AA-AA-00-00-01`):**
  - Ý 1 (`B → A` qua Router): Trên đoạn cuối cùng (LAN 1, từ Router tới A qua Switch 1), bên phát frame lên LAN 1 là **cổng trái của Router** $\Rightarrow$ `MAC nguồn = RR-RR-RR-00-00-11`.
  - Ý 2 (thay Router bằng Switch 3): Toàn tuyến chỉ qua các Switch tầng 2 (không thiết bị nào sửa MAC) $\Rightarrow$ `MAC nguồn` vẫn giữ nguyên là `Host A` (`AA-AA-AA-00-00-01`).
- **Câu 38 — Đáp án A (`3 BD` và `6 CD`):**
  - **Broadcast Domain (BD):** Router tách BD, Switch và Hub không tách BD:
    1. Toàn nhánh trái `R1` (`Switch 1` + 3 PC) = `1 BD`.
    2. Đoạn nối trực tiếp `R1 — R2` = `1 BD`.
    3. Toàn nhánh phải `R2` (`Hub 1` + 2 PC) = `1 BD`.
    $\Rightarrow$ Tổng = **`3 BD`**.
  - **Collision Domain (CD):** Router và Switch tách CD theo từng cổng/đoạn dây; Hub gom chung toàn bộ nhánh cắm vào nó thành 1 CD:
    - 3 đoạn dây từ `Switch 1` đến 3 PC = `3 CD`.
    - 1 đoạn dây `Switch 1 — R1` = `1 CD`.
    - 1 đoạn dây `R1 — R2` = `1 CD`.
    - Nhánh `R2 — Hub 1 — 2 PC` (chung 1 Hub) = `1 CD`.
    $\Rightarrow$ Tổng $= 3 + 1 + 1 + 1 = \mathbf{6\text{ CD}}$.

### Dạng 10 — Lệnh mạng & Kiến thức mở rộng (Câu 39–40)

- **Câu 39 — Đáp án A (`1-c, 2-d, 3-a, 4-b`):** Đúng chức năng 4 lệnh Windows tiêu chuẩn.
- **Câu 40 — Đáp án A:** Đúng theo T4 tr.77–78 (IPv6 128-bit = 16 byte, header cố định 40 byte, bỏ checksum, không phân mảnh tại router) và T5 tr.84–89 (thứ tự `DHCP → ARP → DNS → TCP → HTTP`). Loại B (IPv6 128 bit, không phân mảnh ở router), loại C (phải có IP/DNS server từ DHCP trước mới gửi truy vấn DNS), loại D (OpenFlow chạy trên **TCP** và có bộ điều khiển tập trung logic, T4 tr.147).

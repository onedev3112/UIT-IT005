import hashlib, json, os, re, urllib.parse

BASE = r"d:\UIT\IT005"
AUDIT = os.path.join(BASE, "tmp", "study_audit")
OUT = os.path.join(BASE, "output")

errors = []

# 1. Verify SHA256 of 6 new PDFs
with open(os.path.join(AUDIT, "ck_manifest.json"), encoding="utf-8") as f:
    manifest = json.load(f)
for item in manifest:
    p = os.path.join(BASE, item["path"].replace("/", os.sep))
    if not os.path.exists(p):
        errors.append(f"Missing source PDF: {p}")
        continue
    sha = hashlib.sha256(open(p, "rb").read()).hexdigest()
    if sha != item["sha256"]:
        errors.append(f"SHA mismatch for {item['code']}")
print(f"[1] Source PDFs verified: {len(manifest)}/6 intact")

# 2. Verify classification JSON counts = 161 and matches LO_TRINH Mục 6
with open(os.path.join(AUDIT, "ck_question_classification.json"), encoding="utf-8") as f:
    cls = json.load(f)

expected_lens = {"CK22": 40, "CK_DE1": 40, "CK_DE2": 40, "CK_C1": 41}
total_q = 0
for exam, n in expected_lens.items():
    qs = [x["q"] for x in cls[exam]]
    if qs != list(range(1, n + 1)):
        errors.append(f"Bad question numbering in JSON for {exam}")
    total_q += len(qs)
assert total_q == 161

# Parse section 6 table of LO_TRINH_ON_NMMMT_CUOI_KY.md
lo_trinh = open(os.path.join(OUT, "LO_TRINH_ON_NMMMT_CUOI_KY.md"), encoding="utf-8").read()
sec6 = lo_trinh.split("## 6. Đối chiếu đầy đủ 161 lượt câu")[1].split("## 7.")[0]
exam_map = {"CK22": "CK22", "CK-DE1": "CK_DE1", "CK-DE2": "CK_DE2", "CK-C1": "CK_C1"}
for md_name, json_name in exam_map.items():
    m = re.search(rf"\|\s*\*\*{re.escape(md_name)}\*\*.*?\|(.+)\n", sec6)
    if not m:
        errors.append(f"Section 6 row missing for {md_name}")
        continue
    row_text = m.group(1)
    # Remove parenthetical annotations like *(in "40")* or *(OSI)*
    cleaned = re.sub(r"\*\([^)]*\)\*", "", row_text)
    cleaned = re.sub(r"Ch[123]:", "", cleaned)
    nums = [int(x) for x in re.findall(r"\b\d+\b", cleaned)]
    exp = list(range(1, expected_lens[json_name] + 1))
    if sorted(nums) != exp:
        missing = sorted(set(exp) - set(nums))
        dups = [x for x in set(nums) if nums.count(x) > 1]
        extra = sorted(set(nums) - set(exp))
        errors.append(f"Section 6 mismatch for {md_name}: missing={missing}, dups={dups}, extra={extra}")
    else:
        print(f"[2] Section 6 exact match for {md_name}: {len(nums)}/{len(exp)} unique questions")

# 3. Verify all local markdown links in the 4 new output files
new_files = [
    "LO_TRINH_ON_NMMMT_CUOI_KY.md",
    "TONG_HOP_KIEN_THUC_VA_BAY_DE_CUOI_KY.md",
    "CONG_THUC_VA_QUY_TRINH_GIAI_CUOI_KY.md",
    "NGAN_HANG_BAI_TAP_CUOI_KY.md",
]
link_count = 0
for fname in new_files:
    fpath = os.path.join(OUT, fname)
    txt = open(fpath, encoding="utf-8").read()
    for m in re.finditer(r"\[[^\]]+\]\(([^)]+)\)", txt):
        target = m.group(1).strip()
        if target.startswith(("http://", "https://", "#")):
            continue
        decoded = urllib.parse.unquote(target.strip("<>"))
        resolved = os.path.normpath(os.path.join(OUT, decoded))
        link_count += 1
        if not os.path.exists(resolved):
            errors.append(f"Broken link in {fname}: {target} -> {resolved}")
print(f"[3] Local markdown links checked across 4 new files: {link_count}")

# 4. Verify NGAN_HANG has exact 40 questions in Part 1 and 40 answers in Part 2
nh = open(os.path.join(OUT, "NGAN_HANG_BAI_TAP_CUOI_KY.md"), encoding="utf-8").read()
p1, p2 = nh.split("# PHẦN 2:")
q_p1 = [int(x) for x in re.findall(r"\*\*Câu (\d+)\.\*\*", p1)]
q_p2 = [int(x) for x in re.findall(r"- \*\*Câu (\d+) — Đáp án [ABCD]", p2)]
if q_p1 != list(range(1, 41)):
    errors.append(f"Part 1 question list mismatch: {q_p1}")
if q_p2 != list(range(1, 41)):
    errors.append(f"Part 2 answer list mismatch: {q_p2}")
print(f"[4] Question bank verified: Part1={len(q_p1)}/40, Part2={len(q_p2)}/40")

if errors:
    print("\nERRORS FOUND:")
    for e in errors:
        print("  -", e)
    raise SystemExit(1)
else:
    print("\nALL AUTOMATED CHECKS PASSED!")

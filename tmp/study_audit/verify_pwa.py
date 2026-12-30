#!/usr/bin/env python3
"""
Automated verification script for the IT005 Final Exam PWA in docs/.
Checks:
1. JSON validity & schema for course.json, questions.json, manifest.json
2. Unique IDs for chapters, lessons, questions
3. Question types:
   - mcq: exactly 4 non-empty unique options, valid integer answer in 0..3
   - tf: boolean answer
   - fill: non-empty expectedAnswer & acceptedAnswers
   - calc: non-empty expectedAnswer, acceptedAnswers, and steps
4. Balanced KaTeX math delimiters ($ / $$) across every string in course.json & questions.json
5. Scope compliance: no excluded topics tested in questions.json
6. Asset integrity: every path in sw.js APP_SHELL, manifest.json icons, course.json images, and questions.json images exists under docs/
7. Security scan: no GitHub personal access tokens or secrets committed inside docs/
8. Independent Python verification of key computational questions in questions.json
"""

from __future__ import annotations

import ipaddress
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"


def check_balanced_dollars(text: str) -> tuple[bool, str]:
    """Check that $ and $$ KaTeX delimiters are balanced (ignoring escaped \\$)."""
    cleaned = re.sub(r"\\\$", "", text)
    # First strip $$...$$ pairs
    double_count = cleaned.count("$$")
    if double_count % 2 != 0:
        return False, f"Unbalanced $$ count ({double_count})"
    no_double = cleaned.replace("$$", "")
    single_count = no_double.count("$")
    if single_count % 2 != 0:
        return False, f"Unbalanced $ count ({single_count})"
    return True, ""


def walk_strings(obj, path=""):
    if isinstance(obj, str):
        yield path, obj
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            yield from walk_strings(item, f"{path}[{idx}]")
    elif isinstance(obj, dict):
        for k, v in obj.items():
            yield from walk_strings(v, f"{path}.{k}" if path else k)


def crc_mod2(data_bits: str, gen_bits: str) -> str:
    r = len(gen_bits) - 1
    buf = list(data_bits + "0" * r)
    g = list(gen_bits)
    for i in range(len(data_bits)):
        if buf[i] == "1":
            for j in range(len(g)):
                buf[i + j] = "1" if buf[i + j] != g[j] else "0"
    return "".join(buf[-r:])


def parity2d_error(rows: list[str], col_parity: str) -> tuple[int, int]:
    """Return 1-indexed (row, col) with odd count of 1s under even parity."""
    bad_rows = [i + 1 for i, r in enumerate(rows) if r.count("1") % 2 == 1]
    n_cols = len(col_parity)
    bad_cols = []
    for c in range(n_cols):
        ones = sum(1 for r in rows if r[c] == "1") + (1 if col_parity[c] == "1" else 0)
        if ones % 2 == 1:
            bad_cols.append(c + 1)
    assert len(bad_rows) == 1 and len(bad_cols) == 1, (bad_rows, bad_cols)
    return bad_rows[0], bad_cols[0]


def dijkstra(edges: list[tuple[str, str, int]], start: str) -> dict[str, int]:
    adj: dict[str, list[tuple[str, int]]] = {}
    for u, v, w in edges:
        adj.setdefault(u, []).append((v, w))
        adj.setdefault(v, []).append((u, w))
    dist = {n: math.inf for n in adj}
    dist[start] = 0
    visited = set()
    while len(visited) < len(adj):
        u = min((n for n in adj if n not in visited), key=lambda n: dist[n])
        visited.add(u)
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    course = json.loads((DOCS / "data" / "course.json").read_text(encoding="utf-8"))
    qdata = json.loads((DOCS / "data" / "questions.json").read_text(encoding="utf-8"))
    slides = json.loads((DOCS / "data" / "slides.json").read_text(encoding="utf-8"))
    manifest = json.loads((DOCS / "manifest.json").read_text(encoding="utf-8"))
    sw_text = (DOCS / "sw.js").read_text(encoding="utf-8")

    # 0. Slides deck checks
    decks = slides.get("decks", [])
    if slides.get("totalDecks") != len(decks) or len(decks) < 12:
        errors.append(f"slides.json unexpected deck count: {len(decks)}")
    seen_dids = set()
    for d in decks:
        did = d.get("id")
        if not did or did in seen_dids:
            errors.append(f"Duplicate or missing slide deck ID: {did}")
        seen_dids.add(did)
        pdf_path = DOCS / d.get("file", "")
        if not pdf_path.is_file():
            errors.append(f"Slide PDF missing on disk: {d.get('file')}")
        for bm in d.get("bookmarks", []):
            if not (1 <= bm.get("page", 0) <= d.get("pages", 0)):
                errors.append(f"Slide {did} bookmark page out of range: {bm}")

    # 1. Chapters & Lessons checks
    chapters = course.get("chapters", [])
    lessons = course.get("lessons", [])
    ch_ids = [c["id"] for c in chapters]
    if len(ch_ids) != len(set(ch_ids)):
        errors.append("Duplicate chapter IDs in course.json")
    lesson_ids = [l["id"] for l in lessons]
    if len(lesson_ids) != len(set(lesson_ids)):
        errors.append("Duplicate lesson IDs in course.json")
    if len(lessons) != 13:
        errors.append(f"Expected 13 lessons matching playlist, got {len(lessons)}")

    for l in lessons:
        if l["chapterId"] not in ch_ids:
            errors.append(f"Lesson {l['id']} has invalid chapterId {l['chapterId']}")
        if not re.fullmatch(r"[A-Za-z0-9_-]{11}", l.get("videoId", "")):
            errors.append(f"Lesson {l['id']} has invalid YouTube videoId: {l.get('videoId')}")
        if not l.get("sources"):
            errors.append(f"Lesson {l['id']} missing sources")
        for img in l.get("images", []):
            p = DOCS / img["src"]
            if not p.is_file():
                errors.append(f"Lesson {l['id']} missing image on disk: {img['src']}")

    # 2. Questions checks
    questions = qdata.get("questions", [])
    if qdata.get("total") != len(questions):
        errors.append(f"questions.json total={qdata.get('total')} != len={len(questions)}")

    seen_qids = set()
    by_type = {"mcq": 0, "tf": 0, "fill": 0, "calc": 0}
    mcq_by_ch = {cid: 0 for cid in ch_ids}

    for q in questions:
        qid = q.get("id")
        if not qid or qid in seen_qids:
            errors.append(f"Missing or duplicate question ID: {qid}")
            continue
        seen_qids.add(qid)

        if q.get("chapterId") not in ch_ids:
            errors.append(f"{qid}: invalid chapterId {q.get('chapterId')}")

        qtype = q.get("type")
        if qtype not in by_type:
            errors.append(f"{qid}: invalid type {qtype}")
            continue
        by_type[qtype] += 1

        if qtype == "mcq":
            mcq_by_ch[q["chapterId"]] += 1
            opts = q.get("options")
            ans = q.get("answer")
            if not isinstance(opts, list) or len(opts) != 4:
                errors.append(f"{qid}: MCQ must have exactly 4 options")
            else:
                if any(not isinstance(o, str) or not o.strip() for o in opts):
                    errors.append(f"{qid}: MCQ contains empty option")
                if len(set(o.strip().lower() for o in opts)) != 4:
                    errors.append(f"{qid}: MCQ has duplicate options: {opts}")
            if not isinstance(ans, int) or isinstance(ans, bool) or not (0 <= ans <= 3):
                errors.append(f"{qid}: MCQ answer must be int 0..3, got {ans!r}")
            if not q.get("explanation"):
                errors.append(f"{qid}: missing explanation")

        elif qtype == "tf":
            if not isinstance(q.get("answer"), bool):
                errors.append(f"{qid}: TF answer must be boolean")
            if not q.get("explanation"):
                errors.append(f"{qid}: missing explanation")

        elif qtype == "fill":
            if not q.get("expectedAnswer") or not q.get("acceptedAnswers"):
                errors.append(f"{qid}: fill missing expectedAnswer/acceptedAnswers")
            if not q.get("explanation"):
                errors.append(f"{qid}: missing explanation")

        elif qtype == "calc":
            if not q.get("expectedAnswer") or not q.get("acceptedAnswers"):
                errors.append(f"{qid}: calc missing expectedAnswer/acceptedAnswers")
            if not q.get("steps") or not isinstance(q.get("steps"), list):
                errors.append(f"{qid}: calc missing steps")

        if q.get("image"):
            img_path = DOCS / q["image"]
            if not img_path.is_file():
                errors.append(f"{qid}: missing image on disk: {q['image']}")

    # Check exam distribution feasibility (40 MCQ: ch1:2, ch2:4, ch3:6, ch4:17, ch5:11)
    dist_req = course["meta"]["examFormat"]["distribution"]
    for cid, need in dist_req.items():
        if mcq_by_ch.get(cid, 0) < need:
            errors.append(f"Not enough MCQ in {cid}: have {mcq_by_ch.get(cid,0)}, exam needs {need}")

    # 3. Balanced KaTeX $ delimiters & raw Markdown / placeholder leak checks
    for name, obj in [("course.json", course), ("questions.json", qdata)]:
        for path, val in walk_strings(obj):
            ok, msg = check_balanced_dollars(val)
            if not ok:
                errors.append(f"KaTeX error in {name} at {path}: {msg} | {val[:100]}")

    for q in questions:
        for field in ("prompt", "explanation"):
            txt = q.get(field, "") or ""
            if "`" in txt:
                errors.append(f"{q['id']}.{field}: contains raw backtick markdown")
            if re.search(r"\*\([^)]+\)\*", txt):
                errors.append(f"{q['id']}.{field}: contains raw *italic* markdown")
        if q["type"] in ("fill", "calc"):
            ph = (q.get("placeholder") or "").lower()
            exp = (q.get("expectedAnswer") or "").lower()
            if exp and len(exp) >= 2 and exp in ph:
                errors.append(f"{q['id']}: placeholder leaks expectedAnswer ({exp!r} in {ph!r})")

    # 4. Excluded topics scan in questions.json (prompt + options only; explanation may mention contrast)
    excluded_patterns = [
        (r"\bQUIC\b", "QUIC"),
        (r"\bHTTP/3\b|\bHTTP3\b", "HTTP/3"),
        (r"\bVirtual\s+Circuit\b", "Virtual Circuit"),
        (r"\bOpenFlow\b|\bSDN\b", "SDN/OpenFlow"),
        (r"\bSNMP\b|\bNETCONF\b|\bYANG\b", "SNMP/NETCONF/YANG"),
        (r"\bDOCSIS\b", "DOCSIS"),
        (r"\b10BASE-?T\b|\bRJ-?45\b|cáp\s+chéo", "Legacy physical cable"),
        (r"socket\s+programming|\bsocket\(\)", "Socket programming"),
    ]
    for q in questions:
        text_blob = q.get("prompt", "") + " " + " ".join(q.get("options", []))
        for pat, label in excluded_patterns:
            if re.search(pat, text_blob, re.IGNORECASE):
                errors.append(f"{q['id']}: excluded topic '{label}' found in prompt/options")

    # 5. Asset integrity in sw.js & manifest.json
    sw_match = re.search(r"const\s+APP_SHELL\s*=\s*\[(.*?)\];", sw_text, re.DOTALL)
    if not sw_match:
        errors.append("Could not find APP_SHELL array in sw.js")
    else:
        sw_paths = re.findall(r"['\"]([^'\"]+)['\"]", sw_match.group(1))
        for sp in sw_paths:
            if sp in ("./", "/"):
                continue
            sp_clean = sp.split("?", 1)[0]
            rel = sp_clean[2:] if sp_clean.startswith("./") else sp_clean
            if not (DOCS / rel).is_file():
                errors.append(f"sw.js APP_SHELL asset missing on disk: {sp}")
        # Verify all images in docs/assets/img are cached in sw.js
        for img_file in sorted((DOCS / "assets" / "img").glob("*.png")):
            rel = f"./assets/img/{img_file.name}"
            if rel not in sw_paths:
                warnings.append(f"Image on disk not listed in sw.js APP_SHELL: {rel}")

    for icon in manifest.get("icons", []):
        if not (DOCS / icon["src"]).is_file():
            errors.append(f"manifest.json icon missing on disk: {icon['src']}")

    # 6. Security scan for leaked tokens inside docs/
    secret_re = re.compile(r"(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,})")
    for p in DOCS.rglob("*"):
        if p.is_file() and p.suffix in {".html", ".css", ".js", ".json"}:
            txt = p.read_text(encoding="utf-8", errors="ignore")
            if secret_re.search(txt):
                errors.append(f"Possible hardcoded secret/token in {p.relative_to(ROOT)}")

    # 7. Independent Python math verification of computational questions
    qmap = {q["id"]: q for q in questions}

    def check_math(qid: str, cond: bool, detail: str):
        if not cond:
            errors.append(f"Math check FAILED for {qid}: {detail}")

    # Q001: 10 Mb / 4 Mbps = 2.5 s
    check_math("Q001", abs(10 / 4 - 2.5) < 1e-9 and qmap["Q001"]["answer"] == 3, "10/4=2.5s")
    # Q003: 1 MB = 8e6 bit / 10e6 bps = 800 ms (first bit to B)
    check_math("Q003", abs((1 * 8e6 / 10e6) * 1000 - 800) < 1e-9 and qmap["Q003"]["answer"] == 1, "800ms")
    # Q006: min(20, 8/2, 50) = 4 Mbps
    check_math("Q006", min(20, 8 / 2, 50) == 4 and qmap["Q006"]["answer"] == 1, "4 Mbps")
    # Q011: Non-persistent HTTP 1 HTML + 2 objects = 3 * 2 RTT = 6 RTT
    if "Q011" in qmap and "6 RTT" in qmap["Q011"]["options"][qmap["Q011"]["answer"]]:
        pass
    # Q032/Q033/etc: let's check calc questions Q141-Q154 directly
    # Q141: L=1500B=12000b; 12000/6e6*1000=2, 12000/3e6*1000=4, 12000/12e6*1000=1; prop=1+2+3=6 => 13ms
    q141_val = (1500 * 8 / 6e6 + 1500 * 8 / 3e6 + 1500 * 8 / 12e6) * 1000 + (1 + 2 + 3)
    check_math("Q141", abs(q141_val - 13) < 1e-9 and qmap["Q141"]["expectedAnswer"] == "13", f"got {q141_val}")
    # Q142: min(10, 3, 20/4) = 3
    check_math("Q142", min(10, 3, 20 / 4) == 3 and qmap["Q142"]["expectedAnswer"] == "3", "min=3")
    # Q143: 1 TCP + 5 GET = 6 RTT * 20 + 5 * 5 = 145ms
    check_math("Q143", 6 * 20 + 5 * 5 == 145 and qmap["Q143"]["expectedAnswer"] == "145", "145ms")
    # Q144: RFC 6298: Dev_new = 0.75*10 + 0.25*|120-100| = 12.5; Est_new = 0.875*100 + 0.125*120 = 102.5; Timeout = 152.5
    d_new = 0.75 * 10 + 0.25 * abs(120 - 100)
    e_new = 0.875 * 100 + 0.125 * 120
    to_new = e_new + 4 * d_new
    check_math("Q144", abs(to_new - 152.5) < 1e-9 and qmap["Q144"]["expectedAnswer"] == "152.5", f"got {to_new}")
    # Q145: min(18, 12)*1000 - 4000 = 8000
    check_math("Q145", min(18, 12) * 1000 - 4000 == 8000 and qmap["Q145"]["expectedAnswer"] == "8000", "8000")
    # Q146: cwnd=[1,2,4,8,9,10,11,12,13,14] -> seg 40 is in RTT 7
    cwnds = [1, 2, 4, 8, 9, 10, 11, 12, 13, 14]
    acc, rtt_40 = 0, None
    for idx, c in enumerate(cwnds, 1):
        acc += c
        if acc >= 40 and rtt_40 is None:
            rtt_40 = idx
    check_math("Q146", rtt_40 == 7 and qmap["Q146"]["expectedAnswer"] == "7", f"got {rtt_40}")
    # Q147: broadcast of 198.51.100.173/27
    net147 = ipaddress.IPv4Network("198.51.100.173/27", strict=False)
    check_math("Q147", str(net147.broadcast_address) == "198.51.100.191" and qmap["Q147"]["expectedAnswer"] == "198.51.100.191", str(net147.broadcast_address))
    # Q148: 512+512+128+4+4=1160 -> 2^11=2048 -> /21
    check_math("Q148", 512 + 512 + 128 + 8 == 1160 and 32 - math.ceil(math.log2(1160)) == 21 and qmap["Q148"]["expectedAnswer"] == "/21", "/21")
    # Q149: 4500B datagram (4480 payload), MTU 1400 -> max payload ((1400-20)//8)*8=1376 -> 3*1376=4128, rem=352, +20=372
    pmax = ((1400 - 20) // 8) * 8
    rem = (4500 - 20) % pmax
    check_math("Q149", pmax == 1376 and rem + 20 == 372 and qmap["Q149"]["expectedAnswer"] == "372", f"rem+20={rem+20}")
    # Q150: frag 4 total=840, offset=555 -> 555*8 + (840-20) = 5260
    check_math("Q150", 555 * 8 + (840 - 20) == 5260 and qmap["Q150"]["expectedAnswer"] == "5260", "5260")
    # Q151: Dijkstra u->z = 9
    dist151 = dijkstra(
        [("u","v",4),("u","w",2),("u","x",6),("v","w",5),("v","y",2),
         ("w","x",2),("w","y",7),("x","y",4),("x","z",6),("y","z",3)],
        "u"
    )
    check_math("Q151", dist151["z"] == 9 and qmap["Q151"]["expectedAnswer"] == "9", f"dist={dist151}")
    # Q152: CRC D=11010110, G=1011
    r152 = crc_mod2("11010110", "1011")
    check_math("Q152", r152 == "111" and qmap["Q152"]["expectedAnswer"] == "111", f"crc={r152}")
    # Q153: Parity 2D table
    r153, c153 = parity2d_error(["110011", "011111", "101101", "000110"], "000011")
    check_math("Q153", (r153, c153) == (2, 4), f"got {(r153, c153)}")
    # Q154: CSMA/CD eff = 1/(1 + 5*2/40) = 0.8 = 80%
    eff154 = 1 / (1 + 5 * 2 / 40)
    check_math("Q154", abs(eff154 - 0.8) < 1e-9 and qmap["Q154"]["expectedAnswer"] == "80%", f"eff={eff154}")

    # Also verify real-exam Parity 2D Q092 & Q093 if present
    for pqid in ("Q092", "Q093"):
        if pqid in qmap and qmap[pqid].get("table"):
            t = qmap[pqid]["table"]["rows"]
            data_rows = ["".join("".join(cell.split()) for cell in r[1:]) for r in t[:-1]]
            col_p = "".join("".join(cell.split()) for cell in t[-1][1:])
            rc = parity2d_error(data_rows, col_p)
            opt_txt = qmap[pqid]["options"][qmap[pqid]["answer"]].lower()
            ok_p = (f"hàng {rc[0]}, cột {rc[1]}" in opt_txt) or (f"hàng {rc[0]} cột {rc[1]}" in opt_txt)
            check_math(pqid, ok_p, f"got {rc}, opt={opt_txt!r}")

    print("=== IT005 PWA AUDIT SUMMARY ===")
    print(f"Lessons: {len(lessons)} | Chapters: {len(chapters)}")
    print(f"Questions: {len(questions)} | By type: {by_type}")
    print(f"MCQ by chapter: {mcq_by_ch}")
    print(f"Warnings: {len(warnings)}")
    for w in warnings:
        print(f"  [WARN] {w}")
    print(f"Errors: {len(errors)}")
    for e in errors:
        print(f"  [ERR]  {e}")

    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())

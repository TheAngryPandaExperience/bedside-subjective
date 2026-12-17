"""Receiver RCV-12-16: the visit record for the computer's calendar (shared spec 12/16/2026, sections 2-4).
His words: "I want the calendar also on the desktop", then "build it". Made-up patients only (water birds, MRNs from 8000).
Run: python tests/receiver/test_receiver_12_16.py"""
import base64, importlib.util, io, json, sys, tempfile, threading, urllib.error, urllib.request, zipfile
from http.server import ThreadingHTTPServer
from pathlib import Path
HERE = Path(__file__).resolve().parent
RCV = HERE.parent.parent / "receiver"


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


r = load("receiver", RCV / "receiver.py")
fails = []
def check(c, what):
    print(("PASS " if c else "FAIL ") + what)
    if not c: fails.append(what)

T = Path(tempfile.mkdtemp(prefix="rcv1216_"))
out = T / "out"; out.mkdir()
r.Handler.cfg = {"out": str(out), "token": "tok"}
srv = ThreadingHTTPServer(("127.0.0.1", 0), r.Handler); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}"


def post(body, token="tok", route="visitrecord", raw=None, port=None):
    data = raw if raw is not None else json.dumps(body).encode("utf-8")
    headers = {"Content-Type": "application/json"}
    if token is not None:
        headers["X-Token"] = token
    req = urllib.request.Request(f"http://127.0.0.1:{port or srv.server_port}/api/{route}", data=data, headers=headers)
    try:
        with urllib.request.urlopen(req) as res: return res.status, json.loads(res.read() or b"{}")
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b"{}")


def get(route, token="tok"):
    req = urllib.request.Request(f"{URL}/api/{route}", headers={"X-Token": token})
    with urllib.request.urlopen(req) as res: return res.status, json.loads(res.read())


def day_record(building="Wellsprings", date="2026-12-12", end="16:00", total=30):
    pts = [("DUCK", "ELLA", "8000", "MN", "15:30"), ("DRAKE", "NED", "8001", "MN", "15:36"), ("MALLARD", "EL", "8002", "PN", "15:42"),
           ("TEAL", "GRETA", "8003", "PN", "15:48"), ("WIGEON", "AL", "8004", "PN", "15:54")]
    return {"format": "bedside-visit-record", "version": 1, "from": "day", "app_version": 90, "sent_at": "2026-12-12T17:42:10-07:00",
            "date": date, "building": building, "start": "15:30", "end": end, "total": total, "times_from": "clock",
            "head": [f"{building} - 12/12/2026", "Start 3:30 PM   End 4:00 PM   Total 30 minutes", "0 HP notes at 15 minutes; 5 other notes, 6 minutes each"],
            "foot": "Times are worked out from the start and end time. They are not the times recorded at each visit.",
            "patients": [{"n": i + 1, "last": a, "first": b, "mrn": m, "note": k, "seen_at": "Acute", "time": t, "minutes": 6,
                          "line": f"{i + 1}. {a}, {b} ({m}) - {k} - {int(t[:2]) - 12}:{t[3:]} PM (6 min)"} for i, (a, b, m, k, t) in enumerate(pts)],
            "not_written": [{"last": "TERN", "first": "TOM", "mrn": "8010"}],
            "not_seen": [{"last": "COOT", "first": "CORA", "mrn": "8011", "reason": "at specialist appointment"}]}


def log_record(building="Wellsprings", date="2026-12-12"):
    return {"format": "bedside-visit-record", "version": 1, "from": "log", "app_version": 90, "sent_at": "2026-12-20T08:00:00-07:00",
            "date": date, "building": building, "start": "", "end": "", "total": None, "times_from": "", "head": [], "foot": "",
            "patients": [{"n": 1, "last": "DUCK", "first": "ELLA", "mrn": "8000", "note": "MN"}, {"n": 2, "last": "DRAKE", "first": "NED", "mrn": "8001"}],
            "not_written": [], "not_seen": []}


def docx(text):
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w") as z: z.writestr("word/document.xml", text)
    return base64.b64encode(b.getvalue()).decode()


def files():
    return sorted(str(p.relative_to(out)).replace("\\", "/") for p in out.rglob("*") if p.is_file())


# ---- the version ----
check(r.RECEIVER_VERSION == "12/16/2026", "RECEIVER_VERSION is 12/16/2026")
check(get("status")[1].get("version") == "12/16/2026", "/api/status reports 12/16/2026")

# ---- a day record ----
rec = day_record()
code, ans = post(rec)
f = out / "Wellsprings" / "Visit Times" / "Visit Times 12_12_26.json"
check(code == 200 and ans == {"ok": True, "saved": "Wellsprings\\Visit Times\\Visit Times 12_12_26.json"}, f"saved; the answer names the file the spec's way: {ans}")
check(f.is_file() and f.read_bytes() == json.dumps(rec).encode("utf-8"), "the file is the record exactly as it was sent")
check(not (out / "Wellsprings" / "Daily").exists(), "nothing goes into Daily, so the Note Updater never reads it")
check(not list(out.rglob("*.receiving")), "no temporary file is left behind")
check("visit record (day) -> Wellsprings\\Visit Times\\Visit Times 12_12_26.json" in (out / "Bedside app" / "send-log.txt").read_text(encoding="utf-8"), "it is written in the send log")

# ---- the same building folder as Send day ----
for name in ("Desert Blossom", "Haven Health of Show Low!"):
    code1, a1 = post({"date": "2026-12-12", "building": name, "sendNo": 1, "filename": f"{r.safe_building(name)} Daily notes 12_12_26.docx", "content": "x",
                      "docx": docx("day"), "logLine": "made-up"}, route="send")
    code2, a2 = post(day_record(building=name))
    folder = out / r.safe_building(name)
    check(code1 == 200 and code2 == 200 and (folder / "Daily").is_dir() and (folder / "Visit Times" / "Visit Times 12_12_26.json").is_file()
          and len([p for p in out.iterdir() if p.is_dir() and p.name.lower().startswith(name[:5].lower())]) == 1,
          f"{name}: the record lands in the same building folder as Send day's daily file ({folder.name})")

# ---- replacing ----
newer = day_record(end="16:10", total=40)
code, ans = post(newer)
check(code == 200 and json.loads(f.read_text(encoding="utf-8"))["end"] == "16:10", "a day record replaces the day record (an end time fixed later)")
code, ans = post(log_record())
check(code == 200 and ans.get("ok") is True and ans.get("kept") == "day" and json.loads(f.read_text(encoding="utf-8"))["from"] == "day"
      and json.loads(f.read_text(encoding="utf-8"))["end"] == "16:10", f"a log record never replaces a day record (ok, kept: day): {ans}")
g = out / "Springdale" / "Visit Times" / "Visit Times 12_9_26.json"
code, ans = post(log_record(building="Springdale", date="2026-12-09"))
check(code == 200 and "kept" not in ans and json.loads(g.read_text(encoding="utf-8"))["from"] == "log", "a log record is saved where there is none")
second = log_record(building="Springdale", date="2026-12-09"); second["patients"].append({"n": 3, "last": "SMEW", "first": "SKIP", "mrn": "8026"})
code, ans = post(second)
check(code == 200 and len(json.loads(g.read_text(encoding="utf-8"))["patients"]) == 3, "a log record replaces a log record")
code, ans = post(day_record(building="Springdale", date="2026-12-09"))
check(code == 200 and json.loads(g.read_text(encoding="utf-8"))["from"] == "day", "a day record replaces a log record")

# ---- the token ----
before = files()
check(post(day_record(date="2026-12-13"), token="wrong")[0] == 401 and post(day_record(date="2026-12-13"), token=None)[0] == 401, "a wrong or missing token: 401")
check(files() == before, "and nothing is saved")

# ---- 400: not a record of the spec ----
bad = {
    "wrong format": {**day_record(), "format": "something-else"},
    "version 2": {**day_record(), "version": 2},
    "from neither day nor log": {**day_record(), "from": "phone"},
    "date written another way": {**day_record(), "date": "12/12/2026"},
    "a date that does not exist": {**day_record(), "date": "2026-02-30"},
    "a building that climbs out": {**day_record(), "building": "../x"},
    "a building with a slash": {**day_record(), "building": "a/b"},
    "a building with a backslash": {**day_record(), "building": "a\\b"},
    "no building": {**day_record(), "building": ""},
    "a building of dots": {**day_record(), "building": "..."},
    "a building that is not text": {**day_record(), "building": 7},
    "no patients list": {k: v for k, v in day_record().items() if k != "patients"},
    "patients not a list": {**day_record(), "patients": "DUCK, ELLA"},
    "a start time that is not a time": {**day_record(), "start": "25:00"},
    "a total that is not a number": {**day_record(), "total": "30"},
    "times_from not typed / clock / empty": {**day_record(), "times_from": "watch"},
}
for what, body in bad.items():
    code, ans = post(body)
    check(code == 400 and ans.get("ok") is False and ans.get("why"), f"400 for {what}: {ans.get('why')}")
code, ans = post(None, raw=b"{not json")
check(code == 400 and ans.get("ok") is False, "400 for a body that is not JSON")
code, ans = post(None, raw=b'["a", "list"]')
check(code == 400 and ans.get("ok") is False, "400 for JSON that is not one object")
big = day_record(); big["foot"] = "x" * (513 * 1024)
code, ans = post(big)
check(code == 400 and "512" in ans.get("why", ""), f"400 for a body over 512 KB: {ans}")
check(files() == before, "none of those saved anything")

# ---- written whole ----
real_replace = r.os.replace
def broken(*a, **k):
    raise OSError(28, "No space left on device")
r.os.replace = broken
try:
    code, ans = post(day_record(end="16:30", total=60))
finally:
    r.os.replace = real_replace
check(code == 500 and ans.get("ok") is False and json.loads(f.read_text(encoding="utf-8"))["end"] == "16:10" and not list(out.rglob("*.receiving")),
      "a write that fails half way leaves the old file whole and no temporary file")

# ---- the notes drive not plugged in ----
r.Handler.cfg = {"out": str(T / "not there"), "token": "tok"}
code, ans = post(day_record(date="2026-12-14"))
check(code == 503 and ans.get("ok") is False and "not there" in ans.get("why", "") and not (T / "not there").exists(), "notes folder missing: 503, says so, makes nothing")
r.Handler.cfg = {"out": str(out), "token": "tok"}

# ---- an older receiver answers 404 (the phone then shows one quiet line) ----
old = load("receiver_old", RCV / "receiver_before_12_03.py")
old.Handler.cfg = {"out": str(T / "old"), "token": "tok"}
srv2 = ThreadingHTTPServer(("127.0.0.1", 0), old.Handler); threading.Thread(target=srv2.serve_forever, daemon=True).start()
check(post(day_record(), port=srv2.server_port)[0] == 404, "an older receiver answers 404 for /api/visitrecord")
srv2.shutdown()

srv.shutdown()
print("\nall passed" if not fails else f"\n{len(fails)} FAILED")
sys.exit(1 if fails else 0)

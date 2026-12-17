"""Receiver RCV-12-03: lab pictures and documents from the phone. Made-up names only. Run: python tests/receiver/test_receiver_12_03.py"""
import base64, importlib.util, json, sys, tempfile, threading, urllib.error, urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("receiver", HERE.parent.parent / "receiver" / "receiver.py")
r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
fails = []
def check(c, what):
    print(("PASS " if c else "FAIL ") + what)
    if not c: fails.append(what)

T = Path(tempfile.mkdtemp(prefix="rcv1203_"))
out = T / "out"; out.mkdir()
r.Handler.cfg = {"out": str(out), "token": "tok"}
srv = ThreadingHTTPServer(("127.0.0.1", 0), r.Handler); threading.Thread(target=srv.serve_forever, daemon=True).start()
def post(body, token="tok"):
    req = urllib.request.Request(f"http://127.0.0.1:{srv.server_port}/api/lab", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "X-Token": token})
    try:
        with urllib.request.urlopen(req) as res: return res.status, json.loads(res.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b"{}")
b64 = lambda b: base64.b64encode(b).decode()
base = {"date": "2026-12-03", "building": "Show Low", "last": "DUCK", "first": "DONALD", "mrn": "1111", "name": "photo.jpg", "data": b64(b"\xff\xd8picture one")}

check(r.RECEIVER_VERSION in ("12/3/2026", "12/4/2026", "12/8/2026", "12/11/2026", "12/16/2026"), "version 12/3/2026 or later")
check(r.lab_filename("DUCK", "DONALD", "1111", "2026-12-03", ".jpg") == "DUCK, DONALD (1111)_lab 12_3_26.jpg", "the file is named for the patient and the date of service")
check(r.lab_filename("O'Neil-Smith", "Mary Jo", "", "2026-01-09", ".pdf") == "O'Neil-Smith, Mary Jo_lab 1_9_26.pdf", "a name with an apostrophe and a dash, and no MRN")
bad = r.lab_filename("../evil", "x\\y/z", "1", "2026-12-03", ".jpg")
check("/" not in bad and "\\" not in bad and not bad.startswith("."), f"no folder can be smuggled into the name: {bad}")
code, ans = post(base)
f1 = out / "Show Low" / "Prelabs" / "DUCK, DONALD (1111)_lab 12_3_26.jpg"
check(code == 200 and ans["file"] == f1.name and f1.read_bytes() == b"\xff\xd8picture one", f"saved in the building's Prelabs folder: {ans}")
code, ans = post({**base, "data": b64(b"\xff\xd8picture two")})
f2 = f1.with_name("DUCK, DONALD (1111)_lab 12_3_26 2.jpg")
check(code == 200 and ans["file"] == f2.name and f2.read_bytes() == b"\xff\xd8picture two" and f1.read_bytes() == b"\xff\xd8picture one", "a second file that day gets the next number; the first is not replaced")
code, ans = post({**base, "name": "report.PDF", "data": b64(b"%PDF lab report")})
check(code == 200 and ans["file"] == "DUCK, DONALD (1111)_lab 12_3_26.pdf", "a PDF keeps its type")
check(post(base, token="wrong")[0] == 401, "the wrong token is refused")
code, ans = post({**base, "name": "run.exe"})
check(code == 400 and "Only pictures" in ans.get("message", ""), "a file that is not a picture, PDF or Word file is refused")
check(post({**base, "date": "12/3/2026"})[0] == 400 and post({**base, "data": "not base64!!"})[0] == 400, "a bad date or bad contents is refused")
r.MAX_LAB = 20
code, ans = post({**base, "data": b64(b"x" * 21)})
check(code == 413 and "15 MB" in ans.get("message", ""), "a file over the limit is refused, in words")
r.MAX_LAB = 15 * 1024 * 1024
r.Handler.cfg = {"out": str(T / "not there"), "token": "tok"}
code, ans = post(base)
check(code == 503 and "still on the phone" in ans.get("message", ""), "notes folder missing: says so, and that the file is still on the phone")
r.Handler.cfg = {"out": str(out), "token": "tok"}
check("lab file -> " in (out / "Bedside app" / "send-log.txt").read_text(encoding="utf-8"), "each lab file is written in the send log")
check(sorted(p.name for p in (out / "Show Low").iterdir()) == ["Prelabs"], "nothing else in the building folder is touched")
srv.shutdown()
# RCV-12-04: a notes folder on a drive letter that is not on this computer is looked for on the receiver's own drive
import tempfile as _tf
_d = Path(_tf.mkdtemp(prefix="rcvdrive_")); (_d / "_Daily Rosters").mkdir()
_keep = r.HERE
r.HERE = _d / "Bedside app" / "receiver"; r.HERE.mkdir(parents=True)
_anchor = Path(r.HERE.anchor)
check(r.redrive(str(_d)) == _d, "a folder that exists is used as written")
check(r.redrive("Q:\\" + str(_d).lstrip("/").replace("/", "\\") + "\\_Daily Rosters") == _anchor.joinpath(*str(_d).strip("/").split("/"), "_Daily Rosters"), "a folder on a missing drive letter is found on the receiver's drive")
check(str(r.redrive("Q:\\nowhere\\x")) == "Q:\\nowhere\\x", "one that is nowhere is left as written")
r.HERE = _keep
print(f"receiver 12-03: {len(fails)} failed" if fails else "receiver 12-03: all passed")
sys.exit(1 if fails else 0)

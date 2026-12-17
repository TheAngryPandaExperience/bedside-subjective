"""Receiver RCV-12-08: the phone's Visit Times file for a building. Made-up names only. Run: python tests/receiver/test_receiver_12_08.py"""
import base64, importlib.util, io, json, sys, tempfile, threading, urllib.error, urllib.request, zipfile
from http.server import ThreadingHTTPServer
from pathlib import Path
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("receiver", HERE.parent.parent / "receiver" / "receiver.py")
r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
fails = []
def check(c, what):
    print(("PASS " if c else "FAIL ") + what)
    if not c: fails.append(what)

T = Path(tempfile.mkdtemp(prefix="rcv1208_"))
out = T / "out"; out.mkdir()
r.Handler.cfg = {"out": str(out), "token": "tok"}
srv = ThreadingHTTPServer(("127.0.0.1", 0), r.Handler); threading.Thread(target=srv.serve_forever, daemon=True).start()
def post(body, token="tok", route="roster"):
    req = urllib.request.Request(f"http://127.0.0.1:{srv.server_port}/api/{route}", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "X-Token": token})
    try:
        with urllib.request.urlopen(req) as res: return res.status, json.loads(res.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b"{}")
def docx(text):
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w") as z: z.writestr("word/document.xml", text)
    return base64.b64encode(b.getvalue()).decode()
base = {"date": "2026-12-08", "building": "Springdale", "filename": "Visit Times 12_8_26.docx", "docx": docx("first")}

code, ans = post(base)
f = out / "Springdale" / "Visit Times" / "Visit Times 12_8_26.docx"
check(code == 200 and f.is_file() and ans["folder"].replace("\\", "/") == "Springdale/Visit Times", f"saved in the building's Visit Times folder: {ans}")
check(not (out / "Springdale" / "Daily").exists(), "nothing is put in Daily, so the Note Updater never reads it as a daily summary")
code, ans = post({**base, "docx": docx("second")})
check(code == 200 and zipfile.ZipFile(f).read("word/document.xml") == b"second" and len(list(f.parent.iterdir())) == 1, "sharing again the same day replaces the file")
check(post(base, token="wrong")[0] == 401 and zipfile.ZipFile(f).read("word/document.xml") == b"second", "the wrong token is refused and nothing changes")
check(post({**base, "filename": "Daily summary 12_8_26.docx"})[0] == 400 and post({**base, "filename": "notes.docx"})[0] == 400, "only a Visit Times file name is taken")
post({**base, "filename": "..\\..\\Visit Times 12_8_26.docx"})
check(len(list(out.rglob("*.docx"))) == 1, "a name that tries to climb out of the folder is saved only in the Visit Times folder")
check(post({**base, "date": "12/8/2026"})[0] == 400 and post({**base, "docx": base64.b64encode(b"not a word file").decode()})[0] == 400, "a bad date or a file that is not a Word file is refused")
check("visit times -> " in (out / "Bedside app" / "send-log.txt").read_text(encoding="utf-8"), "it is written in the send log")
r.Handler.cfg = {"out": str(T / "not there"), "token": "tok"}
code, ans = post(base)
check(code == 503 and "Nothing was saved" in ans.get("message", ""), "notes folder missing: says so")
r.Handler.cfg = {"out": str(out), "token": "tok"}
check(sorted(p.name for p in (out / "Springdale").iterdir()) == ["Visit Times"], "nothing else in the building folder is touched")
srv.shutdown()
print("\nall passed" if not fails else f"\n{len(fails)} FAILED")
sys.exit(1 if fails else 0)

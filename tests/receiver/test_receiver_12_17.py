"""Bedside receiver, version 91 of the app (12/17/2026): the phone chart with Note Updater 153's HCC data passes through
whole. Made-up patients only (water birds, MRNs from 8000).   [APP-12-17A]
His words (12/16/2026): "I also want the page after clicking on the pt to be the top5 dx that the patient has. ... I thought
to address pertinent HCC codes as well." The phone's "Seen for" card reads "dx_hcc" and "hcc_year" from the chart; the
receiver must hand the chart over exactly as the Note Updater wrote it. receiver.py was NOT changed for this: this test
keeps that true.
Run: python test_receiver_12_17.py"""
import json, tempfile, threading, urllib.request, urllib.error, importlib.util
from http.server import ThreadingHTTPServer
from pathlib import Path
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("receiver", HERE.parent.parent / "receiver" / "receiver.py")
r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
r.CHART_FOLDERS = []                                   # only the throw-away notes folder below

fails = []


def check(cond, what):
    print(("PASS " if cond else "FAIL ") + what)
    if not cond:
        fails.append(what)


def item(code, status, hccs=(), year_last=None, labels=()):
    return {"code": code, "hccs": list(hccs), "labels": list(labels), "status": status, "year_last": year_last}


# The shape Note Updater 153 writes (its REPORT.md, section 1.6), with made-up patients. The HCC numbers are test data only.
CHART = {"kind": "phone-chart", "format": 1, "building": "Marsh View", "made": "12/17/2026 06:10", "updater": "153", "days": 45, "problems": [],
         "patients": [
             {"mrn": "8201", "name": "PINTAIL, PIA", "note": "12/9/2026", "note_file": "PINTAIL, PIA PN_MV 12_9_26.docx",
              "dx": ["I63.9 – Cerebral infarction, unspecified", "E11.9 – Type 2 diabetes mellitus without complications",
                     "J44.9 – Chronic obstructive pulmonary disease, unspecified", "I10 – Essential (primary) hypertension",
                     "Difficulty walking"],
              "dx_from": "plan of the note 12/9/2026",
              "dx_hcc": [item("I63.9", "hcc", ["249"], "2026-12-09", ["Ischemic or Unspecified Stroke"]),
                         item("E11.9", "hcc", ["38"], "2026-11-02", []),
                         item("J44.9", "hcc", ["280"], None, []),
                         item("I10", "none"),
                         item(None, "no_code")],
              "hcc_year": 2026,
              "meds": [], "meds_from": "note 12/9/2026", "classes": [],
              "a_later_field": {"kept": True, "list": [1, None, "é"]}},
             {"mrn": "8202", "name": "GADWALL, GUS", "note": "12/9/2026", "note_file": "GADWALL, GUS PN_MV 12_9_26.docx",
              "dx": ["I10 – Essential (primary) hypertension"], "dx_from": "note 12/9/2026", "meds": [], "meds_from": "note 12/9/2026"}]}

TMP = Path(tempfile.mkdtemp(prefix="rcv1217_"))
ROOT = TMP / "notes"
(ROOT / "Marsh View" / "Phone").mkdir(parents=True)
target = ROOT / "Marsh View" / "Phone" / "Phone chart.json"
target.write_text(json.dumps(CHART, indent=1, ensure_ascii=False), encoding="utf-8")      # as Note Updater writes it
before = target.read_bytes()

# 1. read_chart itself
got = r.read_chart(str(ROOT), "Marsh View", [])
check(got["found"] is True and got["chart"] == CHART, "read_chart: the chart exactly as written, every field kept")
pia = got["chart"]["patients"][0]
check(pia["dx_hcc"] == CHART["patients"][0]["dx_hcc"] and pia["hcc_year"] == 2026, "read_chart: dx_hcc and hcc_year are there, unchanged")
check(pia["dx_hcc"][2]["year_last"] is None and pia["dx_hcc"][4]["code"] is None, "read_chart: the nulls stay null")
check(pia["a_later_field"] == {"kept": True, "list": [1, None, "é"]}, "read_chart: a field it does not know is kept too")
check(len(pia["dx_hcc"]) == len(pia["dx"]), "read_chart: one dx_hcc item per dx line")
check("dx_hcc" not in got["chart"]["patients"][1], "read_chart: a patient without HCC data stays without it (nothing is added)")

# 2. over HTTP, with the token, the way the phone asks for it
r.Handler.cfg = {"out": str(ROOT), "token": "tok"}
srv = ThreadingHTTPServer(("127.0.0.1", 0), r.Handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_address[1]}"


def get(path, token="tok"):
    req = urllib.request.Request(URL + path, headers={"X-Token": token, "Origin": "https://example.github.io"})
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


code, body = get("/api/chart?building=Marsh%20View")
check(code == 200 and body.get("found") is True and body.get("chart") == CHART, "GET /api/chart: the chart exactly as Note Updater wrote it, HCC data included")
check(body["chart"]["patients"][0]["dx"][0] == "I63.9 – Cerebral infarction, unspecified", "the dash in a diagnosis line arrives as it was")
code, body = get("/api/chart?building=Marsh%20View", token="wrong")
check(code == 401 and "dx_hcc" not in json.dumps(body) and "patients" not in json.dumps(body), "without the token: refused, nothing about any patient")
check(target.read_bytes() == before, "reading the chart changes nothing in the file")
srv.shutdown()

print("all passed" if not fails else f"{len(fails)} FAILED")
raise SystemExit(1 if fails else 0)

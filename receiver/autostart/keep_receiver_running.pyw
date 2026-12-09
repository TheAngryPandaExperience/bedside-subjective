# -*- coding: utf-8 -*-
"""Keeps the Bedside receiver running, with no window.  (RCV-AUTO-12-08, 12/8/2026)

Why: on 12/8 a day's notes did not arrive because the receiver window had not been started. This small program is
started by Windows when you sign in (install_autostart.py sets that up). It:
  * finds  <thumb drive>:\\Bedside app\\receiver\\receiver.py  (any drive letter D to Z),
  * starts it without a window, and starts it again if it ever stops,
  * waits quietly while the thumb drive is out, and starts the receiver when the drive is back,
  * starts it again by itself when receiver.py is replaced by a newer one,
  * does nothing while a receiver you started by hand is already answering.
What the receiver prints goes to "Receiver log.txt" in this folder. Any line that shows the token is left out of the log.
This program never opens receiver.json and never sends anything anywhere.
"""
import os
import socket
import subprocess
import sys
import threading
import time
from pathlib import Path

HOME = Path(os.environ.get("BEDSIDE_LAUNCHER_HOME") or Path(__file__).resolve().parent)
PORT = int(os.environ.get("BEDSIDE_PORT") or 8765)          # the receiver's port
LOCK_PORT = int(os.environ.get("BEDSIDE_LOCK_PORT") or 48765)  # only one of these programs runs at a time
POLL = float(os.environ.get("BEDSIDE_POLL") or 15)          # seconds between looks
LOG = HOME / "Receiver log.txt"
STOP = HOME / "stop"                                        # install_autostart.py remove / restart puts this file here
LOG_MAX = 300_000                                           # bytes; the older half is dropped past this


def log(msg):
    try:
        if LOG.exists() and LOG.stat().st_size > LOG_MAX:
            keep = LOG.read_bytes()[-LOG_MAX // 2:]
            LOG.write_bytes(keep[keep.find(b"\n") + 1:])
        with LOG.open("a", encoding="utf-8", errors="replace") as f:
            f.write(msg.rstrip("\n") + "\n")
    except OSError:
        pass


def note(msg):
    log(time.strftime("[%m/%d/%Y %H:%M:%S] ") + "(keeper) " + msg)


def find_receiver():
    """The receiver.py to run: the one named in BEDSIDE_RECEIVER (tests), else on a drive D: to Z:."""
    named = os.environ.get("BEDSIDE_RECEIVER")
    if named:
        return Path(named) if Path(named).is_file() else None
    for letter in "FDEGHIJKLMNOPQRSTUVWXYZ":
        p = Path(f"{letter}:\\Bedside app\\receiver\\receiver.py")
        try:
            if p.is_file():
                return p
        except OSError:
            continue
    return None


def answering(port=None):
    """True when something is listening on the receiver's port on this computer."""
    try:
        with socket.create_connection(("127.0.0.1", port or PORT), timeout=1.5):
            return True
    except OSError:
        return False


def python_exe():
    """python.exe (not pythonw.exe): the receiver prints, and its words are wanted in the log."""
    exe = Path(sys.executable)
    if exe.name.lower() == "pythonw.exe" and (exe.parent / "python.exe").exists():
        return str(exe.parent / "python.exe")
    return str(exe)


def pump(proc):
    """The receiver's words into the log. A line that shows the token is never written."""
    for raw in iter(proc.stdout.readline, b""):
        line = raw.decode("utf-8", "replace").rstrip()
        if "token" in line.lower():
            log("  (a line with the token was left out of this log)")
            continue
        log(line)


def start(receiver):
    args = [python_exe(), "-u", str(receiver)]
    if os.environ.get("BEDSIDE_PORT"):
        args += ["--port", str(PORT)]
    args += [a for a in (os.environ.get("BEDSIDE_RECEIVER_ARGS") or "").split("|") if a]
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUNBUFFERED="1")
    flags = 0x08000000 if os.name == "nt" else 0            # CREATE_NO_WINDOW
    # cwd is this folder, not the thumb drive, so Windows will still let the drive be removed safely
    proc = subprocess.Popen(args, cwd=str(HOME), env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, creationflags=flags)
    threading.Thread(target=pump, args=(proc,), daemon=True).start()
    note(f"started the receiver from {receiver}")
    return proc


def stop(proc):
    if proc and proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(8)
        except subprocess.TimeoutExpired:
            proc.kill()


def mtime(p):
    try:
        return p.stat().st_mtime
    except OSError:
        return None


def main():
    HOME.mkdir(parents=True, exist_ok=True)
    lock = socket.socket()
    try:
        lock.bind(("127.0.0.1", LOCK_PORT))                 # a second copy stops here
        lock.listen(64)
    except OSError:
        return 0

    def greet():                                            # install_autostart.py asks "is the keeper running?" by connecting
        while True:
            try:
                lock.accept()[0].close()
            except OSError:
                return
    threading.Thread(target=greet, daemon=True).start()
    try:
        STOP.unlink()
    except OSError:
        pass
    note("keeper started")
    proc, running, stamp, said, fails = None, None, None, "", 0
    try:
        while not STOP.exists():
            if proc is not None and proc.poll() is not None:
                note(f"the receiver stopped (code {proc.returncode}); it will be started again")
                proc = None
                fails += 1
            if proc is not None and running is not None:
                now = mtime(running)
                if now is not None and now != stamp:        # a newer receiver.py was put in place
                    note("receiver.py changed; starting the new one")
                    stop(proc)
                    proc = None
                    time.sleep(1)
            if proc is None:
                if answering():
                    msg = "a receiver started by hand is answering; leaving it alone"
                else:
                    receiver = find_receiver()
                    if receiver is None:
                        msg = "receiver.py not found (is the thumb drive in?); waiting"
                    else:
                        if fails > 3:                       # it keeps stopping: slow down, do not spin
                            time.sleep(min(60, POLL * fails))
                        proc, running, stamp = start(receiver), receiver, mtime(receiver)
                        msg = ""
                if msg and msg != said:
                    note(msg)
                said = msg
            elif answering():
                fails = 0
            time.sleep(POLL)
    finally:
        stop(proc)
        note("keeper stopped")
        try:
            STOP.unlink()
        except OSError:
            pass
        lock.close()
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:                                       # no window to show it in: the log gets it
        import traceback
        note("the keeper itself stopped on an error:\n" + traceback.format_exc())
        sys.exit(1)

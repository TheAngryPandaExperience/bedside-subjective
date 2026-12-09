# -*- coding: utf-8 -*-
"""Makes the Bedside receiver start by itself when you sign in to Windows.  (RCV-AUTO-12-08, 12/8/2026)

    python install_autostart.py            set it up and start it now
    python install_autostart.py status     is it set up, is the receiver answering, the last lines of the log
    python install_autostart.py restart    stop and start it again
    python install_autostart.py remove     take it out again (the receiver itself is not touched)

What it does: copies keep_receiver_running.pyw to  <your user folder>\\Bedside receiver  and adds ONE line to the list of
programs Windows starts for YOUR sign-in (registry: HKEY_CURRENT_USER ... CurrentVersion\\Run, name "Bedside receiver").
No administrator rights, no Windows service, no scheduled task. It does not open receiver.json or the token.
"""
import shutil
import socket
import subprocess
import sys
import time
from pathlib import Path

NAME = "Bedside receiver"
RUN_KEY = r"Software\Microsoft\Windows\CurrentVersion\Run"
HERE = Path(__file__).resolve().parent
LOCAL = Path.home() / NAME
KEEPER = "keep_receiver_running.pyw"
PORT, LOCK_PORT = 8765, 48765


def up(port):
    for _ in range(2):                                      # asked twice: one missed answer is not "stopped"
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=1.5):
                return True
        except OSError:
            time.sleep(0.2)
    return False


def pythonw():
    exe = Path(sys.executable)
    w = exe.parent / "pythonw.exe"
    return str(w if w.exists() else exe)


def command():
    return f'"{pythonw()}" "{LOCAL / KEEPER}"'


def run_value(set_to=None, delete=False):
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, RUN_KEY, 0, winreg.KEY_READ | winreg.KEY_SET_VALUE) as k:
        if delete:
            try:
                winreg.DeleteValue(k, NAME)
            except FileNotFoundError:
                pass
            return None
        if set_to is not None:
            winreg.SetValueEx(k, NAME, 0, winreg.REG_SZ, set_to)
        try:
            return winreg.QueryValueEx(k, NAME)[0]
        except FileNotFoundError:
            return None


def stop_keeper():
    if not up(LOCK_PORT):
        return True
    (LOCAL / "stop").write_text("stop", encoding="utf-8")
    for _ in range(40):
        if not up(LOCK_PORT):
            return True
        time.sleep(1)
    return False


def start_keeper():
    flags = 0x00000008 | 0x00000200 if sys.platform == "win32" else 0   # DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
    subprocess.Popen([pythonw(), str(LOCAL / KEEPER)], cwd=str(LOCAL), creationflags=flags, close_fds=True,
                     stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def wait_answer(seconds=25):
    for _ in range(seconds):
        if up(PORT):
            return True
        time.sleep(1)
    return False


def tail(n=12):
    log = LOCAL / "Receiver log.txt"
    try:
        return log.read_text(encoding="utf-8", errors="replace").splitlines()[-n:]
    except OSError:
        return []


def install():
    src = HERE / KEEPER
    if not src.is_file():
        print(f"STOPPED: {KEEPER} is not next to this file. Keep the two files in the same folder.")
        return 1
    by_hand = up(PORT) and not up(LOCK_PORT)
    LOCAL.mkdir(parents=True, exist_ok=True)
    if not stop_keeper():
        print("STOPPED: the one that is running did not stop. Sign out of Windows and in again, then run this once more.")
        return 1
    shutil.copy2(src, LOCAL / KEEPER)
    run_value(set_to=command())
    print(f"Set up. Windows will start the receiver each time you sign in.\n  Program : {LOCAL / KEEPER}\n  Log     : {LOCAL / 'Receiver log.txt'}")
    start_keeper()
    if by_hand:
        print("\nA receiver window is open right now, so that one keeps answering for now.\n"
              "Close that window. Within about 15 seconds the hidden one takes over. You do not need the window any more.")
        return 0
    if wait_answer():
        print("\nThe receiver is running now, with no window. On the phone the line at the top should say  Computer: listening.")
    else:
        print("\nThe receiver is NOT answering yet. Is the thumb drive with  Bedside app\\receiver\\receiver.py  plugged in?\n"
              "It starts by itself when the drive is in. The log says more:")
        print("\n".join("  " + x for x in tail()))
    return 0


def status():
    v = run_value()
    print("Starts at sign-in : " + ("yes" if v else "NO (run this file with no word after it to set it up)"))
    print("Keeper running    : " + ("yes" if up(LOCK_PORT) else "no"))
    print("Receiver answering: " + ("yes" if up(PORT) else "NO"))
    print("Last lines of the log:")
    print("\n".join("  " + x for x in tail()) or "  (no log yet)")
    return 0


def remove():
    run_value(delete=True)
    gone = stop_keeper()
    print("Taken out. Windows will no longer start the receiver by itself." + ("" if gone else " (The running one stops when you sign out.)"))
    print("To run the receiver the old way: double-click  Start receiver.bat  in  Bedside app\\receiver.")
    return 0


def restart():
    if not (LOCAL / KEEPER).is_file():
        print("It is not set up yet. Run this file with no word after it.")
        return 1
    stop_keeper()
    start_keeper()
    print("Started again." if wait_answer() else "Started, but the receiver is not answering yet (thumb drive in?).")
    return 0


def main():
    if sys.platform != "win32":
        print("This is for the Windows computer that runs the receiver.")
        return 1
    what = (sys.argv[1] if len(sys.argv) > 1 else "install").lower()
    code = {"install": install, "status": status, "remove": remove, "restart": restart}.get(what, install)()
    if len(sys.argv) <= 1:
        try:
            input("\nPress Enter to close.")
        except EOFError:
            pass
    return code


if __name__ == "__main__":
    sys.exit(main())

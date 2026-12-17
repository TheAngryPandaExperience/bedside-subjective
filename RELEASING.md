# Releasing the Bedside app

Everything the phone runs is in the `app` folder. GitHub serves it; the phone picks up a new version the next time the
app is opened twice.

## Putting a new version on GitHub (three drags)

GitHub takes at most 100 files in one upload, and a whole release is about 160 files (the `tests` folder alone is about
120). That is why "the tests folder is too big" (12/9/2026). So the release goes up in three drags, each under 100 files.

1. Unzip the release you were given. Inside are folders laid out exactly like this repository: `app`, `tests`,
   `receiver`, `tools`, `.github`, plus `README.md`, `RELEASING.md`, `CLAUDE.md` and `package.json`.
2. **Drag 1 - everything except `tests`.** On GitHub open the **top** of the repository (the page that lists `app`,
   `tests`, `README.md`). **Add file -> Upload files**. Select everything inside the unzipped folder EXCEPT the `tests`
   folder (the folders themselves, not the files in them) and drag it onto the page. **Commit changes**.
   (`.github` starts with a dot; if you do not see it, turn on "Hidden items" in the File Explorer's View menu.)
3. **Drag 2 - the `ui` tests.** On GitHub click the `tests` folder to open it. **Add file -> Upload files**. Open the
   unzipped `tests` folder on your computer and drag only its `ui` folder onto the page. **Commit changes**.
   It must be done from INSIDE `tests` on GitHub: dragged at the top, `ui` would land in the wrong place.
4. **Drag 3 - the rest of the tests.** Still inside `tests` on GitHub: **Add file -> Upload files**, and drag everything
   else that is inside the unzipped `tests` folder (`logic`, `receiver`, `fixtures`, `manual` and the three loose files).
   **Commit changes**.
5. Wait about two minutes and look at the LAST commit on the repository's front page (the ones in between have new app
   files with old tests, so their mark means nothing):
   - a **green tick** next to it means every test passed;
   - a **red X** means something failed: open the **Actions** tab, click the newest run, and read the lines that start
     with `FAIL`. The phone still gets the files either way, so say what failed before using the new version.
6. On the phone: close the app, open it, wait a few seconds, close and open it once more. **Settings** shows the version.

## The version number

It lives in one file only: `app/js/version.js`. Both the app (Settings screen) and the offline copy read it from there.
A release raises that number by 1; nothing else needs changing.

## The tests

`tests/run-all.mjs` runs all of them (GitHub does this on every upload - see `.github/workflows/tests.yml`):

| Part | What it checks |
|---|---|
| structure | one version number, the offline file list, files in the right folders |
| `tests/logic`, `tests/parsers.test.js` | the sentences the app writes and how lists are read |
| `tests/receiver` | the computer side (Python) |
| `tests/ui` | the real app driven in a phone-sized browser |

Only made-up patients are used. To run them on a computer with Node and Python:
`npm install playwright`, `npx playwright install chromium`, `node tests/run-all.mjs` (add `--no-ui` to skip the browser part).
With `npx playwright install webkit` as well, the calendar test (`tests/ui/1216a.ui.cjs`) also runs in WebKit, the engine of
Safari on the iPhone; without it, it says so in a WARN line.

## Files that are in the wrong place

Earlier uploads left copies of some files outside their folders. They do no harm to the app, but they are how a wrong
upload hides, so the structure test lists them as a warning. To delete one on GitHub: open the file, click the bin
icon (or the `...` menu → Delete file), **Commit changes**. The copies to delete:

- at the top of the repository: `app.css`, `app.js`, `defaults.js`, `eng.traineddata`, `importers.js`, `index.html`,
  `note.js`, `parsers.js`, `receiver.py`, `store.js`, `sw.js`
- in `app`: `receiver.py`
- in `app/css`: `app.js`, `defaults.js`, `note.js`
- in `app/js`: `app.css`, `index.html`, `receiver.py`, `sw.js`

Do **not** delete `app/sw.js`, `app/index.html`, `app/css/app.css` or anything else in `app/js`.

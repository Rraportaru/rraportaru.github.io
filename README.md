# AI Governance Practice

A phone-friendly static web app for AI governance practice. It contains **200 course questions**, **100 additional questions based on public governance sources**, and **80 starred questions from the supplied Sample Papers 1 and 2**. Each attempt randomly selects 40 questions from the full bank and shuffles question and answer order. Grades are out of 10; **8/10 or higher passes**.

## Start locally

Open `index.html` in a browser. No packages or server are required for a basic local preview. The offline install feature becomes available when served over HTTPS, such as through GitHub Pages.

## Use the quiz

1. Enter a nickname. Do not enter a password, email, or other private details.
2. Press **Start random 40-question test**. No quiz filters or mode selection are shown.
3. The app selects 40 questions from the full bank, then shuffles question and answer order.
4. A correct answer shows only “Correct.” If an answer is wrong, the app identifies your choice, gives the correct answer, and explains both choices when the source paper provides those rationales.
5. At the end, see pass/fail, the test grade, and the global arithmetic average across completed attempts.

Questions with a yellow star come from the quiz document. The landing page explains the star; during a quiz it appears beside the question. The source PDFs are not published with the app.

The 100 additional questions are independently written from public primary references: the [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework), [OECD AI Principles](https://www.oecd.org/en/topics/ai-principles.html), [ISO/IEC 42001](https://www.iso.org/standard/42001), and the [EU AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng).

The global average includes every completed attempt, including retries. The pass threshold is 8/10.

## iPhone and Safari

The layout supports narrow touch screens, large tap targets, safe-area insets, and standalone web-app metadata. On iPhone, open the published HTTPS page in Safari, use **Share → Add to Home Screen**, then open it from the Home Screen. The service worker caches the app files for later offline loading after the first visit.

The nickname, results, and trophy collection are saved in browser storage on that device. They do not sync between devices and are not sent to GitHub. Clearing Safari website data clears the saved progress.

## Trophies

Each completed test awards a friendly score badge: chocolate bar below 4/10, tiramisu from 4 to below 6, chocolate strawberry from 6 to below 8, runner trophy from 8 to below 9, rose from 9 to below 10, and sunflower for 10/10. Your first test also earns the rabbit. Extra trophies celebrate ten completed tests (Santa), a five-day streak (beach sun), 1,000 correct answers (rocket), and three tests in one day (hummingbird). Every score gets a positive message. New trophies appear at the end of the test and stay on the dashboard trophy shelf.

## Published site

Open the app at **https://rraportaru.github.io/**. It is published from the root of the public `Rraportaru/rraportaru.github.io` repository on the `main` branch.

On iPhone, open the link in Safari and use **Share → Add to Home Screen** to add it as a web app.

The PDFs remain in their original Desktop folder and are not part of the web app. Nickname and grade history stay on each device.

## Files

- `questions.js` — 200 course questions and explanations
- `governance-questions.js` — 100 original questions based on public primary sources
- `achievements.js` and `trophies/` — trophy rules, descriptions, and small SVG illustrations
- `document-questions.js` — 80 starred sample-paper questions and rationales, grouped internally into 16 sets
- `app.js` — nickname, randomization, grading, history, and quiz behavior
- `styles.css` — responsive layout and touch-friendly controls
- `manifest.webmanifest`, `app-icon.svg`, PNG icons, `sw.js` — install and offline support

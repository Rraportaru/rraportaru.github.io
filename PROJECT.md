# Project description

- **Name:** Ai Quiz Governance
- **Description:** A mobile-friendly AI Governance quiz with 380 questions, random 40-question tests, clear answer feedback, and a local trophy collection with original cartoon SVG badges.
- **Status:** 11-trophy collection published at `https://rraportaru.github.io/`; score rewards and collection persistence checked in a browser. iPhone Safari check remains.
- **Main location:** `~/Desktop/Projects/AI-Governance-Practice/`
- **Created:** 2026-11-26
- **Last updated:** 2026-11-29


## Current state

The browser app contains 200 course questions, 100 original questions based on public NIST, OECD, ISO, and EU AI Act material, plus 80 starred sample-paper questions. A test randomly selects 40 from the complete 380-question pool and shuffles each question's choices. Nickname, results, and trophy collection remain local to the browser. Source PDFs are not in the public repository.

Completed tests award one supportive score badge. Milestone trophies recognize a first quiz, ten quizzes, a five-day streak, 1,000 correct answers, and three quizzes in one day. Earned trophies are saved locally and displayed in a dashboard shelf; newly unlocked badges also appear on the result screen.

## Important decisions

- Keep the 200 existing course questions and 80 starred sample-paper questions grouped as 16 internal groups of five.
- Include 100 additional original questions with public-source references.
- Randomly select 40 questions from the complete bank in every attempt.
- Award a positive, score-based SVG trophy after every completed test and persist unlocked trophies locally.
- Mark each test out of 10 and pass at 8/10 or higher (32/40 correct).
- Store the nickname and attempt history in local browser storage; do not send learner data to a server.
- Show feedback immediately after each answer, including the correct answer and an explanation for both correct and incorrect responses.
- Mark sample-paper questions with a yellow star beside the question; explain the marker only on the landing page.
- Hide the large landing-page introduction during a quiz to keep the phone question screen focused.
- Keep the test data separate from app behavior so future versions can be added on request.

## Next steps

1. Have the learner open a test on iPhone Safari.
2. Address any corrections the learner reports.

## Open questions

- Nickname and grades remain local to the browser and do not sync between devices.

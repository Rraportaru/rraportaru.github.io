(() => {
  const app = document.querySelector('#app');
  const NAME_KEY = 'ai-governance-practice.nickname.v1';
  const HISTORY_KEY = 'ai-governance-practice.attempts.v1';
  const TOPICS_KEY = 'ai-governance-practice.flagged.v1';
  const STREAK_KEY = 'ai-governance-practice.streak.v1';
  const TROPHIES_KEY = 'ai-governance-practice.trophies.v1';
  const PASS_GRADE = 8;
  const versions = window.quizVersions || [];
  const documentSets = window.documentQuestionSets || [];
  let nickname = readStorage(NAME_KEY, '');
  let attempts = readStorage(HISTORY_KEY, []);
  if (!Array.isArray(attempts)) attempts = [];
  let current = null;
  let questionIndex = 0;
  let selected = null;
  let locked = false;
  let reviewVisible = false;
  let flaggedQuestions = readStorage(TOPICS_KEY, []);
  if (!Array.isArray(flaggedQuestions)) flaggedQuestions = [];
  const streakData = readStorage(STREAK_KEY, {});
  let lastAttemptDay = Number(streakData.last || 0);
  let currentStreak = Number(streakData.streak || 0);
  const trophyCatalog = window.trophyAchievements || [];
  let earnedTrophies = readStorage(TROPHIES_KEY, []);
  if (!Array.isArray(earnedTrophies)) earnedTrophies = [];
  earnedTrophies = earnedTrophies.filter((id) => trophyCatalog.some((item) => item.id === id));

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  // Save flagged questions and streak data
  function saveFlaggedQuestions() {
    writeStorage(TOPICS_KEY, flaggedQuestions);
  }

  function saveStreakData() {
    const now = Math.floor(Date.now() / 86400000);
    const data = { last: now, streak: currentStreak };
    writeStorage(STREAK_KEY, data);
    lastAttemptDay = now;
  }

  // Extract topic from source field
  function extractTopic(source) {
    if (!source) return 'general';
    const modules = {
      'Module 1': 'governance-activities',
      'Module 2': 'governance-components',
      'Module 3': 'ai-types-characteristics',
      'Module 4': 'capabilities-risks',
      'Module 5': 'value-co-creation',
      'Module 6': 'improvement-model',
      'Module 7': 'ongoing-governance',
      'Module 8': 'organizational-context',
      'Module 9': 'complementary-frameworks'
    };
    for (const [module, topic] of Object.entries(modules)) {
      if (source.startsWith(module)) return topic;
    }
    return 'general';
  }

  // Update daily streak counter
  function updateStreak() {
    const now = Math.floor(Date.now() / 86400000);
    if (lastAttemptDay === now) return currentStreak; // already counted today
    if (lastAttemptDay === now - 1) {
      currentStreak += 1;
    } else {
      currentStreak = 1; // reset streak
    }
    lastAttemptDay = now;
    currentStreak = currentStreak;
    saveStreakData();
    return currentStreak;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function shuffle(list) {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function render() {
    if (!nickname) renderWelcome();
    else renderDashboard();
  }

  function renderWelcome() {
    document.body.classList.remove('quiz-active');
    app.innerHTML = `
      <div class="welcome-layout">
        <div class="welcome-copy">
          <p class="eyebrow">YOUR PRACTICE SPACE</p>
          <h2>What should we call you?</h2>
        <p class="body-copy">Choose a nickname to start. Your nickname, grades, and trophy collection stay in this browser on this device.</p>
        <p class="star-note"><span aria-hidden="true">★</span> A yellow star marks each question from the quiz document’s Sample Papers 1 and 2 (PDF pages 102–151).</p>
        </div>
        <form id="nickname-form" class="nickname-form">
          <label for="nickname">Nickname</label>
          <input id="nickname" name="nickname" type="text" maxlength="24" autocomplete="nickname" required placeholder="Choose a nickname">
          <p class="field-hint">A nickname is enough. Don’t enter a password, email, or other private details.</p>
          <button class="primary-button full-button" type="submit">Continue</button>
        </form>
      </div>`;
    app.querySelector('#nickname-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const field = app.querySelector('#nickname');
      nickname = field.value.trim().slice(0, 24);
      if (!nickname) {
        field.focus();
        return;
      }
      writeStorage(NAME_KEY, nickname);
      renderDashboard();
    });
    app.querySelector('#nickname').focus();
  }

  function averageGrade() {
    if (!attempts.length) return null;
    return attempts.reduce((sum, item) => sum + Number(item.grade || 0), 0) / attempts.length;
  }

  function renderDashboard() {
    document.body.classList.remove('quiz-active');
    const average = averageGrade();
    const passed = attempts.filter((item) => item.passed).length;
    const streak = currentStreak;
    const recent = attempts.slice(-6).reverse();
    app.innerHTML = `
      <div class="dashboard-head">
        <div>
          <p class="eyebrow">WELCOME BACK</p>
          <h2 class="dashboard-title">${escapeHtml(nickname)}</h2>
          <p class="body-copy">Each random test has 40 questions. Every grade is out of 10; <strong>8/10 or higher passes.</strong></p>
        </div>
        <span class="pass-pill">PASS ≥ 8</span>
        ${streak > 0 ? `<span class="pass-pill" style="background:var(--green-soft);color:#177a58">streak: ${streak} days</span>` : ''}
      </div>
      <div class="stats-grid" aria-label="Your results">
        <article class="stat-card stat-primary"><span>Global average</span><strong>${average === null ? '—' : average.toFixed(1)}<small>/10</small></strong><em>${attempts.length ? 'Arithmetic mean of all completed attempts' : 'Complete a test to start your average'}</em></article>
        <article class="stat-card"><span>Tests completed</span><strong>${attempts.length}</strong><em>Saved on this device</em></article>
        <article class="stat-card"><span>Passed</span><strong>${passed}</strong><em>Grade of 8/10 or higher</em></article>
      </div>
      <div class="start-panel">
        <div class="start-copy"><h3>Ready for a practice test?</h3><p>40 questions are selected at random from the full question bank. Questions and answer choices shuffle automatically.</p></div>
        <div class="start-controls">
          <button class="primary-button" id="start-button" type="button">Start random 40-question test</button>
        </div>
      </div>
      <details class="nickname-edit">
        <summary>Change nickname</summary>
        <form id="edit-nickname-form" class="edit-form">
          <label class="sr-only" for="edit-nickname">New nickname</label>
          <input id="edit-nickname" type="text" maxlength="24" autocomplete="nickname" value="${escapeHtml(nickname)}" required>
          <button class="secondary-button" type="submit">Save nickname</button>
        </form>
      </details>
      <section class="history-section">
        <div class="section-heading"><h3>Recent results</h3><span>${attempts.length} total</span></div>
        ${recent.length ? `<ul class="history-list">${recent.map(historyRow).join('')}</ul>` : '<p class="empty-history">Your results will appear here after your first test.</p>'}
      </section>
      ${renderTrophyShelf()}
      <p class="privacy-note">Your nickname, results, and trophy collection stay in this browser. They do not sync to GitHub or another device.</p>`;

    app.querySelector('#start-button').addEventListener('click', () => {
      startTest();
    });
    app.querySelector('#edit-nickname-form').addEventListener('submit', (event) => {
      event.preventDefault();
      nickname = app.querySelector('#edit-nickname').value.trim().slice(0, 24);
      if (!nickname) return;
      writeStorage(NAME_KEY, nickname);
      renderDashboard();
    });
  }

  function historyRow(item) {
    const date = new Date(item.completedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    return `<li class="history-row">
      <span class="history-version">${escapeHtml(item.version)}</span>
      <span class="history-date">${escapeHtml(date)}</span>
      <strong class="history-grade">${Number(item.grade).toFixed(1)}/10</strong>
      <span class="result-badge ${item.passed ? 'result-pass' : 'result-fail'}">${item.passed ? 'Passed' : 'Failed'}</span>
    </li>`;
  }

  function startTest() {
    const allQuestions = [
      ...versions.flatMap((item) => item.questions),
      ...(window.starredQuestions || documentSets.flatMap((item) => item.questions)),
      ...(window.additionalGovernanceQuestions || [])
    ];
    const randomForty = shuffle(allQuestions).slice(0, 40);
    startQuestionSet('Random 40-question test', randomForty, 'random-40');
  }

  function renderTrophyCard(trophy) {
    return `<article class="trophy-card">
      <img src="./trophies/${escapeHtml(trophy.image)}" alt="${escapeHtml(trophy.title)} trophy illustration" width="88" height="88">
      <div><h4>${escapeHtml(trophy.title)}</h4><p>${escapeHtml(trophy.description)}</p></div>
    </article>`;
  }

  function renderTrophyShelf() {
    const earned = trophyCatalog.filter((trophy) => earnedTrophies.includes(trophy.id));
    return `<section class="trophy-shelf" aria-labelledby="trophy-shelf-title">
      <div class="section-heading"><h3 id="trophy-shelf-title">Your trophy shelf</h3><span>${earned.length} of ${trophyCatalog.length} collected</span></div>
      ${earned.length ? `<div class="trophy-grid">${earned.map(renderTrophyCard).join('')}</div>` : '<p class="empty-history">Your first trophy is waiting at the end of a quiz. Any score earns a reward for showing up.</p>'}
    </section>`;
  }

  function awardTrophies(attempt) {
    const previousIds = new Set(earnedTrophies);
    const newlyUnlockedIds = [];
    const unlock = (id) => {
      if (!previousIds.has(id)) {
        previousIds.add(id);
        newlyUnlockedIds.push(id);
      }
    };
    const grade = attempt.grade;
    if (attempts.length === 1) unlock('rabbit');
    if (grade < 4) unlock('chocolate-bar');
    else if (grade < 6) unlock('tiramisu');
    else if (grade < 8) unlock('berry');
    else if (grade < 9) unlock('runner');
    else if (grade < 10) unlock('rose');
    else unlock('sunflower');
    if (attempts.length >= 10) unlock('santa');
    if (currentStreak >= 5) unlock('beach');
    if (attempts.reduce((sum, item) => sum + Number(item.correct || 0), 0) >= 1000) unlock('rocket');
    const today = new Date().toDateString();
    if (attempts.filter((item) => new Date(item.completedAt).toDateString() === today).length >= 3) unlock('hummingbird');

    earnedTrophies = [...previousIds];
    writeStorage(TROPHIES_KEY, earnedTrophies);
    const roundTrophyId = grade < 4 ? 'chocolate-bar'
      : grade < 6 ? 'tiramisu'
        : grade < 8 ? 'berry'
          : grade < 9 ? 'runner'
            : grade < 10 ? 'rose' : 'sunflower';
    return {
      roundTrophy: trophyCatalog.find((item) => item.id === roundTrophyId),
      newlyUnlocked: trophyCatalog.filter((item) => newlyUnlockedIds.includes(item.id))
    };
  }

  function startQuestionSet(title, questionList, versionIndex) {
    const shuffledQuestions = shuffle(questionList).map((item) => {
      const shuffledOptions = shuffle(item.options.map((text, index) => ({
        text,
        correct: index === item.answer,
        explanation: item.optionExplanations?.[index] || null
      })));
      const topic = extractTopic(item.source);
      return {
        ...item,
        options: shuffledOptions.map((option) => option.text),
        answer: shuffledOptions.findIndex((option) => option.correct),
        optionExplanations: shuffledOptions.map((option) => option.explanation),
        topic
      };
    });
    current = { version: title, versionIndex, questions: shuffledQuestions, responses: [], exposed: [] };
    questionIndex = 0;
    selected = null;
    locked = false;
    reviewVisible = false;
    document.body.classList.add('quiz-active');
    renderQuestion();
  }

  function renderQuestion() {
    const item = current.questions[questionIndex];
    const completeBefore = questionIndex;
    const percent = Math.round((completeBefore / current.questions.length) * 100);
    const itemTopic = item.topic || extractTopic(item.source);
    const isFlagged = flaggedQuestions.includes(questionIndex);

    app.innerHTML = `
      <div class="quiz-head">
        <span class="question-number">${escapeHtml(current.version)}</span>
        <span class="progress-count">Question ${questionIndex + 1} of ${current.questions.length}</span>
        ${itemTopic !== 'general' ? `<span class="topic-label" style="color:var(--blue);font-size:11px;background:var(--blue-soft);padding:2px 6px;border-radius:3px;">${itemTopic}</span>` : ''}
      </div>
      <div class="progress-track" role="progressbar" aria-label="Test progress" aria-valuemin="0" aria-valuemax="${current.questions.length}" aria-valuenow="${completeBefore}">
        <div class="progress-fill" style="width:${percent}%"></div>
      </div>
      <h2 class="question" id="question-title" tabindex="-1">${item.isDocument ? '<span class="document-star" role="img" aria-label="Starred document question">★</span>' : ''}${escapeHtml(item.question)}</h2>
      <fieldset class="answers" aria-labelledby="question-title">
        ${item.options.map((option, i) => {
          const state = locked ? (i === item.answer ? 'is-correct' : i === selected ? 'is-wrong' : 'is-muted') : '';
          const flagClass = isFlagged ? ' answer-is-flagged' : '';
          return `<label class="answer ${state}${flagClass}">
            <input type="radio" name="answer" value="${i}" ${selected === i ? 'checked' : ''} ${locked ? 'disabled' : ''}>
            <span class="answer-letter">${String.fromCharCode(65 + i)}.</span>
            <span>${escapeHtml(option)}</span>
          </label>`;
        }).join('')}
      </fieldset>
      ${locked ? feedbackMarkup(item) : ''}
      <div class="actions">
        <span class="helper-text">${locked ? 'Read the reason, then continue.' : 'Choose one answer, then check it.'}</span>
        <button class="primary-button" id="action-button" ${!locked && selected === null ? 'disabled' : ''}>
          ${locked ? (questionIndex === current.questions.length - 1 ? 'See my grade' : 'Next question') : 'Check answer'}
        </button>
        ${!locked ? `<button class="secondary-button" id="flag-button" aria-label="${isFlagged ? 'Remove flag from this question' : 'Flag this question for review'}">${isFlagged ? '✓' : '!'}</button>` : ''}
      </div>`;

    app.querySelectorAll('input[name="answer"]').forEach((radio) => {
      radio.addEventListener('change', (event) => {
        selected = Number(event.target.value);
        app.querySelector('#action-button').disabled = false;
      });
    });
    app.querySelector('#action-button').addEventListener('click', onQuestionAction);
    // Add flag button listener
    const flagBtn = app.querySelector('#flag-button');
    if (flagBtn) {
      flagBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isFlagged) {
          flaggedQuestions = flaggedQuestions.filter((idx) => idx !== questionIndex);
        } else {
          flaggedQuestions = [...flaggedQuestions, questionIndex];
        }
        saveFlaggedQuestions();
        renderQuestion();
      });
    }
  }

  function feedbackMarkup(item) {
    const correct = selected === item.answer;
    if (correct) {
      return '<section class="feedback correct" aria-live="assertive"><div class="feedback-title">Correct</div></section>';
    }

    const selectedRationale = rationaleBody(item, selected);
    const correctRationale = rationaleBody(item, item.answer) || item.explanation;
    return `<section class="feedback incorrect" aria-live="assertive">
      <div class="feedback-title">Your answer is incorrect</div>
      <div class="feedback-block feedback-wrong-answer">
        <h3>Your answer · ${String.fromCharCode(65 + selected)}</h3>
        <p>${escapeHtml(item.options[selected])}</p>
        ${selectedRationale ? `<p class="feedback-reason"><strong>Why this answer is wrong</strong><br>${escapeHtml(selectedRationale)}</p>` : ''}
      </div>
      <div class="feedback-block feedback-right-answer">
        <h3>Correct answer · ${String.fromCharCode(65 + item.answer)}</h3>
        <p class="feedback-choice">${escapeHtml(item.options[item.answer])}</p>
        <p class="feedback-reason"><strong>Why this answer is right</strong><br>${escapeHtml(correctRationale)}</p>
      </div>
      <span class="source-label">${escapeHtml(item.source)}${item.documentLabel ? ` · ${escapeHtml(item.documentLabel)}` : ''}</span>
    </section>`;
  }

  function rationaleBody(item, optionIndex) {
    const rationale = item.optionExplanations?.[optionIndex];
    return rationale ? rationale.replace(/^[A-D]\. (?:Correct|Incorrect)\.\s*/, '') : '';
  }

  function onQuestionAction() {
    if (!locked) {
      if (selected === null) return;
      locked = true;
      current.responses[questionIndex] = selected;
      renderQuestion();
      app.querySelector('#action-button').focus();
      return;
    }
    if (questionIndex === current.questions.length - 1) {
      finishTest();
      return;
    }
    questionIndex += 1;
    selected = null;
    locked = false;
    renderQuestion();
    app.querySelector('#question-title').focus();
  }

  function finishTest() {
    const correct = current.questions.reduce((sum, item, index) => sum + (current.responses[index] === item.answer ? 1 : 0), 0);
    const grade = (correct / current.questions.length) * 10;
    const attempt = {
      nickname,
      version: current.version,
      versionIndex: current.versionIndex,
      correct,
      total: current.questions.length,
      grade,
      passed: grade >= PASS_GRADE,
      completedAt: new Date().toISOString()
    };
    attempts.push(attempt);
    writeStorage(HISTORY_KEY, attempts);
    // Update daily streak counter
    updateStreak();
    const trophyAwards = awardTrophies(attempt);
    reviewVisible = false;
    renderFinish(attempt, trophyAwards);
  }

  function renderFinish(attempt, trophyAwards) {
    const average = averageGrade();
    const status = attempt.passed ? 'PASSED' : 'NOT PASSED';
    const review = reviewVisible ? `<section class="review" aria-label="Answer review">
      <h3>Review this test</h3>
      ${current.questions.map((item, index) => {
        const correct = current.responses[index] === item.answer;
        const picked = current.responses[index];
        const pickedRationale = correct ? '' : rationaleBody(item, picked);
        const correctRationale = rationaleBody(item, item.answer) || item.explanation;
        return `<article class="review-item">
          <p class="review-q">${item.isDocument ? '<span class="review-star" aria-label="From quiz document">★</span>' : ''}${index + 1}. ${escapeHtml(item.question)}</p>
          ${correct ? '<p class="review-correct">Correct</p>' : `<div class="review-explanation">
            <p><strong>Your answer · ${String.fromCharCode(65 + picked)}:</strong> ${escapeHtml(item.options[picked])}</p>
            ${pickedRationale ? `<p><strong>Why this answer is wrong</strong><br>${escapeHtml(pickedRationale)}</p>` : ''}
            <p><strong>Correct answer · ${String.fromCharCode(65 + item.answer)}:</strong> ${escapeHtml(item.options[item.answer])}</p>
            <p><strong>Why this answer is right</strong><br>${escapeHtml(correctRationale)}</p>
          </div>`}
          ${correct ? '' : `<p class="review-meta"><strong>Source:</strong> ${escapeHtml(item.source)}</p>`}
        </article>`;
      }).join('')}
    </section>` : '';
    app.innerHTML = `<div class="finish">
      <div class="finish-icon ${attempt.passed ? 'finish-pass' : 'finish-fail'}" aria-hidden="true">${attempt.passed ? '✓' : '↻'}</div>
      <p class="eyebrow">${escapeHtml(current.version)} COMPLETE</p>
      <h2>${status}</h2>
      <p class="finish-copy">${attempt.passed ? 'You reached the passing grade of 8/10.' : 'You need at least 8/10 to pass. Review the explanations and try another shuffled version.'}</p>
      <div class="finish-scores">
        <div class="score"><strong>${attempt.grade.toFixed(1)}</strong><small>Your grade / 10<br>${attempt.correct} of ${attempt.total} correct</small></div>
        <div class="score score-average"><strong>${average.toFixed(1)}</strong><small>Global average / 10<br>Across ${attempts.length} completed ${attempts.length === 1 ? 'test' : 'tests'}</small></div>
      </div>
      <section class="test-trophies" aria-labelledby="test-trophies-title">
        <div class="section-heading"><h3 id="test-trophies-title">${trophyAwards.newlyUnlocked.length ? 'New trophies unlocked!' : 'This round’s trophy'}</h3><span>Saved to your trophy shelf</span></div>
        <div class="trophy-grid">
          ${renderTrophyCard(trophyAwards.roundTrophy)}
          ${trophyAwards.newlyUnlocked.filter((trophy) => trophy.id !== trophyAwards.roundTrophy.id).map(renderTrophyCard).join('')}
        </div>
      </section>
      <div class="finish-actions">
        <button class="secondary-button" id="review-button">${reviewVisible ? 'Hide answers' : 'Review answers'}</button>
        <button class="primary-button" id="dashboard-button">Back to results</button>
      </div>
      ${review}
    </div>`;
    app.querySelector('#review-button').addEventListener('click', () => {
      reviewVisible = !reviewVisible;
      renderFinish(attempt, trophyAwards);
    });
    app.querySelector('#dashboard-button').addEventListener('click', renderDashboard);
  }

  render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();

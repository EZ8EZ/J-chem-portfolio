// Research quiz engine.
//
// Progressive enhancement: the page ships a readable start screen and a
// <noscript> study sheet. With JS, this file runs the interactive game:
// one question at a time, immediate feedback, score, progress bar, local
// (per-device) leaderboard, and restart/home. Static file so the CSP stays
// script-src 'self'. Data comes from the #quiz-data JSON island; all text is
// bilingual (English + 中文) governed by the .quiz[data-lang] attribute.
(function () {
  var root = document.getElementById('quiz-root');
  var dataEl = document.getElementById('quiz-data');
  var intro = document.getElementById('quiz-intro');
  var stage = document.getElementById('quiz-stage');
  if (!root || !dataEl || !intro || !stage) return;

  var QUIZ;
  try {
    QUIZ = JSON.parse(dataEl.textContent);
  } catch {
    return;
  }
  var questions = QUIZ.questions || [];
  var TIER = QUIZ.tierLabel || {};
  var N = questions.length;
  if (!N) return;

  var LANG_KEY = 'jz-quiz-lang';
  var BOARD_KEY = 'jz-quiz-board-v1';

  // --- small DOM helpers --------------------------------------------------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  // Bilingual block text (stacks in "both" mode).
  function biBlock(parent, en, zh) {
    var a = el('span', 'lang-en');
    a.textContent = en;
    var b = el('span', 'lang-zh');
    b.textContent = zh;
    parent.appendChild(a);
    parent.appendChild(b);
    return parent;
  }
  // Bilingual inline label (stays on one line; for buttons / short labels).
  function biInline(parent, en, zh) {
    var a = el('span', 'li lang-en');
    a.textContent = en;
    var b = el('span', 'li lang-zh');
    b.textContent = zh;
    parent.appendChild(a);
    parent.appendChild(b);
    return parent;
  }
  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch {
      /* storage unavailable; degrade quietly */
    }
    return null;
  }

  // --- language toggle ----------------------------------------------------
  var langButtons = Array.prototype.slice.call(root.querySelectorAll('[data-lang-set]'));
  function setLang(lang) {
    if (lang !== 'en' && lang !== 'zh' && lang !== 'both') lang = 'both';
    root.setAttribute('data-lang', lang);
    langButtons.forEach(function (b) {
      var active = b.getAttribute('data-lang-set') === lang;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    store(LANG_KEY, lang);
  }
  langButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      setLang(b.getAttribute('data-lang-set'));
    });
  });
  setLang(store(LANG_KEY) || 'both');

  // --- leaderboard (localStorage, per device) -----------------------------
  function loadBoard() {
    try {
      var raw = store(BOARD_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }
  function saveBoard(board) {
    try {
      store(BOARD_KEY, JSON.stringify(board.slice(0, 20)));
    } catch {
      /* ignore */
    }
  }
  function bestScore() {
    var b = loadBoard();
    if (!b.length) return null;
    return b.reduce(function (m, r) {
      return r.score > m ? r.score : m;
    }, 0);
  }

  // Show best score on the intro if any exist.
  (function showBest() {
    var best = bestScore();
    var elBest = document.getElementById('quiz-best');
    if (!elBest || best == null) return;
    elBest.textContent = '';
    biInline(
      elBest,
      'Your best on this device: ' + best + ' / ' + N,
      '本设备最佳：' + best + ' / ' + N
    );
    elBest.hidden = false;
  })();

  // --- game state ---------------------------------------------------------
  var state = { i: 0, score: 0, graded: false, results: [] };

  function normalize(s) {
    return String(s)
      .trim()
      .toLowerCase()
      .replace(/[\s.,;:!?。，、；：！？'"“”‘’()（）=/\\\-–—]/g, '');
  }

  function begin() {
    state = { i: 0, score: 0, graded: false, results: [] };
    intro.hidden = true;
    stage.hidden = false;
    renderQuestion();
  }

  function setProgress(container, answered) {
    var wrap = el('div', 'quiz-progress');
    var track = el('div', 'quiz-progress-track');
    var fill = el('div', 'quiz-progress-fill');
    fill.style.width = Math.round((answered / N) * 100) + '%';
    track.appendChild(fill);
    var text = el('p', 'quiz-progress-text');
    var left = el('span');
    biInline(
      left,
      'Question ' + (state.i + 1) + ' of ' + N,
      '第 ' + (state.i + 1) + ' 题 / 共 ' + N + ' 题'
    );
    var right = el('span');
    var scoreSpan = el('span', 'quiz-score-num', String(state.score));
    biInline(right, 'Score ', '得分 ');
    right.appendChild(scoreSpan);
    text.appendChild(left);
    text.appendChild(right);
    wrap.appendChild(track);
    wrap.appendChild(text);
    container.appendChild(wrap);
  }

  function renderQuestion() {
    var q = questions[state.i];
    state.graded = false;
    stage.textContent = '';

    setProgress(stage, state.i);

    var card = el('div', 'quiz-card');
    card.setAttribute('data-tier', q.tier);

    var tier = el('p', 'quiz-tier');
    var tl = TIER[q.tier] || { en: q.tier, zh: q.tier };
    biInline(tier, tl.en, tl.zh);
    card.appendChild(tier);

    var ctx = el('p', 'quiz-context');
    biBlock(ctx, q.context.en, q.context.zh);
    card.appendChild(ctx);

    var qh = el('h3', 'quiz-q');
    qh.setAttribute('tabindex', '-1');
    biBlock(qh, q.prompt.en, q.prompt.zh);
    card.appendChild(qh);

    var selected = { id: null, value: '' };

    if (q.kind === 'mc') {
      var opts = el('div', 'quiz-options');
      opts.setAttribute('role', 'group');
      (q.options || []).forEach(function (o, idx) {
        var btn = el('button', 'quiz-opt');
        btn.type = 'button';
        btn.setAttribute('data-id', o.id);
        btn.setAttribute('aria-pressed', 'false');
        var mark = el('span', 'quiz-opt-mark', String.fromCharCode(65 + idx));
        var txt = el('span', 'quiz-opt-text');
        biBlock(txt, o.label.en, o.label.zh);
        btn.appendChild(mark);
        btn.appendChild(txt);
        btn.addEventListener('click', function () {
          if (state.graded) return;
          selected.id = o.id;
          opts.querySelectorAll('.quiz-opt').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
          checkBtn.disabled = false;
        });
        opts.appendChild(btn);
      });
      card.appendChild(opts);
    } else {
      var fill = el('div', 'quiz-fill');
      var input = el('input');
      input.type = 'text';
      input.autocomplete = 'off';
      input.setAttribute('aria-label', q.prompt.en);
      input.addEventListener('input', function () {
        selected.value = input.value;
        checkBtn.disabled = input.value.trim() === '';
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !state.graded && input.value.trim() !== '') {
          e.preventDefault();
          grade();
        }
      });
      fill.appendChild(input);
      card.appendChild(fill);
      card._focus = input;
    }

    var feedback = el('div', 'quiz-feedback');
    feedback.hidden = true;
    card.appendChild(feedback);

    var actions = el('div', 'quiz-actions');
    var checkBtn = el('button', 'btn btn-primary');
    checkBtn.type = 'button';
    checkBtn.disabled = true;
    biInline(checkBtn, 'Check answer', '核对答案');
    var nextBtn = el('button', 'btn');
    nextBtn.type = 'button';
    nextBtn.hidden = true;
    if (state.i < N - 1) {
      biInline(nextBtn, 'Next question', '下一题');
    } else {
      biInline(nextBtn, 'See results', '查看结果');
    }
    actions.appendChild(checkBtn);
    actions.appendChild(nextBtn);
    card.appendChild(actions);

    function grade() {
      if (state.graded) return;
      state.graded = true;
      var correct;
      if (q.kind === 'mc') {
        correct = selected.id === q.answer[0];
        card.querySelectorAll('.quiz-opt').forEach(function (b) {
          b.disabled = true;
          var id = b.getAttribute('data-id');
          if (id === q.answer[0]) b.classList.add('is-correct');
          else if (id === selected.id) b.classList.add('is-wrong');
        });
      } else {
        var norm = normalize(selected.value);
        correct = q.answer.some(function (a) {
          return normalize(a) === norm;
        });
        if (card._focus) card._focus.disabled = true;
      }
      if (correct) state.score++;
      state.results.push({ id: q.id, correct: correct });

      feedback.textContent = '';
      feedback.setAttribute('data-correct', String(correct));
      var verdict = el('p', 'quiz-verdict');
      if (correct) biInline(verdict, '\u2713 Correct', '\u2713 正确');
      else biInline(verdict, '\u2717 Not quite', '\u2717 再想想');
      feedback.appendChild(verdict);

      if (!correct && q.kind === 'fill') {
        var ans = el('p', 'quiz-explain');
        biBlock(ans, 'Answer: ' + q.answer[0], '答案：' + q.answer[0]);
        feedback.appendChild(ans);
      }

      var exp = el('p', 'quiz-explain');
      biBlock(exp, q.explanation.en, q.explanation.zh);
      feedback.appendChild(exp);

      if (q.cite) {
        var cite = el('p', 'quiz-cite');
        var a = el('a', null, q.cite.label);
        a.href = q.cite.href;
        a.rel = 'noopener';
        cite.appendChild(a);
        feedback.appendChild(cite);
      }
      feedback.hidden = false;

      checkBtn.hidden = true;
      nextBtn.hidden = false;
      // Update the live score in the progress line.
      var sn = stage.querySelector('.quiz-score-num');
      if (sn) sn.textContent = String(state.score);
      nextBtn.focus();
    }

    checkBtn.addEventListener('click', grade);
    nextBtn.addEventListener('click', function () {
      if (state.i < N - 1) {
        state.i++;
        renderQuestion();
      } else {
        renderResults();
      }
    });

    stage.appendChild(card);
    // Move focus to the question for screen-reader users / keyboard flow.
    (card._focus || qh).focus();
  }

  function tierMessage(score) {
    if (score === N)
      return { en: 'A perfect score. Flawless reasoning.', zh: '满分。推理无懈可击。' };
    if (score >= Math.ceil(N * 0.8))
      return {
        en: 'Excellent — a chemist’s command of the material.',
        zh: '出色——对内容有化学家级的把握。',
      };
    if (score >= Math.ceil(N * 0.6))
      return { en: 'Strong. A few worth revisiting.', zh: '很不错，有几题值得再看。' };
    if (score >= Math.ceil(N * 0.4))
      return {
        en: 'Solid footing. Read the explanations and run it again.',
        zh: '基础扎实。读读解析再来一次。',
      };
    return {
      en: 'A warm-up round — the explanations are the real payoff.',
      zh: '热身一轮——解析才是重点。',
    };
  }

  function renderResults() {
    stage.textContent = '';
    // Full progress bar.
    var wrap = el('div', 'quiz-progress');
    var track = el('div', 'quiz-progress-track');
    var fill = el('div', 'quiz-progress-fill');
    fill.style.width = '100%';
    track.appendChild(fill);
    wrap.appendChild(track);
    stage.appendChild(wrap);

    var card = el('div', 'quiz-card');

    var h = el('h3', 'quiz-q');
    h.setAttribute('tabindex', '-1');
    biBlock(h, 'Your score', '你的成绩');
    card.appendChild(h);

    var score = el('p', 'quiz-results-score');
    score.appendChild(document.createTextNode(String(state.score)));
    var small = el('small', null, ' / ' + N);
    score.appendChild(small);
    card.appendChild(score);

    var msg = el('p', 'quiz-results-msg');
    var m = tierMessage(state.score);
    biBlock(msg, m.en, m.zh);
    card.appendChild(msg);

    // Per-question review.
    var review = el('ul', 'quiz-review');
    questions.forEach(function (q, idx) {
      var r = state.results[idx];
      var ok = r && r.correct;
      var li = el('li', ok ? 'ok' : 'no');
      var mark = el('span', 'quiz-review-mark', ok ? '\u2713' : '\u2717');
      var body = el('div', 'quiz-review-body');
      var num = el('span');
      biInline(num, 'Q' + (idx + 1) + '. ', '第' + (idx + 1) + '题　');
      body.appendChild(num);
      var correctLabel =
        q.kind === 'mc'
          ? (
              q.options.find(function (o) {
                return o.id === q.answer[0];
              }) || { label: { en: '', zh: '' } }
            ).label
          : { en: q.answer[0], zh: q.answer[0] };
      var ans = el('span', 'quiz-review-ans');
      biBlock(ans, correctLabel.en, correctLabel.zh);
      body.appendChild(ans);
      if (q.cite) {
        var c = el('span', 'quiz-cite');
        var a = el('a', null, q.cite.label);
        a.href = q.cite.href;
        a.rel = 'noopener';
        c.appendChild(a);
        body.appendChild(c);
      }
      li.appendChild(mark);
      li.appendChild(body);
      review.appendChild(li);
    });
    card.appendChild(review);

    // Leaderboard (this device).
    card.appendChild(buildBoard());

    // Actions.
    var actions = el('div', 'quiz-actions');
    var again = el('button', 'btn btn-primary');
    again.type = 'button';
    biInline(again, 'Play again', '再玩一次');
    again.addEventListener('click', begin);
    var home = el('button', 'btn');
    home.type = 'button';
    biInline(home, 'Back to start', '返回开始');
    home.addEventListener('click', function () {
      stage.hidden = true;
      intro.hidden = false;
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    actions.appendChild(again);
    actions.appendChild(home);
    card.appendChild(actions);

    stage.appendChild(card);
    h.focus();
  }

  function buildBoard() {
    var board = el('div', 'quiz-board');
    var title = el('h3');
    biInline(title, 'Leaderboard · this device', '排行榜 · 本设备');
    board.appendChild(title);

    var justSaved = { t: null };

    // Save form.
    var form = el('form', 'quiz-saveform');
    var input = el('input');
    input.type = 'text';
    input.maxLength = 16;
    input.setAttribute('aria-label', 'Your initials or name');
    input.placeholder = 'Initials / 姓名首字母';
    var save = el('button', 'btn btn-primary');
    save.type = 'submit';
    biInline(save, 'Save score', '保存成绩');
    form.appendChild(input);
    form.appendChild(save);

    var tableWrap = el('div');

    function renderTable() {
      tableWrap.textContent = '';
      var list = loadBoard().sort(function (a, b) {
        return b.score - a.score || a.t - b.t;
      });
      if (!list.length) {
        var empty = el('p', 'quiz-board-empty');
        biBlock(empty, 'No scores saved yet on this device.', '本设备暂无成绩。');
        tableWrap.appendChild(empty);
        return;
      }
      var table = el('table');
      var thead = el('thead');
      var htr = el('tr');
      var th1 = el('th', null, '#');
      var th2 = el('th');
      biInline(th2, 'Name', '姓名');
      var th3 = el('th', 'num');
      biInline(th3, 'Score', '得分');
      htr.appendChild(th1);
      htr.appendChild(th2);
      htr.appendChild(th3);
      thead.appendChild(htr);
      table.appendChild(thead);
      var tbody = el('tbody');
      list.slice(0, 10).forEach(function (r, i) {
        var tr = el('tr');
        if (justSaved.t != null && r.t === justSaved.t) tr.className = 'you';
        tr.appendChild(el('td', 'num', String(i + 1)));
        tr.appendChild(el('td', null, r.name || '—'));
        tr.appendChild(el('td', 'num', r.score + ' / ' + N));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      tableWrap.appendChild(table);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = input.value.trim().slice(0, 16) || 'Anon';
      var board2 = loadBoard();
      var row = { name: name, score: state.score, total: N, t: Date.now() };
      board2.push(row);
      board2.sort(function (a, b) {
        return b.score - a.score || a.t - b.t;
      });
      saveBoard(board2);
      justSaved.t = row.t;
      save.disabled = true;
      input.disabled = true;
      renderTable();
    });

    board.appendChild(form);
    board.appendChild(tableWrap);
    renderTable();
    return board;
  }

  // --- start --------------------------------------------------------------
  var beginBtn = document.getElementById('quiz-begin');
  if (beginBtn) beginBtn.addEventListener('click', begin);
})();

(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  /* ---------- 内容数据 ---------- */
  const letters = [
    ['A','a','🍎','Apple','苹果'],['B','b','⚽','Ball','球'],['C','c','🐱','Cat','猫'],
    ['D','d','🐶','Dog','狗'],['E','e','🥚','Egg','鸡蛋'],['F','f','🐟','Fish','鱼'],
    ['G','g','🍇','Grape','葡萄'],['H','h','🎩','Hat','帽子'],['I','i','🍦','Ice cream','冰淇淋'],
    ['J','j','🧃','Juice','果汁'],['K','k','🪁','Kite','风筝'],['L','l','🦁','Lion','狮子'],
    ['M','m','🐵','Monkey','猴子'],['N','n','👃','Nose','鼻子'],['O','o','🍊','Orange','橙子'],
    ['P','p','🐼','Panda','熊猫'],['Q','q','👑','Queen','女王'],['R','r','🐰','Rabbit','兔子'],
    ['S','s','☀️','Sun','太阳'],['T','t','🐯','Tiger','老虎'],['U','u','☂️','Umbrella','雨伞'],
    ['V','v','🎻','Violin','小提琴'],['W','w','🐳','Whale','鲸鱼'],['X','x','📦','Box','盒子'],
    ['Y','y','🪀','Yo-yo','悠悠球'],['Z','z','🦓','Zebra','斑马']
  ];
  const animals = [
    ['🐱','Cat','猫'],['🐶','Dog','狗'],['🦁','Lion','狮子'],['🐼','Panda','熊猫'],
    ['🐘','Elephant','大象'],['🐰','Rabbit','兔子'],['🐵','Monkey','猴子'],['🐯','Tiger','老虎'],
    ['🐸','Frog','青蛙'],['🐷','Pig','小猪'],['🦆','Duck','鸭子'],['🐻','Bear','熊']
  ];
  const fruits = [
    ['🍎','Apple','苹果'],['🍌','Banana','香蕉'],['🍊','Orange','橙子'],['🍇','Grape','葡萄'],
    ['🍓','Strawberry','草莓'],['🍉','Watermelon','西瓜'],['🍍','Pineapple','菠萝'],['🍐','Pear','梨'],
    ['🥭','Mango','芒果'],['🍑','Peach','桃子'],['🍋','Lemon','柠檬'],['🍒','Cherry','樱桃']
  ];
  const colors = [
    ['#ff5252','Red','红色'],['#ff9f43','Orange','橙色'],['#ffd93d','Yellow','黄色'],
    ['#2fb457','Green','绿色'],['#1f7ae0','Blue','蓝色'],['#a678f0','Purple','紫色'],
    ['#ff7eb6','Pink','粉色'],['#8d6e63','Brown','棕色']
  ];
  const pools = { animals, fruits, colors };

  /* ---------- 进度（localStorage 持久化） ---------- */
  const KEY = 'mizao-english-progress-v2';
  const todayStr = () => {
    const d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  };
  let P = {
    stars: 0, trophies: 0,
    learnedAll: [],            // 累计学过的词
    day: todayStr(), learnedToday: [], roundsToday: 0,
    totalRounds: 0, totalCorrect: 0, totalAnswered: 0,
    lastDay: '', streak: 0
  };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === 'object') P = Object.assign(P, saved);
    // 兼容旧版进度（happy-english-progress）
    if (!saved) {
      const old = JSON.parse(localStorage.getItem('happy-english-progress'));
      if (old) { P.stars = Number(old.stars) || 0; P.trophies = Number(old.trophies) || 0; }
    }
  } catch (e) { /* 隐私模式等情况下忽略 */ }

  function rollDay() {
    const t = todayStr();
    if (P.day !== t) { P.day = t; P.learnedToday = []; P.roundsToday = 0; }
  }
  function touchStreak() {
    const t = todayStr();
    if (P.lastDay === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yStr = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    P.streak = (P.lastDay === yStr) ? P.streak + 1 : 1;
    P.lastDay = t;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {}
  }
  function learn(word) {
    rollDay(); touchStreak();
    if (!P.learnedToday.includes(word)) P.learnedToday.push(word);
    if (!P.learnedAll.includes(word)) P.learnedAll.push(word);
    save(); renderStats();
  }

  /* ---------- 发音 ---------- */
  let enVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    enVoice = vs.find(v => /^en[-_]US/i.test(v.lang) && /female|samantha|zira|aria|jenny/i.test(v.name))
           || vs.find(v => /^en[-_]US/i.test(v.lang))
           || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  function speak(text, rate) {
    if (!('speechSynthesis' in window)) {
      toast('这个浏览器不支持语音，请用 Safari 或 Chrome 打开哦。');
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    if (enVoice) u.voice = enVoice;
    u.rate = rate || 0.72;      // 幼儿慢速
    u.pitch = 1.05;
    speechSynthesis.speak(u);
  }
  function speakTwice(word) {
    // 先慢读一遍，再正常读一遍，方便跟读
    if (!('speechSynthesis' in window)) { speak(word); return; }
    speechSynthesis.cancel();
    [0.62, 0.85].forEach((r, i) => {
      const u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-US'; if (enVoice) u.voice = enVoice; u.rate = r; u.pitch = 1.05;
      speechSynthesis.speak(u);
      void i;
    });
  }

  /* ---------- 小音效（WebAudio，无外部文件） ---------- */
  let audioCtx = null;
  function beep(freq, dur, delay) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t = audioCtx.currentTime + (delay || 0);
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(audioCtx.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) {}
  }
  const sndGood = () => { beep(784, .18, 0); beep(988, .22, .12); beep(1319, .3, .24); };
  const sndTry  = () => { beep(392, .2, 0); beep(330, .25, .14); };
  const sndWin  = () => [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, .3, i * .13));

  /* ---------- 通用 UI ---------- */
  let toastTimer = null;
  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }
  function confetti() {
    const box = $('confetti');
    const colorsArr = ['#ff5252', '#ffb35c', '#ffd93d', '#2fb457', '#1f7ae0', '#ff7eb6'];
    box.innerHTML = '';
    for (let i = 0; i < 42; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colorsArr[i % colorsArr.length];
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      box.appendChild(p);
    }
    box.classList.remove('go');
    void box.offsetWidth;
    box.classList.add('go');
    setTimeout(() => { box.classList.remove('go'); box.innerHTML = ''; }, 2600);
  }
  function renderStats() {
    rollDay();
    $('stars').textContent = P.stars;
    $('learned').textContent = P.learnedToday.length;
    $('trophies').textContent = P.trophies;
    $('streak').textContent = P.streak;
    const wordsDone = Math.min(3, P.learnedToday.length);
    const roundDone = Math.min(1, P.roundsToday);
    $('daily-text').textContent = (wordsDone >= 3 && roundDone >= 1)
      ? '今天的任务完成啦，太棒了！🎉'
      : '练习单词 ' + wordsDone + '/3 · 完成闯关 ' + roundDone + '/1';
    $('daily-fill').style.width = ((wordsDone + roundDone) / 4 * 100) + '%';
    $('total-words').textContent = P.learnedAll.length;
    $('total-rounds').textContent = P.totalRounds;
    $('total-correct').textContent = P.totalCorrect;
    $('total-answered').textContent = P.totalAnswered;
    $('parent-summary').textContent = P.learnedAll.length
      ? '已经累计学过 ' + P.learnedAll.length + ' 个单词，拿到 ' + P.stars + ' 颗星星、' +
        P.trophies + ' 个奖杯，连续学习 ' + P.streak + ' 天。继续加油！'
      : '还没有学习记录，陪孩子点一点卡片开始吧。';
  }
  function show(id) {
    renderStats();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('hidden', v.id !== id));
    document.querySelectorAll('.tab').forEach(b => {
      const on = b.dataset.view === id;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (id === 'games') $('quiz').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => show(b.dataset.open)));

  /* ---------- 字母岛 ---------- */
  let currentLetter = 0;
  function renderLetters() {
    $('letter-grid').innerHTML = letters.map((l, i) =>
      '<button type="button" class="letter' + (i === currentLetter ? ' selected' : '') +
      (P.learnedAll.includes(l[3]) ? ' done' : '') + '" data-i="' + i +
      '" aria-label="字母 ' + l[0] + '，例词 ' + l[3] + '">' + l[0] + '<small>' + l[1] + '</small></button>'
    ).join('');
    $('letter-grid').querySelectorAll('button').forEach(b =>
      b.addEventListener('click', () => { selectLetter(+b.dataset.i); sayLetter(); }));
  }
  function selectLetter(i) {
    currentLetter = (i + letters.length) % letters.length;
    const l = letters[currentLetter];
    $('letter-card').innerHTML =
      '<div class="glyph">' + l[0] + ' ' + l[1] + '</div>' +
      '<div class="study-emoji" aria-hidden="true">' + l[2] + '</div>' +
      '<h3>' + l[3] + '</h3><p class="zh">' + l[4] + '</p>' +
      '<div class="card-actions">' +
        '<button type="button" class="primary" id="say">🔊 听字母和单词</button>' +
        '<button type="button" class="secondary" id="say-slow">🐢 慢慢读</button>' +
      '</div>' +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" id="prev-letter">← 上一个</button>' +
        '<button type="button" class="nav-btn" id="next-letter">下一个 →</button>' +
      '</div>';
    $('say').addEventListener('click', sayLetter);
    $('say-slow').addEventListener('click', () => {
      const l2 = letters[currentLetter];
      learn(l2[3]); renderLetters();
      speak(l2[0] + '. ' + l2[3] + '.', 0.55);
    });
    $('prev-letter').addEventListener('click', () => { selectLetter(currentLetter - 1); sayLetter(); });
    $('next-letter').addEventListener('click', () => { selectLetter(currentLetter + 1); sayLetter(); });
    renderLetters();
  }
  function sayLetter() {
    const l = letters[currentLetter];
    learn(l[3]); renderLetters();
    speak(l[0] + '. ' + l[0] + ' is for ' + l[3] + '.');
  }

  /* ---------- 单词卡（动物/水果/颜色） ---------- */
  function renderWords(gridId, data, isColor) {
    $(gridId).innerHTML = data.map((x, i) =>
      '<button type="button" class="word-card' + (P.learnedAll.includes(x[1]) ? ' done' : '') +
      '" data-i="' + i + '" aria-label="' + x[1] + ' ' + x[2] + '，点击听发音">' +
      (isColor
        ? '<div class="swatch" style="background:' + x[0] + '" aria-hidden="true"></div>'
        : '<div class="emoji" aria-hidden="true">' + x[0] + '</div>') +
      '<b>' + x[1] + '</b><small>' + x[2] + '</small>' +
      '<div class="listen">🔊 点我听发音</div></button>'
    ).join('');
    $(gridId).querySelectorAll('button').forEach(b =>
      b.addEventListener('click', () => {
        const x = data[+b.dataset.i];
        learn(x[1]);
        b.classList.add('done');
        speakTwice(x[1]);
        toast(x[1] + ' · ' + x[2] + '，跟我读一读！');
      }));
  }
  function renderAllWords() {
    renderWords('animal-grid', animals, false);
    renderWords('fruit-grid', fruits, false);
    renderWords('color-grid', colors, true);
  }

  /* ---------- 闯关游戏 ---------- */
  const shuffle = a => {
    const arr = [...a];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  let game = 'animals', items = [], qi = 0, locked = false, correctThisRound = 0, triesThisQ = 0;
  const TOTAL_Q = 5;

  function poolFor(type) {
    if (type === 'letters') return letters;
    if (type === 'mix') return [...animals, ...fruits, ...colors];
    return pools[type];
  }
  function startGame(type) {
    game = type;
    items = shuffle(poolFor(type)).slice(0, TOTAL_Q);
    qi = 0; correctThisRound = 0;
    $('quiz').classList.remove('hidden');
    question();
    $('quiz').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function answerOf(q) { return game === 'letters' ? q[0] : q[1]; }
  function optionHTML(o) {
    if (game === 'letters') return '<span aria-hidden="true">' + o[2] + '</span>' + o[0] + ' ' + o[1];
    if (/^#/.test(o[0])) return '<div class="swatch" style="background:' + o[0] + '" aria-hidden="true"></div>' + o[2];
    return '<span aria-hidden="true">' + o[0] + '</span>' + o[2];
  }
  function question() {
    locked = false; triesThisQ = 0;
    if (qi >= items.length) return finishRound();
    const q = items[qi];
    const answer = answerOf(q);
    const pool = poolFor(game);
    // 难度递进：第1-2题2个选项，第3-4题3个，第5题4个
    const optCount = qi < 2 ? 2 : (qi < 4 ? 3 : 4);
    const distractors = shuffle(pool.filter(x => answerOf(x) !== answer)).slice(0, optCount - 1);
    const opts = shuffle([q, ...distractors]);
    const dots = items.map((_, i) =>
      '<i class="' + (i < qi ? 'done' : i === qi ? 'now' : '') + '"></i>').join('');
    $('quiz').innerHTML =
      '<div class="quiz-head"><span>⭐ 闯关中</span><span>第 ' + (qi + 1) + ' / ' + TOTAL_Q + ' 题</span></div>' +
      '<div class="progress"><i style="width:' + (qi / TOTAL_Q * 100) + '%"></i></div>' +
      '<div class="dots" aria-hidden="true">' + dots + '</div>' +
      '<p style="font-size:18px;font-weight:900;margin:10px 0 2px">听听老师说的是什么？</p>' +
      '<button type="button" class="listen-big" id="hear" aria-label="再听一次">🔊</button>' +
      '<p class="sub" style="margin:8px 0 0">点击喇叭，可以再听一次</p>' +
      '<div class="options' + (optCount === 3 ? ' three' : optCount === 4 ? ' four' : '') + '">' +
        opts.map(o => '<button type="button" class="option" data-answer="' + answerOf(o) + '">' +
          optionHTML(o) + '</button>').join('') +
      '</div>' +
      '<div class="feedback" id="feedback" aria-live="polite"></div>' +
      '<button type="button" class="primary hidden" id="next">继续冒险 →</button>';
    $('hear').addEventListener('click', () => speak(answer, 0.68));
    // 稍等页面稳定再自动播放，避免被浏览器拦截后无声
    setTimeout(() => speak(answer, 0.68), 350);
    $('quiz').querySelectorAll('.option').forEach(btn => {
      btn.addEventListener('click', () => {
        if (locked || btn.disabled) return;
        triesThisQ++;
        if (btn.dataset.answer !== answer) {
          btn.disabled = true;
          btn.classList.add('wrong');
          sndTry();
          $('feedback').textContent = triesThisQ >= 2
            ? '💡 小提示：再听一遍喇叭里的声音哦！'
            : '再听一听，试试另一张吧！';
          speak(answer, 0.62);
          return;
        }
        locked = true;
        btn.classList.add('correct');
        P.totalAnswered++;
        P.totalCorrect++;
        correctThisRound++;
        const gained = triesThisQ === 1 ? 2 : 1;   // 一次答对奖励更多
        P.stars += gained;
        learn(game === 'letters' ? q[3] : q[1]);
        save(); renderStats();
        sndGood();
        $('feedback').textContent = '🎉 找到啦！' + answer + '　⭐ +' + gained;
        speak('Great job! ' + answer + '.');
        const next = $('next');
        next.textContent = qi === TOTAL_Q - 1 ? '看看奖杯 🏆' : '继续冒险 →';
        next.classList.remove('hidden');
        next.focus();
      });
    });
    $('next').addEventListener('click', () => { if (locked) { qi++; question(); } });
  }
  function finishRound() {
    rollDay(); touchStreak();
    P.roundsToday++; P.totalRounds++; P.trophies++; P.stars += 3;
    save(); renderStats(); renderAllWords(); renderLetters();
    sndWin(); confetti();
    const starRow = '⭐'.repeat(Math.max(1, Math.round(correctThisRound / TOTAL_Q * 3)));
    $('quiz').innerHTML =
      '<div class="finish-emoji" aria-hidden="true">🏆</div>' +
      '<h2 style="margin-top:0">闯关成功！</h2>' +
      '<div class="finish-stars" aria-hidden="true">' + starRow + '</div>' +
      '<p style="font-weight:800;color:var(--muted)">完成 ' + TOTAL_Q + ' 道挑战，答对 ' +
        correctThisRound + ' 题，<br>获得奖杯 1 个和星星 3 颗！</p>' +
      '<div class="card-actions">' +
        '<button type="button" class="primary" id="again">再玩一次</button>' +
        '<button type="button" class="secondary" id="back-home">回首页</button>' +
      '</div>';
    speak('You did it! Great job!');
    $('again').addEventListener('click', () => startGame(game));
    $('back-home').addEventListener('click', () => show('home'));
  }
  document.querySelectorAll('[data-game]').forEach(b =>
    b.addEventListener('click', () => startGame(b.dataset.game)));

  /* ---------- 家长：重置 ---------- */
  $('reset-progress').addEventListener('click', () => {
    if (!window.confirm('确定要清空星星、奖杯和学习记录吗？')) return;
    P = {
      stars: 0, trophies: 0, learnedAll: [], day: todayStr(), learnedToday: [],
      roundsToday: 0, totalRounds: 0, totalCorrect: 0, totalAnswered: 0, lastDay: '', streak: 0
    };
    save(); renderStats(); renderAllWords(); renderLetters();
    toast('学习进度已重置，从头开始冒险吧！');
  });

  /* ---------- 初始化 ---------- */
  rollDay();
  renderStats();
  selectLetter(0);
  renderAllWords();
})();

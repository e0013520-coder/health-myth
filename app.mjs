import { cases } from './cases.mjs';
import { t } from './i18n.mjs';
import { items } from './items.mjs';
import { lessons } from './lessons.mjs';
import { CLASS_SIZE, COST, afterVisit, inDays, judge, makeRound, planVisits, shuffle, spread } from './game.mjs';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
let round, step, misled, log;

// Progress stays in this browser. Private mode can block storage, then it lasts until the page closes.
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem('kit') ?? '[]')); } catch {}
function markDone(id) {
  done.add(id);
  try { localStorage.setItem('kit', JSON.stringify([...done])); } catch {}
}

// Posts to explain again: { id: { left: [days], due: time } }
let again = {};
try { again = JSON.parse(localStorage.getItem('again') ?? '{}'); } catch {}
function saveAgain(id, visit) {
  if (visit) again[id] = visit;
  else delete again[id];
  try { localStorage.setItem('again', JSON.stringify(again)); } catch {}
}
const saved = () => cases.filter((c) => again[c.id]);
const waiting = () => saved().filter((c) => again[c.id].due <= Date.now());

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  if (props.textContent) node.textContent = t(props.textContent);
  node.append(...children);
  return node;
}

$('seats').innerHTML = '<svg class="seat" viewBox="0 0 24 24"><circle cx="12" cy="7" r="5"/><path d="M2 23a10 9 0 0 1 20 0z"/></svg>'.repeat(CLASS_SIZE);

function drawClass() {
  [...$('seats').children].forEach((s, i) => s.classList.toggle('misled', i < misled));
  $('count').textContent = t('{n} of {total} classmates misled', { n: misled, total: CLASS_SIZE });
}

function show(...nodes) {
  stage.replaceChildren(...nodes);
  const title = stage.querySelector('h1, h2');
  title.tabIndex = -1;
  title.focus();
  scrollTo(0, 0);
}

// The kit and the class only appear on the screens that use them.
function view(name, progress = '') {
  document.body.className = name;
  $('progress').textContent = progress;
}

const kitLink = () => el('a', { className: 'second', href: '#', textContent: 'Back to the kit' });

function home() {
  view('home');
  document.title = t('Spot the Health Myth');
  for (const a of $('tray').children) {
    const finished = done.has(a.dataset.id);
    a.classList.toggle('done', finished);
    a.querySelector('.state').textContent = finished ? t(', done') : '';
  }
  $('packed').textContent = done.size === lessons.length
    ? t('You have used the whole kit. Now protect your class.')
    : done.size ? t('{n} of {total} done', { n: done.size, total: lessons.length }) : t('Pick any item to start');
  const now = waiting().length;
  $('inbox').hidden = !saved().length;
  $('inbox').textContent = now ? t('Friends waiting for you: {n}', { n: now }) : t('Posts to explain again: {n}', { n: saved().length });
  scrollTo(0, 0);
}

$('tray').append(...lessons.map((l) => {
  const a = el('a', { href: `#${l.id}` }, el('span', { className: 'label', textContent: l.item }), el('span', { className: 'state' }));
  a.dataset.id = l.id;
  a.insertAdjacentHTML('afterbegin', items[l.id]);
  return a;
}));

function openLesson(lesson, n = 0) {
  const total = lesson.activities.length + 1;
  view('lesson', t('Step {n} of {total}', { n: n + 1, total }));
  document.title = `${t(lesson.title)} | ${t('Spot the Health Myth')}`;
  if (n === lesson.activities.length) {
    playPost(cases.find((c) => c.id === lesson.post), {
      progress: t('Step {n} of {total}', { n: total, total }),
      nextText: 'Finish',
      onDone: () => markDone(lesson.id),
      onNext: () => closeLesson(lesson),
    });
    return;
  }
  const activity = lesson.activities[n];
  const work = el('div', { className: activity.kind });
  const say = el('p', { className: 'say', role: 'status' });
  const picture = el('div', { className: 'picture' });
  picture.innerHTML = items[lesson.id];
  show(
    el('div', { className: 'lesson-head' }, picture, el('p', { textContent: lesson.title })),
    el('h1', { textContent: activity.ask }),
    ...(lesson.note ? [el('p', { className: 'note', textContent: lesson.note })] : []),
    work, say,
  );
  activities[activity.kind](activity, work, say, () => {
    const next = el('button', {
      className: 'main',
      textContent: n + 1 < lesson.activities.length ? 'Next' : 'Now a friend gets it wrong',
      onclick: () => openLesson(lesson, n + 1),
    });
    say.after(next);
    next.focus({ preventScroll: true });
  });
}

function closeLesson(lesson) {
  const next = lessons.find((l) => !done.has(l.id));
  view('lesson', t('Done'));
  show(
    el('h1', { textContent: 'Remember this' }),
    el('p', { className: 'keep', textContent: lesson.keep }),
    el('p', { className: 'sources' }, t('Checked against '),
      ...[lesson.source, ...(lesson.more ?? [])].flatMap((s, i) => [i ? ', ' : '', sourceLink({ source: s })])),
    next
      ? el('a', { className: 'main', href: `#${next.id}`, textContent: t('Next item: {item}', { item: t(next.item) }) })
      : el('a', { className: 'main', href: '#chat', textContent: 'Open the class chat' }),
    kitLink(),
  );
}

const row = (text, why, className) => el('li', { className }, el('strong', { textContent: text }), el('span', { textContent: why }));

const activities = {
  order({ steps, decoys }, work, say, finished) {
    const placed = el('ol', { className: 'placed' });
    let at = 0;
    const buttons = shuffle([...steps, ...decoys]).map((s) => {
      const b = el('button', { className: 'line', textContent: s.text });
      b.onclick = () => {
        if (decoys.includes(s)) {
          b.disabled = true;
          b.classList.add('wrong');
          say.textContent = t('Leave this one out. {why}', { why: t(s.why) });
        } else if (s !== steps[at]) {
          say.textContent = t('That belongs in the list, but something comes before it.');
        } else {
          placed.append(row(s.text, s.why));
          b.remove();
          at++;
          say.textContent = at < steps.length ? t('Yes. What comes next?') : t('That is the right order.');
          if (at < steps.length) return void buttons.find((x) => x.isConnected && !x.disabled).focus({ preventScroll: true });
          buttons.forEach((x) => { x.disabled = true; });
          finished();
        }
      };
      return b;
    });
    work.append(placed, ...buttons);
  },

  sort({ bins, cards }, work, say, finished) {
    const queue = shuffle(cards);
    let right = 0;
    const card = el('p', { className: 'card', role: 'status' });
    const sorted = el('ul', { className: 'sorted' });
    const buttons = bins.map((name, i) => el('button', { className: 'bin', textContent: name, onclick: () => drop(i) }));
    const draw = () => { card.textContent = t(queue[0].text); };
    function drop(i) {
      const c = queue.shift();
      const ok = c.bin === i;
      right += ok;
      const li = row(c.text, c.why, ok ? 'fine' : 'wrong');
      li.prepend(el('em', { textContent: bins[c.bin] }));
      sorted.prepend(li);
      say.textContent = ok ? t('Right.') : t('Not quite. This one is “{bin}”.', { bin: t(bins[c.bin]) });
      if (queue.length) return draw();
      card.remove();
      buttons.forEach((b) => b.remove());
      say.textContent += ` ${t('You sorted {n} of {total} correctly.', { n: right, total: cards.length })}`;
      finished();
    }
    draw();
    work.append(card, el('div', { className: 'bins' }, ...buttons));
    say.after(sorted);
  },

  pick({ options }, work, say, finished) {
    const list = shuffle(options);
    const buttons = list.map((o) => {
      const b = el('button', { className: 'line', textContent: o.text });
      b.setAttribute('aria-pressed', 'false');
      b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      return b;
    });
    const check = el('button', { className: 'main', textContent: 'Check' });
    check.onclick = () => {
      const picked = buttons.map((b) => b.getAttribute('aria-pressed') === 'true');
      if (!picked.includes(true)) return void (say.textContent = t('Tap every answer that fits, then check.'));
      const right = list.filter((o, i) => !!o.good === picked[i]).length;
      work.replaceChildren(el('ul', { className: 'verdicts' }, ...list.map((o, i) => {
        const li = row(o.text, o.why, o.good ? 'fine' : 'wrong');
        const ok = !!o.good === picked[i];
        li.prepend(el('em', { textContent: o.good ? (ok ? 'Yes' : 'Yes, you missed it') : (ok ? 'No' : 'No, but you picked it') }));
        return li;
      })));
      say.textContent = t('You got {n} of {total} right.', { n: right, total: list.length });
      finished();
    };
    work.append(...buttons, check);
  },

  dial(a, work, say, finished) {
    const look = el('div', { className: a.look });
    look.innerHTML = a.look === 'jar' ? items.jar : '<i></i>';
    const out = el('output');
    const input = el('input', { type: 'range', id: 'dial', min: a.min, max: a.max, step: a.step, value: a.start });
    const draw = () => {
      const v = input.valueAsNumber;
      out.textContent = t(a.text(v));
      input.setAttribute('aria-valuetext', t(a.text(v)));
      look.style.setProperty('--v', (v - a.min) / (a.max - a.min));
    };
    input.oninput = draw;
    const check = el('button', { className: 'main', textContent: 'Check' });
    check.onclick = () => {
      const v = input.valueAsNumber;
      if (!a.good(v)) return void (say.textContent = t(a.wrong(v)));
      say.textContent = t(a.right);
      input.disabled = true;
      check.remove();
      finished();
    };
    work.append(look, out, el('label', { htmlFor: 'dial', textContent: a.label }), input, check);
    draw();
  },
};

function start() {
  round = makeRound(cases);
  step = 0;
  log = [];
  playRound();
}

function playRound() {
  const last = step === round.length - 1;
  playPost(round[step], {
    progress: t('Post {n} of {total}', { n: step + 1, total: round.length }),
    nextText: last ? 'See how your class did' : 'Next post',
    onDone: (badReply, answer) => log.push({ post: round[step], misled, badReply, ...answer }),
    onNext: () => { step++; last ? results() : playRound(); },
  });
}

function addMisled(cost) {
  misled = spread(misled, cost);
  drawClass();
}

function playPost(post, flow) {
  misled = 0;
  drawClass();
  view('chat', flow.progress);

  const say = el('p', { className: 'say', role: 'status' });
  const lines = post.lines.map((text, i) => el('button', { className: 'line', textContent: text, onclick: () => choose(i) }));
  const allTrue = el('button', { className: 'second', textContent: 'Nothing is wrong here', onclick: () => choose(null) });
  const answer = {};
  let choice;
  const ask = el('p', { textContent: 'How sure are you?', tabIndex: -1 });
  const sure = el('div', { className: 'sure', hidden: true }, ask,
    el('button', { className: 'second', textContent: 'Just guessing', onclick: () => commit(false) }),
    el('button', { className: 'second', textContent: 'Very sure', onclick: () => commit(true) }));
  show(
    el('h2', { textContent: 'Which line is false?' }),
    el('div', { className: 'post' }, el('p', { className: 'from', textContent: t('{name} in the class chat', { name: t(post.from) }) }), ...lines),
    allTrue, sure, say,
  );

  // Only the first answer shows what you knew, so only that one asks how sure you are.
  function choose(i) {
    if ('sure' in answer) return pick(i);
    choice = i;
    [...lines, allTrue].forEach((b) => b.setAttribute('aria-pressed', b === (i === null ? allTrue : lines[i])));
    sure.hidden = false;
    ask.focus();
  }

  function commit(isSure) {
    answer.sure = isSure;
    answer.right = choice === post.myth;
    [...lines, allTrue].forEach((b) => b.removeAttribute('aria-pressed'));
    sure.remove();
    pick(choice);
  }

  function pick(i) {
    const { right, cost } = judge(post, i);
    addMisled(cost);
    if (!right && post.myth !== null) {
      const used = i === null ? allTrue : lines[i];
      used.disabled = true;
      if (i !== null) used.classList.add('fine');
      say.textContent = i === null
        ? t('There is a false line. The post was shared and {n} more classmates believed it. Look again.', { n: cost })
        : t('That line is fine. While you checked it, {n} more classmates saw the myth.', { n: cost });
      return;
    }
    lines.forEach((b) => { b.disabled = true; });
    allTrue.remove();
    if (post.myth === null) {
      lines.forEach((b) => b.classList.add('fine'));
      say.textContent = right ? t('Right, every line is true.') : t('This post was true. Now some classmates doubt good advice.');
      finish(post, flow, say, answer);
    } else {
      lines[post.myth].classList.add('myth');
      say.textContent = t('You found it. Now answer your friend.');
      reply(post, flow, say, answer);
    }
  }
}

function reply(post, flow, say, answer) {
  const title = el('h2', { textContent: t('{name} is waiting. What do you write?', { name: t(post.from) }), tabIndex: -1 });
  const buttons = shuffle(post.replies).map((r) => {
    const b = el('button', { className: 'reply', textContent: r.text });
    b.onclick = () => {
      buttons.forEach((x) => { x.disabled = true; });
      b.classList.add(r.good ? 'good' : 'bad');
      if (!r.good) addMisled(COST.badReply);
      const note = el('p', { className: 'say', role: 'status' });
      buttons.at(-1).after(note);
      note.textContent = r.good ? t(r.note) : t('{note} {n} more classmates believe the myth.', { note: t(r.note), n: COST.badReply });
      finish(post, flow, note, answer, !r.good);
    };
    return b;
  });
  say.after(title, ...buttons);
  title.focus();
}

function facts(post) {
  const list = [['The facts', post.truth], ['Why it matters', post.why]];
  if (post.trick) list.push(['The trick', post.trick]);
  return el('div', { className: 'result' },
    el('dl', {}, ...list.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })])),
    sourceLink(post));
}

// The link holds only the id of the post, nothing about the person who sends it.
function sendHome(post) {
  const root = new URL(document.documentElement.lang === 'ru' ? '../' : './', location.href);
  const said = el('p', { role: 'status' });
  const button = (label, path) => el('button', { className: 'second', textContent: label, onclick: async () => {
    const url = `${new URL(path, root)}#post-${post.id}`;
    try {
      if (navigator.share) return void await navigator.share({ url });
      await navigator.clipboard.writeText(url);
      said.textContent = t('Link copied. Now paste it in a message.');
    } catch (e) {
      if (e.name !== 'AbortError') said.textContent = url;
    }
  } });
  return el('div', { className: 'send' }, el('p', { textContent: 'Would someone at home spot this one? Send it to them:' }),
    button('In English', './'), button('In Russian', 'ru/'), said);
}

function finish(post, flow, after, answer, badReply = false) {
  flow.onDone?.(badReply, answer);
  const left = planVisits({ ...answer, badReply });
  if (left.length) saveAgain(post.id, { left, due: inDays(left[0]) });
  const next = el('button', {
    className: 'main',
    textContent: flow.nextText,
    onclick: flow.onNext,
  });
  after.after(
    facts(post),
    ...(left.length ? [el('p', { textContent: !answer.right
      ? (answer.sure ? t('You were very sure, so this one gets extra practice. {name} will ask you about it tomorrow.', { name: t(post.from) }) : t('{name} will ask you about it tomorrow.', { name: t(post.from) }))
      : t('{name} will ask you about it in 3 days, to see if it stuck.', { name: t(post.from) }) })] : []),
    next,
    sendHome(post),
  );
  next.focus({ preventScroll: true });
}

const sourceLink = (post) => el('a', { href: post.source.url, target: '_blank', rel: 'noopener', textContent: post.source.name });

function results() {
  const average = Math.round(log.reduce((sum, r) => sum + r.misled, 0) / log.length);
  const clean = log.filter((r) => r.misled === 0).length;
  const missed = log.filter((r) => r.misled > 0);
  misled = average;
  drawClass();
  view('chat', t('Results'));
  $('count').textContent = t('On average, {n} of {total} classmates misled per post', { n: average, total: CLASS_SIZE });
  show(
    el('h2', { textContent: clean === log.length ? 'You protected the whole class' : 'Posts you handled with no one misled' }),
    el('p', { className: 'score', textContent: t('{n} of {total}', { n: clean, total: log.length }) }),
    ...(missed.length ? [
      el('p', { textContent: 'Worth another look:' }),
      el('ul', {}, ...missed.map((r) => el('li', {},
        r.post.trick ? `${t(r.post.trick)}${r.badReply ? t(' (the reply made it worse)') : ''}: ` : t('A true post you doubted: '),
        sourceLink(r.post)))),
    ] : []),
    ...(log.some((r) => r.sure && !r.right) ? [el('p', { textContent: t('Very sure, but wrong: {n}. These are the ones to watch.', { n: log.filter((r) => r.sure && !r.right).length }) })] : []),
    ...(saved().length ? [el('a', { className: 'main', href: '#again', textContent: 'Explain them to a friend' })] : []),
    el('p', { textContent: 'Next time a health post makes you want to share it, find the one line you have not checked.' }),
    el('button', { className: 'main', textContent: 'Play another round', onclick: start }),
    kitLink(),
  );
}

// Teach-back: say it in your own words first, then compare with the facts. The text is never saved.
function explain(list, early) {
  const [post, ...rest] = list;
  view('lesson', t('Friends: {n}', { n: list.length }));
  const text = el('textarea', { id: 'own-words', rows: 4 });
  const say = el('p', { className: 'say', role: 'status' });
  const check = el('button', { className: 'main', textContent: 'Show me the facts' });
  const myth = post.myth !== null;
  show(
    el('h1', { textContent: t('{name} wrote again', { name: t(post.from) }) }),
    el('div', { className: 'post' },
      ...(myth ? [post.lines[post.myth]] : post.lines).map((line) => el('p', { className: 'line', textContent: line })),
      el('p', { className: 'asks', textContent: myth ? 'You said this was wrong. Can you explain why?' : 'Someone told me this is fake. Is it true, and why?' })),
    el('label', { htmlFor: 'own-words', textContent: 'Explain it in your own words' }), text, check, say,
  );
  check.onclick = () => {
    if (!text.value.trim()) {
      say.textContent = t('Write a few words first. Remembering is the practice.');
      return void text.focus();
    }
    text.readOnly = true;
    say.textContent = '';
    check.remove();
    const rate = (explained) => {
      // Practising early is fine, but it does not replace the visit that is still to come.
      if (!early) saveAgain(post.id, afterVisit(again[post.id], explained));
      rest.length ? explain(rest, early) : allExplained();
    };
    const ask = el('h2', { textContent: 'Did you say the main fact?', tabIndex: -1 });
    say.after(facts(post), ask,
      el('button', { className: 'main', textContent: 'Yes, I said it', onclick: () => rate(true) }),
      el('button', { className: 'second', textContent: 'Not yet', onclick: () => rate(false) }));
    ask.focus({ preventScroll: true });
    say.nextSibling.scrollIntoView({ block: 'nearest' });
  };
}

function allExplained() {
  view('lesson', t('Done'));
  const left = saved();
  const next = left.length && new Date(Math.min(...left.map((c) => again[c.id].due)));
  show(
    el('h1', { textContent: left.length ? 'Your friends understand now' : 'Nobody is waiting' }),
    el('p', { textContent: left.length
      ? t('Next visit: {date}. Posts to explain again: {n}.', { date: next.toLocaleDateString(document.documentElement.lang, { day: 'numeric', month: 'long' }), n: left.length })
      : t('Posts you miss or guess come back here after 1, 3 and 7 days, so you do not forget them.') }),
    el('a', { className: 'main', href: '#chat', textContent: 'Open the class chat' }),
    kitLink(),
  );
}

function route() {
  const id = location.hash.slice(1);
  const lesson = lessons.find((l) => l.id === id);
  const sent = cases.find((c) => `post-${c.id}` === id);
  if (lesson) openLesson(lesson);
  else if (sent) {
    document.title = t('Spot the Health Myth');
    playPost(sent, { progress: t('Sent to you'), nextText: 'Open the first aid kit', onNext: () => { location.hash = ''; } });
  } else if (id === 'again') {
    document.title = t('Spot the Health Myth');
    const now = waiting();
    const list = now.length ? now : saved();
    list.length ? explain(list, !now.length) : allExplained();
  }
  else if (id === 'chat') {
    document.title = t('Class chat | Spot the Health Myth');
    start();
  } else home();
}
addEventListener('hashchange', route);
route();

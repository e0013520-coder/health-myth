import { cases } from './cases.mjs';
import { t } from './i18n.mjs';
import { items } from './items.mjs';
import { lessons } from './lessons.mjs';
import { CLASS_SIZE, COST, judge, makeRound, shuffle, spread } from './game.mjs';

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
    onDone: (badReply) => log.push({ post: round[step], misled, badReply }),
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
  const lines = post.lines.map((text, i) => el('button', { className: 'line', textContent: text, onclick: () => pick(i) }));
  const allTrue = el('button', { className: 'second', textContent: 'Nothing is wrong here', onclick: () => pick(null) });
  show(
    el('h2', { textContent: 'Which line is false?' }),
    el('div', { className: 'post' }, el('p', { className: 'from', textContent: t('{name} in the class chat', { name: t(post.from) }) }), ...lines),
    allTrue, say,
  );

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
      finish(post, flow, say);
    } else {
      lines[post.myth].classList.add('myth');
      say.textContent = t('You found it. Now answer your friend.');
      reply(post, flow, say);
    }
  }
}

function reply(post, flow, say) {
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
      finish(post, flow, note, !r.good);
    };
    return b;
  });
  say.after(title, ...buttons);
  title.focus();
}

function finish(post, flow, after, badReply = false) {
  flow.onDone?.(badReply);
  const facts = [['The facts', post.truth], ['Why it matters', post.why]];
  if (post.trick) facts.push(['The trick', post.trick]);
  const next = el('button', {
    className: 'main',
    textContent: flow.nextText,
    onclick: flow.onNext,
  });
  after.after(
    el('div', { className: 'result' },
      el('dl', {}, ...facts.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })])),
      sourceLink(post)),
    next,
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
    el('p', { textContent: 'Next time a health post makes you want to share it, find the one line you have not checked.' }),
    el('button', { className: 'main', textContent: 'Play another round', onclick: start }),
    kitLink(),
  );
}

function route() {
  const id = location.hash.slice(1);
  const lesson = lessons.find((l) => l.id === id);
  if (lesson) openLesson(lesson);
  else if (id === 'chat') {
    document.title = t('Class chat | Spot the Health Myth');
    start();
  } else home();
}
addEventListener('hashchange', route);
route();

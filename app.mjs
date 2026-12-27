import { cases } from './cases.mjs';
import { CLASS_SIZE, COST, judge, makeRound, shuffle, spread } from './game.mjs';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
let round, step, misled, log;

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

$('seats').innerHTML = '<svg class="seat" viewBox="0 0 24 24"><circle cx="12" cy="7" r="5"/><path d="M2 23a10 9 0 0 1 20 0z"/></svg>'.repeat(CLASS_SIZE);

function drawClass() {
  [...$('seats').children].forEach((s, i) => s.classList.toggle('misled', i < misled));
  $('count').textContent = `${misled} of ${CLASS_SIZE} classmates misled`;
}

function show(...nodes) {
  stage.replaceChildren(...nodes);
  const title = stage.querySelector('h1, h2');
  title.tabIndex = -1;
  title.focus();
  scrollTo(0, 0);
}

function intro() {
  misled = 0;
  drawClass();
  $('progress').textContent = '';
  show(
    el('h1', { textContent: 'One false line can fool a whole class' }),
    el('p', { textContent: 'Health posts keep landing in your class chat. Most of each post is true, and that is what makes the false line hard to see.' }),
    el('ol', {},
      el('li', { textContent: 'Tap the one line that is false. Some posts have nothing wrong.' }),
      el('li', { textContent: 'Choose a reply that your friend will actually listen to.' }),
      el('li', { textContent: 'Every mistake lets the myth reach more classmates.' })),
    el('button', { className: 'main', textContent: 'Open the chat', onclick: start }),
  );
}

function start() {
  round = makeRound(cases);
  step = 0;
  log = [];
  playPost();
}

function addMisled(cost) {
  misled = spread(misled, cost);
  drawClass();
}

function playPost() {
  const post = round[step];
  misled = 0;
  drawClass();
  $('progress').textContent = `Post ${step + 1} of ${round.length}`;

  const say = el('p', { className: 'say', role: 'status' });
  const lines = post.lines.map((text, i) => el('button', { className: 'line', textContent: text, onclick: () => pick(i) }));
  const allTrue = el('button', { className: 'second', textContent: 'Nothing is wrong here', onclick: () => pick(null) });
  show(
    el('h2', { textContent: 'Which line is false?' }),
    el('div', { className: 'post' }, el('p', { className: 'from', textContent: `${post.from} in the class chat` }), ...lines),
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
        ? `There is a false line. The post was shared and ${cost} more classmates believed it. Look again.`
        : `That line is fine. While you checked it, ${cost} more classmates saw the myth.`;
      return;
    }
    lines.forEach((b) => { b.disabled = true; });
    allTrue.remove();
    if (post.myth === null) {
      lines.forEach((b) => b.classList.add('fine'));
      say.textContent = right ? 'Right, every line is true.' : 'This post was true. Now some classmates doubt good advice.';
      finish(post, say);
    } else {
      lines[post.myth].classList.add('myth');
      say.textContent = 'You found it. Now answer your friend.';
      reply(post, say);
    }
  }
}

function reply(post, say) {
  const title = el('h2', { textContent: `What do you write to ${post.from}?`, tabIndex: -1 });
  const buttons = shuffle(post.replies).map((r) => {
    const b = el('button', { className: 'reply', textContent: r.text });
    b.onclick = () => {
      buttons.forEach((x) => { x.disabled = true; });
      b.classList.add(r.good ? 'good' : 'bad');
      if (!r.good) addMisled(COST.badReply);
      const note = el('p', { className: 'say', role: 'status' });
      buttons.at(-1).after(note);
      note.textContent = r.good ? r.note : `${r.note} ${COST.badReply} more classmates believe the myth.`;
      finish(post, note, !r.good);
    };
    return b;
  });
  say.after(title, ...buttons);
  title.focus();
}

function finish(post, after, badReply = false) {
  log.push({ post, misled, badReply });
  const last = step === round.length - 1;
  const facts = [['The facts', post.truth], ['Why it matters', post.why]];
  if (post.trick) facts.push(['The trick', post.trick]);
  const next = el('button', {
    className: 'main',
    textContent: last ? 'See how your class did' : 'Next post',
    onclick: () => { step++; last ? results() : playPost(); },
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
  $('progress').textContent = 'Results';
  $('count').textContent = `On average, ${average} of ${CLASS_SIZE} classmates misled per post`;
  show(
    el('h2', { textContent: clean === log.length ? 'You protected the whole class' : 'Posts you handled with no one misled' }),
    el('p', { className: 'score', textContent: `${clean} of ${log.length}` }),
    ...(missed.length ? [
      el('p', { textContent: 'Worth another look:' }),
      el('ul', {}, ...missed.map((r) => el('li', {},
        r.post.trick ? `${r.post.trick}${r.badReply ? ' (the reply made it worse)' : ''}: ` : 'A true post you doubted: ',
        sourceLink(r.post)))),
    ] : []),
    el('p', { textContent: 'Next time a health post makes you want to share it, find the one line you have not checked.' }),
    el('button', { className: 'main', textContent: 'Play another round', onclick: start }),
  );
}

intro();

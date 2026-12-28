export const CLASS_SIZE = 24;
export const COST = { wrongLine: 3, sharedMyth: 8, badReply: 5 };

export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Every round mixes in true posts, so "everything is fake" is a losing strategy.
export function makeRound(cases, random = Math.random) {
  const myths = shuffle(cases.filter((c) => c.myth !== null), random).slice(0, 4);
  const truths = shuffle(cases.filter((c) => c.myth === null), random).slice(0, 2);
  return shuffle([...myths, ...truths], random);
}

export const spread = (misled, cost) => Math.min(CLASS_SIZE, misled + cost);

// line: index of the tapped line, or null for "nothing is wrong here"
export function judge(post, line) {
  if (line === post.myth) return { right: true, cost: 0 };
  return { right: false, cost: line === null ? COST.sharedMyth : COST.wrongLine };
}

// Days until a friend asks about this post again. A lucky guess counts as not learned yet,
// and a mistake you were sure about gets the most visits.
export function planVisits({ right, sure, badReply }) {
  if (!right) return sure ? [1, 3, 7] : [1, 3];
  return sure && !badReply ? [] : [3];
}

export const inDays = (n, now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n).getTime();

// left: the days still to come, the first one is the visit happening now. Null when nothing is left.
export function afterVisit({ left }, explained, now = new Date()) {
  const rest = explained ? left.slice(1) : left;
  if (!rest.length) return null;
  return { left: rest, due: inDays(explained ? rest[0] : 1, now) };
}

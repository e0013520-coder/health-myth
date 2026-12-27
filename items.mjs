// Drawings of the things in the kit. Colours come from style.css.
const svg = (box, body) => `<svg viewBox="0 0 ${box}" aria-hidden="true">${body}</svg>`;

export const items = {
  teeth: svg('80 200', `
    <rect x="31" y="78" width="18" height="114" rx="9" class="blue"/><rect x="31" y="78" width="7" height="114" rx="3.5" class="shine"/>
    <rect x="35" y="46" width="10" height="40" class="blue"/>
    <rect x="29" y="8" width="16" height="46" rx="8" class="blue"/>
    <path d="M45 13h13v7H45zM45 22h13v7H45zM45 31h13v7H45zM45 40h13v7H45z" class="white"/>
    <path d="M58 11c8-3 13 2 11 8 4 5 1 11-3 12 1 6-3 10-8 9z" class="mint"/>`),
  cuts: svg('200 84', `
    <g transform="rotate(-8 100 42)"><rect x="14" y="20" width="172" height="44" rx="22" class="plaster"/>
    <rect x="72" y="20" width="56" height="44" class="pad"/>
    <g class="holes"><circle cx="34" cy="34" r="2.5"/><circle cx="34" cy="50" r="2.5"/><circle cx="48" cy="34" r="2.5"/><circle cx="48" cy="50" r="2.5"/><circle cx="152" cy="34" r="2.5"/><circle cx="152" cy="50" r="2.5"/><circle cx="166" cy="34" r="2.5"/><circle cx="166" cy="50" r="2.5"/></g></g>`),
  sleep: svg('100 100', `
    <path d="M26 84l-7 10M74 84l7 10" class="stroke"/><circle cx="26" cy="22" r="12" class="yellow"/><circle cx="74" cy="22" r="12" class="yellow"/>
    <circle cx="50" cy="54" r="37" class="navy"/><circle cx="50" cy="54" r="28" class="white"/>
    <path d="M50 36v18l11 8" class="stroke"/>`),
  mood: svg('100 100', `
    <rect x="42" y="6" width="16" height="16" rx="4" class="navy"/><path d="M38 20h24v10H38z" class="red-dark"/>
    <rect x="20" y="27" width="60" height="67" rx="18" class="red"/>
    <path d="M50 76C34 65 32 57 35 51c4-7 12-5 15 1 3-6 11-8 15-1 3 6 1 14-15 25z" class="white"/>`),
  flu: svg('100 100', `
    <g transform="rotate(38 50 50)"><rect x="40" y="4" width="20" height="68" rx="10" class="white"/>
    <rect x="46.5" y="26" width="7" height="50" rx="3.5" class="red"/><circle cx="50" cy="80" r="15" class="red"/>
    <path d="M40 18h6M40 28h6M40 38h6M40 48h6" class="stroke thin"/></g>`),
  water: svg('100 100', `
    <path d="M22 12h56l-7 76a7 7 0 0 1-7 6H36a7 7 0 0 1-7-6z" class="glass"/>
    <path d="M25 38c9-6 16 5 25 0s16-5 25 0l-5 49a5 5 0 0 1-5 4H35a5 5 0 0 1-5-4z" class="blue"/>
    <path d="M32 46l3 34" class="stroke white-line"/>`),
  emergency: svg('100 100', `
    <rect x="27" y="4" width="46" height="92" rx="10" class="navy"/><rect x="32" y="14" width="36" height="66" rx="3" class="white"/>
    <circle cx="50" cy="46" r="14" class="red"/><path d="M50 38v9M50 54v.1" class="stroke white-line"/><circle cx="50" cy="88" r="3" class="white"/>`),
  jar: svg('120 130', `
    <rect x="22" y="8" width="76" height="18" rx="5" class="white"/><path d="M20 34h80v78a12 12 0 0 1-12 12H32a12 12 0 0 1-12-12z" class="glass"/>
    <path d="M26 56h68v54a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8z" class="sample"/>`),
};

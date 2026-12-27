// English text is the key. ru.mjs holds the Russian for each one; a missing key falls back to English.
const dict = globalThis.document?.documentElement.lang === 'ru' ? (await import('./ru.mjs')).ru : {};

export const t = (text, values = {}) => (dict[text] ?? text).replace(/\{(\w+)\}/g, (_, key) => values[key]);

/**
 * Demo auto-moderation: flags severe threats, self-harm, sexual violence, and broad profanity.
 * Profanity uses the `bad-words` list; add custom phrases as needed.
 */

const Filter = require('bad-words');

const filter = new Filter();
filter.addWords('kys', 'ky5', 'csam', 'cp');

function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[0@]/g, 'o')
    .replace(/[!1|]/g, 'i')
    .replace(/[$3]/g, 's')
    .replace(/[5]/g, 's')
    .replace(/\s+/g, ' ')
    .trim();
}

const SEVERE_PATTERNS = [
  { id: 'self_harm', re: /\b(k\s*y\s*s|kill\s+your\s*self|end\s+my\s+life|suicide)\b/i },
  { id: 'violence', re: /\b(school\s+shoot|mass\s+shoot|bomb\s+the|i\s*will\s+kill)\b/i },
  { id: 'sexual_violence', re: /\b(non\s*consent)\b/i },
  { id: 'extreme', re: /\b(heil\s+hitler|1488|holocaust\s+joke)\b/i },
];

const HARASS_PATTERNS = [
  /\b(f[\s*]*u[\s*]*c[\s*]*k\s+you|go\s+die|die\s+already)\b/i,
  /\b(i\s*hate\s+(you|u|everyone))\b/i,
];

function matchesAny(text, patterns) {
  const n = normalize(text);
  for (const p of patterns) {
    const re = p.re || p;
    if (re.test(text) || re.test(n)) return true;
  }
  return false;
}

/**
 * @returns {{ ok: true } | { ok: false, category: string }}
 */
function evaluateMessage(raw) {
  const text = String(raw || '');
  if (!text.trim()) return { ok: true };
  if (matchesAny(text, SEVERE_PATTERNS)) {
    return { ok: false, category: 'severe' };
  }
  if (matchesAny(text, HARASS_PATTERNS)) {
    return { ok: false, category: 'harassment' };
  }
  if (filter.isProfane(text)) {
    return { ok: false, category: 'profanity' };
  }
  return { ok: true };
}

module.exports = { evaluateMessage, normalize };

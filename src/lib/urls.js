// Build links are pasted by anyone and rendered as <a href>. Only http(s) URLs are safe;
// javascript:, data:, and other schemes are dropped so a click cannot run script.
export function safeHttpUrl(value) {
  const raw = String(value ?? '').trim();
  if (!/^https?:\/\//i.test(raw)) return '';
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:' ? raw : '';
  } catch {
    return '';
  }
}

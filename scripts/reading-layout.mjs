// Insert reading pauses at sentence boundaries; each line can still wrap on phones.
// Keep short related sentences together rather than making every full stop a new line.
function readingLines(text) {
  // Japanese closing quotes are optional; retain all characters, including a final fragment.
  const parts = text.match(/[^。]+。(?:[」』])?|[^。]+$/g) || [text];
  const lines = [];
  let current = '';
  for (const part of parts) {
    current += part;
    if (current.length >= 24) {
      lines.push(current);
      current = '';
    }
  }
  if (current) {
    if (current.length < 16 && lines.length) lines[lines.length - 1] += current;
    else lines.push(current);
  }
  return lines.join('<br class="reading-break" />');
}

export function readingHtml(html) {
  // Only plain copy is formatted. Navigation, metadata, forms and existing art-directed
  // headings/line breaks retain their own markup, and description metadata stays plain.
  return html.replace(/<p\b([^>]*)>([^<>]*)<\/p>/g, (element, attributes, text) => {
    if (!text.includes('。')) return element;
    if (/class="masthead-lead"/.test(attributes)) {
      return `<p${attributes}>${text.replace(/。(?!$)/g, '。<br class="reading-break" />')}</p>`;
    }
    if (text.length < 48) return element;
    if (/class="[^"]*(?:meta|kicker|eyebrow|pending|signature|copyright|result-count)/.test(attributes)) return element;
    return `<p${attributes}>${readingLines(text)}</p>`;
  });
}

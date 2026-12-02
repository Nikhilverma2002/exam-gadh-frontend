export type Block =
  | { t: 'p' | 'h' | 'h3' | 'h4' | 'callout'; x: string }
  | { t: 'li'; x: string; l?: number }
  | { t: 'table'; head?: string[] | null; rows: string[][] }
  | { t: 'img'; k: string; a?: string; w?: number; h?: number };

/**
 * Notes are edited as plain text and stored as blocks. One block per paragraph; a blank line ends a block.
 *   text                  paragraph (a line break inside it is written \n)
 *   # text   ## text   ### text      heading, sub-heading, small heading
 *   - text                list item (two leading spaces per extra level: "  - text")
 *   > text                highlighted box (consecutive > lines are one box)
 *   | a | b |             table row; a row of |---|---| after the first row marks it as the header (a literal | is written \|)
 *   ![alt](img/xxxx.webp 1200x300)   a picture already uploaded (key and size)
 * [b]..[/b] bold, [i] italic, [k] key term (red), [h] note (blue), [sub] [sup].
 */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, '\\n');
const unesc = (s: string) => s.replace(/\\(\\|\||n)/g, (_m, c: string) => (c === 'n' ? '\n' : c));
const inline = (s: string) => s.replace(/\n/g, '\\n');
const fromInline = (s: string) => s.replace(/\\n/g, '\n');

function splitRow(line: string): string[] {
  const t = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '\\' && (t[i + 1] === '|' || t[i + 1] === '\\' || t[i + 1] === 'n')) { cur += t[i] + t[i + 1]; i++; }
    else if (t[i] === '|') { cells.push(cur); cur = ''; }
    else cur += t[i];
  }
  cells.push(cur);
  return cells.map((c) => unesc(c.trim()));
}
const isRule = (line: string) => /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(line.trim());

export function textToBlocks(text: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  let callout: string[] = [];
  let table: string[][] | null = null;
  let tableHead = false;
  const flush = () => {
    if (para.length) out.push({ t: 'p', x: fromInline(para.join(' ')) });
    if (callout.length) out.push({ t: 'callout', x: callout.join('\n') });
    if (table) out.push({ t: 'table', head: tableHead ? table[0] : null, rows: tableHead ? table.slice(1) : table });
    para = []; callout = []; table = null; tableHead = false;
  };
  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const t = line.trim();
    if (!t) { flush(); continue; }
    const img = /^!\[(.*)\]\((img\/[a-z0-9]+\.webp)(?: (\d+)x(\d+))?\)$/.exec(t);
    if (img) { flush(); out.push({ t: 'img', k: img[2], a: img[1], ...(img[3] ? { w: Number(img[3]), h: Number(img[4]) } : {}) }); continue; }
    if (t.startsWith('|')) {
      if (para.length || callout.length) flush();
      if (!table) table = [];
      if (isRule(t)) { if (table.length === 1) tableHead = true; continue; }
      table.push(splitRow(t));
      continue;
    }
    if (table) flush();
    const h = /^(#{1,3}) (.*)$/.exec(t);
    if (h) { flush(); out.push({ t: h[1] === '#' ? 'h' : h[1] === '##' ? 'h3' : 'h4', x: fromInline(h[2].trim()) }); continue; }
    const li = /^( *)- (.*)$/.exec(line);
    if (li) { flush(); out.push({ t: 'li', x: fromInline(li[2].trim()), ...(li[1].length >= 2 ? { l: Math.min(3, Math.floor(li[1].length / 2)) } : {}) }); continue; }
    if (t.startsWith('> ') || t === '>') { if (para.length) flush(); callout.push(t.slice(2)); continue; }
    if (callout.length) flush();
    para.push(t);
  }
  flush();
  return out.filter((b) => b.t === 'table' || b.t === 'img' || ('x' in b && b.x));
}

export function blocksToText(blocks: Block[] | undefined): string {
  if (!blocks?.length) return '';
  const lines: string[] = [];
  const sep = () => { if (lines.length && lines[lines.length - 1] !== '') lines.push(''); };
  for (const b of blocks) {
    if (b.t === 'li') { lines.push(`${'  '.repeat(b.l ?? 0)}- ${inline(b.x)}`); continue; }
    sep();
    if (b.t === 'h') lines.push(`# ${inline(b.x)}`);
    else if (b.t === 'h3') lines.push(`## ${inline(b.x)}`);
    else if (b.t === 'h4') lines.push(`### ${inline(b.x)}`);
    else if (b.t === 'callout') lines.push(...b.x.split('\n').map((l) => `> ${l}`));
    else if (b.t === 'table') {
      const cols = Math.max(b.head?.length ?? 0, ...b.rows.map((r) => r.length), 1);
      const row = (r: string[]) => `| ${Array.from({ length: cols }, (_, i) => esc(r[i] ?? '')).join(' | ')} |`;
      if (b.head) { lines.push(row(b.head)); lines.push(`|${' --- |'.repeat(cols)}`); }
      for (const r of b.rows) lines.push(row(r));
    } else if (b.t === 'img') lines.push(`![${b.a ?? ''}](${b.k}${b.w && b.h ? ` ${b.w}x${b.h}` : ''})`);
    else lines.push(inline(b.x));
    lines.push('');
  }
  while (lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}

import { readFile, readdir } from 'node:fs/promises';
import priorityPages from '../src/data/gsc-priority-50.json' with { type: 'json' };

const root = new URL('../dist/', import.meta.url);
const routes = Object.keys(priorityPages);
const failures = [];
let checked = 0;
const decode = (value) => value
  .replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'")
  .replaceAll('&apos;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
const normalizeText = (value) => decode(value).replace(/\s+/g, ' ').trim();

for (const route of routes) {
  const file = new URL(`${route.replace(/^\/+|\/+$/g, '')}/index.html`, root);
  let html;
  try { html = await readFile(file, 'utf8'); }
  catch { failures.push(`${route}: generated page missing`); continue; }
  const entry = priorityPages[route];
  const title = normalizeText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, '') ?? '');
  const description = normalizeText(html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? '');
  const visible = normalizeText(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' '));
  if (!title || title.length > 65) failures.push(`${route}: missing/long title (${title.length})`);
  if (!description || description.length > 165) failures.push(`${route}: missing/long meta description (${description.length})`);
  if (entry.title && title !== entry.title) failures.push(`${route}: generated title differs from reviewed title`);
  if (entry.description && description !== entry.description) failures.push(`${route}: generated description differs from reviewed description`);
  for (const [field, expected] of [['intro', entry.intro], ['h1', entry.h1]]) {
    if (expected && !visible.includes(normalizeText(expected))) failures.push(`${route}: ${field} not found in visible page copy`);
  }
  for (const faq of [...(entry.faqs ?? []), ...(entry.faqs ? [] : entry.faq ?? [])]) {
    if (!visible.includes(normalizeText(faq.question)) || !visible.includes(normalizeText(faq.answer))) failures.push(`${route}: FAQ missing (${faq.question})`);
  }
  checked += 1;
}

async function countHtml(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dir);
    return entry.isDirectory() ? countHtml(path) : Number(entry.name.endsWith('.html'));
  }));
  return nested.reduce((sum, value) => sum + value, 0);
}

const generatedPages = await countHtml(root);
console.log(JSON.stringify({ selectedPages: routes.length, checkedPages: checked, generatedPages, failures }, null, 2));
if (routes.length !== 50 || checked !== 50 || generatedPages !== 679 || failures.length) process.exitCode = 1;

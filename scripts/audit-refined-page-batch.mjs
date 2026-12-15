import { readFile, readdir } from 'node:fs/promises';

const root = new URL('../dist/', import.meta.url);
async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  }));
  return nested.flat();
}

const files = await htmlFiles(root);
const titleCounts = new Map();
const descriptionCounts = new Map();
for (const file of files) {
  const html = await readFile(file, 'utf8');
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, '').trim().toLowerCase();
  const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.toLowerCase();
  if (title) titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1);
  if (description) descriptionCounts.set(description, (descriptionCounts.get(description) ?? 0) + 1);
}

const slugs = [
  'football-dart-board-inflatable', 'inflatable-carnival-game', '4-in-1-inflatable-carnival-games',
  'commercial-inflatable-carnival-games', 'used-commercial-carnival-games-for-sale', 'inflatable-soccer-dart-board',
  'commercial-inflatable-batting-cage-commercial', 'human-foosball-inflatable-rental',
  'human-foosball-inflatable-for-sale', 'inflatable-hungry-hippo-game-for-sale',
  'inflatable-axe-throwing-game-for-sale', 'inflatable-basketball-connect-4-game',
];
const missing = [];
const faqData = JSON.parse(await readFile(new URL('../src/data/inflatable-games-faq.json', import.meta.url), 'utf8'));
for (const slug of slugs) {
  const path = new URL(`products/inflatable-games/${slug}/index.html`, root);
  const html = await readFile(path, 'utf8');
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, '').trim();
  const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
  const visible = html.replaceAll('&#39;', "'").replaceAll('&amp;', '&').replaceAll('&quot;', '"');
  const expectedFaqs = Object.values(faqData[slug] ?? {});
  const missingFaqs = expectedFaqs.filter(({ question, answer }) => !visible.includes(question) || !visible.includes(answer));
  if (!title || !description || title.length > 60 || description.length > 158 || missingFaqs.length) {
    missing.push({ slug, titleLength: title?.length, descriptionLength: description?.length, missingFaqQuestions: missingFaqs.map(({ question }) => question) });
  }
}
const duplicates = [...titleCounts.values()].filter((count) => count > 1).length + [...descriptionCounts.values()].filter((count) => count > 1).length;
console.log(JSON.stringify({ generatedHtmlPages: files.length, updatedProductPages: slugs.length, invalidUpdatedMetadata: missing, duplicateTitleOrDescriptionGroups: duplicates }, null, 2));
if (files.length !== 679 || missing.length || duplicates) process.exitCode = 1;

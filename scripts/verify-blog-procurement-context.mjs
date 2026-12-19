import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { blogArticles } from '../src/data/blog.ts';

for (const article of blogArticles) {
  const output = await readFile(new URL(`../dist/blog/${article.slug}/index.html`, import.meta.url), 'utf8');
  const sourcingLabel = article.language === 'es' ? 'Compra de equipos comerciales' : 'Commercial equipment sourcing';
  assert.match(output, new RegExp(sourcingLabel), `${article.slug}: procurement module missing`);
  assert.match(output, /manufacturer|manufactures|suministra|fabrica/i, `${article.slug}: manufacturer or supplier role missing`);
  assert.match(output, /<ol class="article-question-list">/, `${article.slug}: practical next-step list missing`);
  if (article.language === 'es') {
    assert.doesNotMatch(output, /Commercial equipment sourcing/, `${article.slug}: English procurement label on Spanish page`);
  }
}

console.log(`Verified topic-matched commercial procurement guidance for ${blogArticles.length} blog articles.`);

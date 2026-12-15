import { readFile, writeFile } from 'node:fs/promises';

const metadataPath = new URL('../src/data/seo-metadata.json', import.meta.url);
const pages = {
  'football-dart-board-inflatable': {
    title: 'Football Dart Board Inflatable | YIC',
    description: 'Source a football dartboard inflatable from YIC for commercial events. Confirm target layout, ball type and supply scope in a factory quote.',
  },
  'inflatable-carnival-game': {
    title: 'Inflatable Carnival Game Supplier | YIC',
    description: 'YIC supplies inflatable carnival games for venues and event businesses. Confirm the game format, artwork and included equipment in your quote.',
  },
  '4-in-1-inflatable-carnival-games': {
    title: '4-in-1 Inflatable Carnival Games | YIC',
    description: 'Compare this four-in-one carnival game for commercial events. Ask YIC to confirm each game function and the complete supply scope.',
  },
  'commercial-inflatable-carnival-games': {
    title: 'Commercial Inflatable Carnival Games | YIC',
    description: 'YIC manufactures inflatable carnival games for commercial buyers. Share your event format and required quantity for a factory quotation.',
  },
  'used-commercial-carnival-games-for-sale': {
    title: 'Commercial Carnival Game Factory Listing | YIC',
    description: 'This page targets used-game searches, while YIC supplies factory inflatable equipment. Confirm new production or second-hand stock before quoting.',
  },
  'inflatable-soccer-dart-board': {
    title: 'Inflatable Soccer Dartboard | YIC',
    description: 'Source a soccer dartboard inflatable for commercial events. Confirm its target layout, ball and accessory scope with YIC before ordering.',
  },
  'commercial-inflatable-batting-cage-commercial': {
    title: 'Commercial Inflatable Batting Cage | YIC',
    description: 'YIC supplies inflatable batting cages for sports venues and event operators. Confirm the site plan, batting setup and supply scope for a quote.',
  },
  'human-foosball-inflatable-rental': {
    title: 'Human Foosball Inflatable for Operators | YIC',
    description: 'Buy a human-foosball inflatable for your event business or rental fleet. Confirm the court layout and factory supply scope with YIC.',
  },
  'human-foosball-inflatable-for-sale': {
    title: 'Human Foosball Inflatable for Sale | YIC',
    description: 'YIC supplies human-foosball inflatables to event venues and rental businesses. Send your quantity and destination for a factory quote.',
  },
  'inflatable-hungry-hippo-game-for-sale': {
    title: 'Inflatable Hungry Hippo Game | YIC',
    description: 'Source an inflatable Hungry Hippo game for commercial events. Confirm its activity format, operating space and included items with YIC.',
  },
  'inflatable-axe-throwing-game-for-sale': {
    title: 'Inflatable Axe Throwing Game for Sale | YIC',
    description: 'YIC supplies inflatable axe-throwing games for commercial events. Confirm target setup, throwing equipment and supervised play area in your quote.',
  },
  'inflatable-basketball-connect-4-game': {
    title: 'Inflatable Basketball Connect 4 | YIC',
    description: 'Source a basketball Connect 4 inflatable for venues and events. Confirm target-grid setup, balls and included equipment with YIC.',
  },
};

const metadata = JSON.parse(await readFile(metadataPath, 'utf8'));
const titles = new Set();
const descriptions = new Set();
for (const [slug, fields] of Object.entries(pages)) {
  const route = `/products/inflatable-games/${slug}/`;
  if (!fields.title || fields.title.length > 60) throw new Error(`Invalid title for ${route}: ${fields.title}`);
  if (!fields.description || fields.description.length > 158) throw new Error(`Invalid description for ${route}: ${fields.description.length}`);
  if (titles.has(fields.title.toLowerCase())) throw new Error(`Duplicate title: ${fields.title}`);
  if (descriptions.has(fields.description.toLowerCase())) throw new Error(`Duplicate description: ${route}`);
  titles.add(fields.title.toLowerCase());
  descriptions.add(fields.description.toLowerCase());
  metadata[route] = { ...(metadata[route] ?? {}), ...fields };
}
await writeFile(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`);
console.log(`Refined ${Object.keys(pages).length} inflatable-game product titles and meta descriptions.`);

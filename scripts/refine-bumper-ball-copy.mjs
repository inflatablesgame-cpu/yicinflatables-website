import { readFile, writeFile } from 'node:fs/promises';

const metadataPath = new URL('../src/data/seo-metadata.json', import.meta.url);
const refinementsPath = new URL('../src/data/on-page-refinements.json', import.meta.url);
const metadata = JSON.parse(await readFile(metadataPath, 'utf8'));
const refinements = JSON.parse(await readFile(refinementsPath, 'utf8'));
const bumperCopyPath = new URL('../src/data/bumper-ball-copy.json', import.meta.url);
const bumperCopy = JSON.parse(await readFile(bumperCopyPath, 'utf8').catch(() => '{}'));

// Product names and category-level buyer themes were checked against the
// catalog and the saved Semrush bumper-ball research. No image or protected
// product specification is used or changed here.
const copy = {
  'best-bumper-balls-for-kids': {
    title: 'Bumper Balls for Kids | YIC',
    meta: 'Small bubble-ball model for commercial sports programs and event fleets. Confirm participant fit and the intended activity with YIC before ordering.',
    summary: 'For buyers comparing small bumper-ball options, match this listing to the intended participant group using the model guidance. A kids-focused query does not establish an age range or user capacity.',
  },
  'inflatable-kids-bumper-balls': {
    title: 'Inflatable Kids Bumper Balls | YIC',
    meta: 'YIC supplies inflatable bumper balls to schools, sports venues, event operators and rental businesses. Match this listing to participant fit and the planned session format.',
    summary: 'This inflatable bumper-ball listing serves schools, activity providers and rental-equipment buyers planning supervised group sessions. Confirm participant fit and activity rules for the selected model.',
  },
  'best-inflatable-bumper-balls-for-kids': {
    title: 'Kids Inflatable Bumper Balls | YIC',
    meta: 'Compare kid-focused bumper-ball options by the model’s documented fit, playing area and operating instructions. The word best does not replace those product checks.',
    summary: 'Compare this kids-focused bumper-ball option with other models by intended participants, activity format and operating instructions. No product is best for every venue or group.',
  },
  'human-bubble-ball-for-kids': {
    title: 'Human Bubble Ball for Kids | YIC',
    meta: 'A human bubble-ball listing for commercial event and rental-equipment buyers. Confirm user fit and the approved activity with the factory; the product name does not establish an age rating.',
    summary: 'Event operators considering a human bubble ball for children should confirm the model’s intended participant fit and use instructions with YIC. The search phrase does not set an age rating.',
  },
  'kids-blow-up-bumper-balls': {
    title: 'Kids Blow-Up Bumper Balls | YIC',
    meta: 'Source this kids-focused bumper-ball model for a commercial activity or fleet. Confirm participant suitability, session rules, quantity and the written supply scope with YIC.',
    summary: 'This kids-focused bumper-ball listing is intended for commercial activity buyers. Check the participant group, supervision plan and session format against the exact model instructions.',
  },
  'tpu-soccer-balls': {
    title: 'Human Soccer Bumper Ball | YIC',
    meta: 'This human-soccer-ball listing belongs to YIC’s commercial bumper-ball range. Confirm the intended body-bumper activity and compatible use before comparing it with standard footballs.',
    summary: 'The catalog groups this human soccer ball with bumper-ball equipment. Buyers should confirm the intended body-bumper activity and model format before comparing it with standard footballs.',
  },
  'zorb-balls-for-kids': {
    title: 'Zorb Balls for Kids | YIC',
    meta: 'Zorb and bumper-ball searches can describe different activities. Confirm whether this listed model matches the buyer’s intended supervised group format before placing a factory order.',
    summary: 'Zorb and bumper-ball searches can refer to different equipment and activities. Confirm the intended format, participant fit and operating guidance before selecting this kids-focused model.',
  },
  'inflatable-bubble-soccer-ball-manufacturer': {
    title: 'Inflatable Bubble Soccer Balls | YIC',
    meta: 'Buyers sourcing bubble-soccer equipment can review this listed model with YIC, a manufacturer and supplier. Confirm participant fit, event format, quantity and destination in the quotation.',
    summary: 'YIC manufactures and supplies inflatable bubble-soccer equipment to commercial buyers. Use the product listing to identify the model, then confirm participant fit and event format in the quotation.',
  },
  'buy-human-bubble-ball': {
    title: 'Human Bubble Ball for Sale | YIC',
    meta: 'YIC manufactures this human bubble-ball model for business buyers. Share the planned event format, participant requirements, quantity and destination to confirm a factory quotation.',
    summary: 'Businesses looking to buy a human bubble ball can send YIC the intended group activity, participant requirements, quantity and destination for a model-specific factory quotation.',
  },
  'human-bubble-ball-for-adults': {
    title: 'Adult Bumper Balls | YIC',
    meta: 'A bumper-ball option for adult-oriented event programs and commercial fleets. Check user fit and the intended play format against the model guidance rather than inferring a limit from its name.',
    summary: 'This adult-focused bumper-ball listing can be evaluated for event programs and rental fleets. Confirm participant fit and activity rules from the model guidance rather than inferring limits from the title.',
  },
  'human-bubble-ball-rental': {
    title: 'Commercial Zorb Bumper Balls | YIC',
    meta: 'Zorb bumper-ball equipment for operators to purchase for events and fleets; this is not a local rental booking. Request a factory quote from YIC.',
    summary: 'YIC manufactures and supplies Zorb bumper-ball equipment for operators to purchase for their own events or fleets. This listing is a product offer, not a local rental booking.',
  },
  'inflatable-bumper-balls-for-adults-rental': {
    title: 'Adult Inflatable Bumper Balls | YIC',
    meta: 'Review this adult-focused bumper-ball model for commercial group activities. Confirm participant fit, venue layout and the intended session format with YIC before ordering.',
    summary: 'Commercial operators can evaluate this adult-oriented inflatable bumper ball for group activities and rental fleets. Confirm participant fit and venue use for the selected model.',
  },
  'inflatable-human-bubble-balls': {
    title: 'Human Bubble Balls for Events | YIC',
    meta: 'This human bubble-ball model is listed for event-equipment buyers. Plan the participant briefing, play area and supervised session around the model instructions and venue requirements.',
    summary: 'Event operators sourcing human bubble balls should plan participant briefings, the play area and supervised session flow around the selected model instructions.',
  },
  'large-human-bubble-ball-for-adults': {
    title: 'Large Human Bubble Balls for Adults | YIC',
    meta: 'A large-format human bubble-ball listing for event and fleet buyers. Verify fit for intended participants and allow the site area required by the approved activity plan.',
    summary: 'Buyers considering a large human bubble ball for adult-oriented programs should verify participant fit and the activity footprint for their own venue before ordering.',
  },
  'inflatable-bumper-balls-for-adults': {
    title: 'Adult Bumper Ball Equipment | YIC',
    meta: 'Source inflatable bumper balls for adult-oriented group programs through YIC. Confirm each participant’s fit, venue conditions and the exact model scope in the quotation.',
    summary: 'This adult-oriented bumper-ball model is supplied for commercial event and rental-equipment programs. Confirm participant fit, venue conditions and the selected model scope in writing.',
  },
  'bubble-soccer-football-inflatable': {
    title: 'Inflatable Soccer Bubble Ball | YIC',
    meta: 'This soccer-bubble product is commercial activity equipment for event and rental operators. Confirm its intended bumper-ball use, player fit and operating instructions before purchase.',
    summary: 'This inflatable soccer bubble belongs to a commercial bumper-ball category. Confirm its intended activity, participant fit and operating guidance with YIC before purchase.',
  },
  'commercial-bumper-balls': {
    title: 'Commercial Bumper Balls | YIC',
    meta: 'YIC supplies commercial bumper balls to sports, event and rental-equipment buyers. Compare the listed model with participant fit, playing surface and the operator’s session plan.',
    summary: 'Commercial bumper-ball buyers can compare this listing against the participant group, playing surface and session plan for their sports, event or rental operation.',
  },
  'inflatable-bumper-ball-human': {
    title: 'Inflatable Body Bumper Ball | YIC',
    meta: 'A human body-bumper listing for business buyers planning supervised group play. Confirm the model’s intended fit and session rules with YIC; do not infer capacity from the product name.',
    summary: 'This inflatable body bumper is listed for supervised group play. Commercial buyers should confirm the intended participant fit and session rules with YIC rather than infer capacity from the name.',
  },
  'soccer-inflatable-bubble': {
    title: 'Soccer Inflatable Bubble | YIC',
    meta: 'Review this soccer-bubble model for a commercial activity program. Share the participant group, playing surface and event format so YIC can confirm the correct equipment scope.',
    summary: 'A soccer inflatable bubble for commercial activity buyers planning participant sessions. Share the user group, playing surface and event format so YIC can confirm the model scope.',
  },
  'bubble-soccer-suits-for-sale': {
    title: 'Bubble Soccer Suits for Sale | YIC',
    meta: 'Buy bubble-soccer equipment from YIC for an event program or operating fleet. Confirm how many units are required and the intended participant fit in the written quotation.',
    summary: 'Operators buying bubble-soccer suits should state the required unit quantity and participant group. Confirm the selected model and written supply scope before adding equipment to a fleet.',
  },
  'commercial-zorb-balls': {
    title: 'Commercial Zorb Balls | YIC',
    meta: 'Zorb terminology can refer to more than one activity. Confirm that this listed commercial bumper-ball model matches the intended format, participants and venue before ordering.',
    summary: 'Commercial Zorb searches span different activity formats. Check that this listed bumper-ball model fits the intended use, participants and venue before placing an order.',
  },
  'inflatable-bubble-suit-for-adults': {
    title: 'Adult Inflatable Bubble Suit | YIC',
    meta: 'An adult-focused bubble-suit model for commercial event and rental operators. Check participant fit, activity instructions and the venue plan before adding it to a fleet.',
    summary: 'This adult-focused inflatable bubble suit is listed for event and rental operators. Review participant fit, model instructions and venue requirements before adding it to a fleet.',
  },
  'inflatable-soccer-ball-suit': {
    title: 'Inflatable Soccer Ball Suit | YIC',
    meta: 'Source this soccer-ball suit for a commercial group activity. Confirm the model’s intended use, participant fit and event operating plan with YIC before purchase.',
    summary: 'Event businesses considering an inflatable soccer-ball suit should confirm the model’s intended use, participant fit and operating plan with the manufacturer before purchase.',
  },
  'inflatable-soccer-bubbles': {
    title: 'Inflatable Soccer Bubbles | YIC',
    meta: 'YIC supplies inflatable soccer-bubble equipment to event, sports and rental businesses. Use the listed model and its operating guidance to plan participant fit and session flow.',
    summary: 'YIC supplies inflatable soccer bubbles for business buyers planning event, sports or rental activities. Use the selected model guidance to plan participant fit and supervised session flow.',
  },
  'inflatable-soccer-bumper': {
    title: 'Bubble Football Bumper Ball | YIC',
    meta: 'Bubble-football buyers can review this bumper-ball listing as commercial activity equipment. Confirm the intended player format and venue plan with YIC before selecting a model.',
    summary: 'Bubble-football operators can evaluate this bumper-ball listing for a commercial activity program. Confirm the player format and venue plan with YIC before choosing equipment.',
  },
  'inflatable-zorb-ball': {
    title: 'Inflatable Zorb Ball | YIC',
    meta: 'This inflatable Zorb listing is intended for commercial-equipment buyers. Confirm whether the model suits the planned bumper-ball or Zorb activity, plus participant fit and operating instructions.',
    summary: 'The term inflatable Zorb can describe different activities. Confirm this model’s intended format, participant fit and operating instructions for the planned commercial use.',
  },
  'kid-inflatable-soccer-ball': {
    title: 'Kids Inflatable Soccer Ball | YIC',
    meta: 'Compare this kids-focused soccer-ball listing with the intended participant group and activity. Confirm model fit with YIC; the product title does not set an age or capacity limit.',
    summary: 'Buyers considering this kids-focused inflatable soccer ball should confirm the intended activity and participant fit with YIC. The product name does not establish an age or capacity limit.',
  },
  'inflatable-bumper-ball-cheap': {
    title: 'Inflatable Bumper Ball | YIC',
    meta: 'Compare bumper-ball quotes by model, written supply scope, destination and operating needs, not price alone. Request a factory quote from YIC.',
    summary: 'Compare this bumper-ball quotation by model, written equipment scope, destination and operating requirements. A low-price search phrase does not define the right fleet purchase.',
  },
  'inflatable-bumper-balls-for-sale': {
    title: 'Inflatable Bumper Balls for Sale | YIC',
    meta: 'YIC manufactures and supplies inflatable bumper balls for event, sports and rental businesses. Send the model, quantity and destination to request a factory quotation.',
    summary: 'Businesses looking for inflatable bumper balls can source this model from YIC for event, sports or rental operations. Confirm the model, unit quantity and destination in a factory quotation.',
  },
  'inflatable-bumper-balls-commercial': {
    title: 'Commercial Inflatable Bumper Balls | YIC',
    meta: 'Review this commercial bumper-ball model for a business purchase. Confirm the intended participant group, activity format, quantity and written supply scope with YIC.',
    summary: 'This commercial inflatable bumper-ball listing is for business buyers. Confirm the participant group, activity format, required quantity and written supply scope with YIC.',
  },
};

for (const [slug, fields] of Object.entries(copy)) {
  const path = `/products/bumper-ball/${slug}/`;
  const firstSentence = fields.meta.split(/(?<=[.!?])\s+/)[0].replace(/[.!?]+$/g, '');
  const metaDescription = `${firstSentence}. Request a factory quote from YIC.`;
  metadata[path] = { ...(metadata[path] ?? {}), title: fields.title, description: metaDescription };
  bumperCopy[slug] = fields.summary;
  if (refinements[slug]?.description && Object.keys(refinements[slug]).length === 1) delete refinements[slug];
}

await writeFile(metadataPath, JSON.stringify(metadata, null, 2) + '\n');
await writeFile(refinementsPath, JSON.stringify(refinements, null, 2) + '\n');
await writeFile(bumperCopyPath, JSON.stringify(bumperCopy, null, 2) + '\n');
console.log(`Refined ${Object.keys(copy).length} bumper-ball pages with model-specific copy and supplier-focused titles/meta.`);

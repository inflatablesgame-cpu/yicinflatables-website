export type BuyerSupplement = {
  heading: string;
  sections: Array<{ heading: string; text: string }>;
  faqs: Array<{ question: string; answer: string }>;
};

// Additions for the remaining 27 Search Console priority URLs. Existing copy,
// catalog specifications and earlier product research remain in site.ts.
export const productBuyerSupplements: Record<string, BuyerSupplement> = {
  'inflatable-logo-display': {
    heading: 'Make the listed logo display work at a real event',
    sections: [
      { heading: 'Check visibility from the visitor route', text: 'Mark the display position and the main approach on the event plan. Assess whether people can read the existing graphic from that direction and whether nearby booths, queues or stage equipment will obscure it. Increasing dimensions alone does not guarantee legibility; review the listed design at the proposed scale before ordering.' },
      { heading: 'Distinguish a visual effect from supplied equipment', text: 'A presentation image or mockup may show an illuminated appearance without establishing a lighting package. Use the written original accessory list and electrical documentation for the actual unit. Coordinate any separately operated event lighting with the venue without assuming it is integrated into this display.' },
      { heading: 'Plan repeated installation as part of the campaign', text: 'A touring display needs a record of its approved dimensions, deployment position, original inflation and anchoring arrangement, and packing inventory. Give each venue the same equipment brief and check local site conditions. Follow the model’s weather restrictions; claims made for an advertising pillar or another supplier’s replica are not ratings for this logo display.' },
    ],
    faqs: [
      { question: 'Can the logo display be placed directly in a pedestrian route?', answer: 'Locate it so the inflatable, its existing anchors and inflation equipment do not obstruct exits or walking routes. Leave room for visitors who stop to view or photograph it. Obtain venue approval for the installation position rather than treating the visible base as its entire working footprint.' },
      { question: 'What proof should a marketing buyer request before shipment?', answer: 'Request an inflated inspection record showing the ordered model, approved scale and existing graphic, together with the agreed packing and accessory inventory. Compare that record with the approved order so a digital mockup is not the only evidence of the supplied display.' },
    ],
  },
  'pokemon-theme-bounce-house': {
    heading: 'Evaluate the themed unit as rental equipment first',
    sections: [
      { heading: 'Match the booking to the actual play layout', text: 'Character-themed search results include bounce-only units and several kinds of combo. Use this model’s listed configuration when describing a rental package. Do not borrow a slide, hoop, splash area, occupancy or age limit from a different Pokémon-themed listing. The theme helps identify the visual style; the model instructions determine how the equipment may be used.' },
      { heading: 'Keep party decoration outside the play system', text: 'Coordinate invitations, table decorations and photo areas around the event without adding loose props, balloons, cords or tableware to the inflatable. Keep the entrance, supervision views, inflation area and anchors accessible. Any attachment to the unit must follow its instructions; a matching party-supply kit is not an approved structural accessory.' },
    ],
    faqs: [
      { question: 'How should a themed rental booking describe this unit to customers?', answer: 'Identify the exact model, listed play features and setup requirements, then state the operator’s applicable participant rules. Keep the description consistent with the equipment being delivered. A character name does not establish additional activities, licensed status or features shown on another rental company’s website.' },
      { question: 'Does character-themed demand determine who may use this bounce house?', answer: 'No. Participant suitability comes from the specific model’s instructions and operating plan. Check the relevant user limits and separate participants when required; do not select an age range from party-theme advice or use artwork popularity as a capacity rule.' },
      { question: 'What indoor checks matter for this themed model?', answer: 'Check the full listed dimensions and required clearance against the room, ceiling fixtures, delivery route and exits. Include the original blower and anchoring arrangement, supervision position and guest queue. Venue approval and the model instructions should guide installation rather than the dimensions alone.' },
    ],
  },
  'commercial-inflatable-pools-for-sale': {
    heading: 'Select the compact pool for its documented function',
    sections: [
      { heading: 'Keep the 1.5 × 1.5 × 0.4 m reference in context', text: 'This is a compact listed pool, not the large family swimming pool or spa often returned by pool searches. Compare its intended function and any documented interface with your activity equipment. The exterior height is not an approved water depth, and external dimensions should not be used to advertise a water volume or participant capacity.' },
      { heading: 'Plan water handling before installation', text: 'Establish how the permitted water activity will be supplied, monitored, emptied and cleaned under the venue rules and model instructions. Keep water away from electrical equipment. A pool name does not establish a filter, treatment system, drain adapter, heater or cover within the original accessory package.' },
      { heading: 'Prepare for collection and seasonal storage', text: 'Allow for controlled emptying, cleaning and complete drying before transport. Inspect seams and valves and protect the unit from damage while moving it. Follow the supplied storage conditions instead of leaving an empty inflatable exposed through a season or applying another pool brand’s temperature limits.' },
    ],
    faqs: [
      { question: 'Can this compact pool replace a large above-ground swimming pool?', answer: 'It should be evaluated for its own documented use and listed size. Do not transfer swimming, filtration or occupancy claims from large ring pools, framed pools or spas to this compact model.' },
      { question: 'Can I calculate the fill level from the listed wall height?', answer: 'No. The listed overall height does not establish usable internal depth or a permitted fill level. Use the model instructions and intended activity specification; do not fill to the top of the wall or publish an estimated capacity as a product fact.' },
    ],
  },
  'inflatable-hungry-hippo-game-for-sale': {
    heading: 'Prepare the four-bay attraction for organized rounds',
    sections: [
      { heading: 'Use the commercial game’s own play method', text: 'Hungry Hippo searches include tabletop launchers, costumes and improvised scooter games. None of those establishes the operation of this large inflatable. Brief players using this model’s documented collection or scoring method and original accessories. Do not add scooters, ropes, baskets or toy replacement parts because they appear in an online activity guide.' },
      { heading: 'Coordinate the bays and central activity area', text: 'Before a round, position participants as instructed and keep the central area clear for the actual game action. Explain the start and finish signals and stop play before staff retrieve or reset game pieces. Give waiting groups a place outside the operating area and keep the supervising attendant’s view clear.' },
      { heading: 'Track equipment between events', text: 'Count the original game pieces and inspect the existing player equipment during packing and setup. Keep damaged or incompatible pieces out of circulation. A complete inventory and a defined reset routine are more useful for repeat bookings than assuming the attraction operates like the tabletop game.' },
    ],
    faqs: [
      { question: 'Does the Hungry Hippo name establish bungee cords or launchers?', answer: 'No. Use only the operating arrangement and original equipment documented for this model. Similar games may use different mechanisms, so do not describe a bungee or launcher feature unless it is already part of this unit’s specification.' },
      { question: 'How can the game fit into a school or corporate event program?', answer: 'Use supervised rounds that follow the model’s participant requirements, with a briefing, a defined score or end signal, and a reset before the next group. A team-building format can be organized around the permitted game without altering its design, material or accessories.' },
    ],
  },
  'commercial-inflatable-water-slide-manufacturer': {
    heading: 'Evaluate this water slide for a rental fleet',
    sections: [
      { heading: 'Compare equivalent water-slide equipment', text: 'A manufacturer search may return permanent fiberglass flumes, domestic play centers and used inflatables. This listing concerns the specified commercial inflatable model. Compare it with the same equipment type and distinguish the new factory supply, original accessories, freight and operating support from a used unit or a local staffed rental package.' },
      { heading: 'Trace the wet-use route through the site', text: 'Map the queue, permitted climbing route, slide landing and exit back to the waiting area. Check that staff can keep the landing clear and see the relevant play areas. Coordinate the water supply and drainage with the venue, and protect the inflation equipment and electrical connections under their instructions.' },
      { heading: 'Allow time to dry a white rental asset', text: 'Review cleaning, inspection and complete drying as part of the booking turnaround. Check high-contact and wet areas before folding and record any wear or damage for repair. The visual appeal of a white unit does not remove the need for a practical storage and transport routine.' },
    ],
    faqs: [
      { question: 'Does the listed overall height establish the rider’s starting height?', answer: 'No. Overall height and slide platform height are different measurements. Use the approved model documentation when assessing the climbing route, landing and rider suitability; do not derive them from the exterior dimensions or another manufacturer’s tall-slide listing.' },
      { question: 'What records help a rental company accept this slide into its fleet?', answer: 'Keep the approved model specification, applicable operating instructions and documentation, original equipment inventory, inspection record and packing details together. Check the delivered unit against that record before making it available for bookings.' },
    ],
  },
  'inflatable-christmas-taco-truck': {
    heading: 'Plan the truck-shaped display as a seasonal event station',
    sections: [
      { heading: 'Identify the listed unit in the event brief', text: 'Use the existing approved design and model record when planning the installation. Searches for Christmas trucks include lawn decorations, while taco-related results often describe small party props and pool floats. Those products do not establish the function or accessories of this truck-shaped commercial display.' },
      { heading: 'Separate a promotional queue from staff access', text: 'Place the display so visitors can approach the intended service or photo side without blocking staff routes, exits, anchors or inflation equipment. For a permitted serving activity, arrange the operator’s separate food-handling equipment and venue approvals independently of the inflatable. Keep heat sources and cooking processes away from the structure.' },
      { heading: 'Keep the display scope clear for a seasonal hire', text: 'A rental company can describe the listed display and its event role without advertising a road vehicle, mobile kitchen or complete catering service. Confirm installation conditions and the original accessory inventory before dispatch, then inspect, clean and fully dry the unit before seasonal storage.' },
    ],
    faqs: [
      { question: 'Can the inflatable be used as a working food truck on a road?', answer: 'No. A truck-shaped inflatable display is not a road vehicle or a fitted mobile kitchen. Transport it as packed event equipment and use it only in the manner documented for the listed model.' },
      { question: 'Does a truck-shaped booth provide food-service permission?', answer: 'No. Any serving operation needs its own venue approval, food-handling arrangements and applicable local requirements. The inflatable’s appearance does not establish food-contact surfaces, sanitation facilities, cooking equipment or a permit.' },
    ],
  },
  'commercial-inflatable-obstacle-course-for-sale': {
    heading: 'Plan the course as a complete event route',
    sections: [
      { heading: 'Assess the full route before promising a race', text: 'Check the listed course layout, start and finish, permitted sequence and operator sightlines. A racing format needs a clear return route outside the course so finished participants do not cross the next start. Do not promise parallel racing lanes or extra obstacles from a general obstacle-course search unless they belong to this model.' },
      { heading: 'Match the event to documented participant limits', text: 'School field days and corporate sessions may involve very different users. Use the model’s participant requirements and the operator’s plan to decide who can take part and how groups are released. An “adult obstacle course” search result or a permanent playground’s rating does not establish suitability for this inflatable.' },
      { heading: 'Include the unpacked and packed course in procurement', text: 'Check delivery access and the installation route as well as the play footprint. Request the actual packing and handling information for the ordered unit, then plan unloading, setup, drying and storage around those figures. Do not assume a portable inflatable can be lifted or installed by one person.' },
    ],
    faqs: [
      { question: 'Can a team-building event change the obstacles or route?', answer: 'Organize the event around this course’s existing layout and permitted direction. Team scores or relays can be managed separately where the instructions allow, but do not move, bypass or alter built-in obstacles to imitate a ropes course, mud run or ninja rig.' },
      { question: 'How should an operator keep the finish clear?', answer: 'Set the waiting area and return path outside the finish and landing space, brief participants on where to leave, and release the next group only according to the course instructions. Position attendants to monitor transitions and stop the activity if the route becomes obstructed.' },
    ],
  },
  'inflatable-foam-pit-for-sale': {
    heading: 'Assess the 10 × 10 m enclosure as part of an operating system',
    sections: [
      { heading: 'Define what the enclosure will contain', text: 'Foam-pit searches cover soap-foam party areas, loose foam-block pits and specialist landing equipment. Define the intended activity before comparing this enclosure with those products. Its listed size and material do not establish an impact rating, a jump height, a permitted fill depth or a complete gymnastics installation.' },
      { heading: 'Allow access for a full cleanout', text: 'A large enclosure needs a maintenance route as well as guest access. Plan how staff will reach the floor, seams and perimeter for inspection, cleaning and drying. If the approved use involves a separate medium, include its removal and care in the operating plan; do not pack the inflatable with residual moisture or concealed debris.' },
      { heading: 'Compare purchase costs on the same basis', text: 'Compare the listed enclosure and original accessories as one defined equipment scope. Shipping, unloading, storage space and the venue’s separate activity equipment affect the buyer’s total project cost. A price for foam blocks or a staffed foam-party service is not a like-for-like price for this inflatable.' },
    ],
    faqs: [
      { question: 'Does the large footprint establish a safe gymnastics landing area?', answer: 'No. Footprint alone cannot establish landing performance. Any gymnastics or stunt application requires an appropriately specified complete system and operating documentation. Do not use another manufacturer’s foam-block density, fill depth or airbag rating as a rating for this enclosure.' },
      { question: 'What inspection records are useful for a large commercial enclosure?', answer: 'Record the unit identification, inspection date, condition of the inflatable surfaces and seams, inflation checks, cleaning and drying, repairs and any restriction on use. Use the model instructions to decide when the enclosure is ready to return to service.' },
    ],
  },
  'inflatable-foam-pit-rental': {
    heading: 'Build the foam-pit booking around the actual venue',
    sections: [
      { heading: 'Translate a customer request into a site brief', text: 'A customer asking for a foam pit may mean a foam-party enclosure or a filled activity area. Establish the permitted activity, surface, usable dimensions, access, utilities and cleanup arrangements before offering a booking. The search term “rental” describes the customer’s intended use; YIC’s listing remains an equipment purchase for the operator.' },
      { heading: 'Separate the inflatable from the event service', text: 'Keep the listed unit and its original accessories in the equipment record. Plan the rental company’s own delivery, installation, supervision, activity equipment and collection separately. This helps the operator quote an event without assuming that a machine, solution, loose fill or staff are part of the factory-supplied enclosure.' },
    ],
    faqs: [
      { question: 'What should be agreed with the venue before a foam-pit booking?', answer: 'Confirm the permitted use and site position, access, surface protection, available utilities where needed, participant routes and the venue’s cleanup and wastewater requirements. Obtain the relevant site approvals before promising an installation; an enclosure does not remove those obligations.' },
      { question: 'How should a rental business plan the gap between bookings?', answer: 'Allow time for unloading, inspection, cleaning, complete drying and repacking under the model instructions. The next booking should depend on the equipment being ready, not just on the previous event ending. Keep any damaged or incompletely dried unit out of the available inventory.' },
      { question: 'Does a foam-pit rental page establish a stunt-bag use?', answer: 'No. Specialist stunt bags and jump-tower rental packages are different systems with their own ratings and operating procedures. Do not advertise this enclosure for elevated jumps or acrobatics on the basis of similar search results.' },
    ],
  },
  'inflatable-foam-pit': {
    heading: 'Check the complete use case for the 5 × 5 m pit',
    sections: [
      { heading: 'An enclosure and a landing system are different specifications', text: 'This listing supplies the inflatable model described in the catalog. A foam-block pit, a ball pit and an impact-absorbing airbag have different operating requirements. Establish the permitted activity from the model documentation before choosing any separate medium or placing the unit beside other equipment.' },
      { heading: 'Keep the perimeter available for inspection', text: 'Plan a route for staff to inspect the walls and floor without crossing an active activity area. Check for objects that could puncture or damage the inflatable and for moisture or debris before packing. Follow the specified cleaning method; a chemical suitable for another foam or plastic product may not suit this listed material.' },
    ],
    faqs: [
      { question: 'Can I estimate the required foam blocks from the 5 × 5 m size?', answer: 'The footprint does not establish a fill specification or confirm that foam blocks are an approved medium. First verify the intended use and complete system requirements. Do not calculate a gymnastics landing system by copying another supplier’s block count or fill percentage.' },
      { question: 'Can an inflatable foam pit be treated as a swimming pool?', answer: 'Not on the strength of its name or enclosure shape. Water retention, depth, drainage and permitted activities must be established by the model documentation. Do not add water or advertise swimming unless that use is specifically supported for the listed unit.' },
      { question: 'What should be checked before returning the pit to storage?', answer: 'Inspect the inflatable for damage, remove debris and any separate activity material, and clean and dry it as instructed. Confirm that valves or inflation components and the original accessories are accounted for, then pack the unit so it is protected during transport and storage.' },
    ],
  },
  'inflatable-foam-party-pit': {
    heading: 'Plan the foam-party zone beyond the enclosure walls',
    sections: [
      { heading: 'Coordinate the separate foam equipment', text: 'For a permitted foam-party installation, the event operator must coordinate the existing enclosure with the separately documented foam-generation system. Check the machine position, hoses, water supply and electrical arrangement with the venue and equipment instructions. Do not attach a cannon or other equipment to an inflatable wall unless that arrangement is explicitly approved.' },
      { heading: 'Manage spillover and the exit route', text: 'An enclosure does not guarantee that foam or moisture will stay inside it. Plan where participants leave, how nearby walking surfaces will be monitored and how runoff will be handled under the venue’s rules. Keep staff sightlines, access and emergency routes clear throughout the activity.' },
      { heading: 'Finish the event with a drying plan', text: 'Budget time and a suitable area for cleaning and complete drying before folding. Coordinate removal of the activity medium with the venue rather than assuming a drain or lawn can receive it. Follow the actual product and solution instructions; a generic “biodegradable” claim is not a disposal permission.' },
    ],
    faqs: [
      { question: 'Does this pit make a foam party suitable for any indoor venue?', answer: 'No. The venue must accept the activity and assess the floor, moisture protection, ventilation, utilities, slip risks, cleanup and exits. The enclosure’s dimensions do not establish indoor permission or the suitability of a particular foam solution.' },
      { question: 'Can a foam-party operator promise a participant capacity from the pit dimensions?', answer: 'Do not derive capacity from footprint alone or from a foam-machine advertisement. Follow this model’s operating limits and the event risk assessment, including visibility, participant suitability, access and supervision. Use controlled groups if required by that plan.' },
    ],
  },
  'christmas-inflatable-gingerbread-house': {
    heading: 'Plan a gingerbread-house display for a seasonal event',
    sections: [
      { heading: 'Give the display a defined role', text: 'Choose whether the installation will serve as a photo backdrop, a themed arrival point or another use permitted by the model documentation. Those roles create different queue and access needs. A gingerbread-house appearance alone does not establish that guests may enter, climb or bounce on the structure, or that it provides an occupied weather shelter.' },
      { heading: 'Review the view and the working area together', text: 'Plan the main viewing direction and camera position before sizing the installation. Leave room for the structure, its existing inflation and anchoring arrangement, staff access and a queue that does not block venue routes. Compare the dimensions with the full venue plan rather than using the display’s visible front width as the complete installation area.' },
      { heading: 'Prepare for the next holiday season', text: 'A seasonal rental asset may spend longer in storage than on display. Inspect it after the event, clean and dry it under the supplied care instructions, and record any damage before packing. Keep the model identification and original accessory inventory together so the next installation starts with a complete equipment check.' },
    ],
    faqs: [
      { question: 'Can a household gingerbread inflatable listing be used to estimate this commercial installation?', answer: 'No. A small lawn decoration may have different construction, inflation, electrical requirements and permitted use. Use this model’s listed material, approved dimensions and existing accessory package. Retail lighting, blower ratings and weather claims do not transfer to this product.' },
      { question: 'What should the venue approve before advertising a gingerbread-house attraction?', answer: 'Agree on the permitted guest interaction, installation position, access and exit routes, queue, operating hours and site requirements. Confirm any required model-specific documentation before advertising the structure as an attraction that visitors can enter or use.' },
    ],
  },
  'inflatable-wipeout-obstacle-course-rental': {
    heading: 'Operate a rotating Wipeout challenge as its own attraction',
    sections: [
      { heading: 'Compare the mechanism, not just the Wipeout name', text: 'Wipeout search results include linear obstacle runs, water challenges and rotating sweep games. This listing concerns a circular rotating-obstacle arena. Compare it with equipment of the same operating type; a rental price for a long obstacle run or a water slide does not establish the equipment scope or staffing needs of this model.' },
      { heading: 'Use controlled rounds and a clear stop procedure', text: 'Keep entry, participant positioning and exit separate from an active round. The operator should follow the documented start, stop and reset procedure and maintain a clear view of the arena. If a participant needs assistance or the equipment behaves unexpectedly, stop the attraction under its instructions before anyone approaches the mechanism.' },
    ],
    faqs: [
      { question: 'Does the Wipeout name mean this arena may be used with water?', answer: 'No. Results for Wipeout water slides or floating courses describe other attractions. Use this rotating game only in the conditions permitted by its own operating documentation; do not add water or treat the arena as a pool.' },
      { question: 'How should a rental company compare the factory purchase with an event rental package?', answer: 'Compare the listed arena and its existing drive, control and accessory scope with the written equipment quotation. A local event package may also include delivery, setup, staffing and a session schedule. Those services are operational costs for the rental business, not evidence that the factory sale includes them.' },
      { question: 'What should staff check when changing participants?', answer: 'With the attraction stopped as required, check the arena, participant positions and access route under the operating instructions. Brief the next group before starting. Do not derive capacity, minimum age or speed settings from a video or another supplier’s Wipeout product.' },
    ],
  },
  'inflatable-basketball-connect-4-game': {
    heading: 'Run a basketball four-in-a-row station indoors',
    sections: [
      { heading: 'Allow for the shot, not only the inflatable footprint', text: 'The listed dimensions describe the inflatable, while an indoor installation also needs a usable shooting approach and a clear ball-retrieval area. Check the ball trajectory against lights, sprinklers, roof members and nearby activities. Keep the waiting line outside the shooting space, and confirm the complete arrangement with the venue before accepting a booking.' },
      { heading: 'Make the result easy for players to follow', text: 'The four-in-a-row objective adds a strategy element to basketball shooting. Brief players on whose turn it is, how a successful shot is recorded on this model and what ends the round. A manual inflatable game should not be advertised with the electronic sensing, LED scoring or timed modes found on some rigid arcade machines.' },
    ],
    faqs: [
      { question: 'How can an event operator avoid long delays between four-in-a-row games?', answer: 'Decide the round format in advance and have an attendant explain the objective before players step up. After each result, stop shooting, retrieve and reset the existing game pieces as instructed, then admit the next players. Allow for reset time when planning the queue rather than assuming every shot produces a new game.' },
      { question: 'Can ordinary full-size basketballs be substituted in this inflatable game?', answer: 'Use the balls specified for the existing target and ball path. A different diameter, weight or inflation pressure may affect operation. Keep the original accessory configuration and follow the model instructions instead of selecting balls from a generic basketball-hoop listing.' },
      { question: 'Is this the same product as a giant plastic Connect Four board?', answer: 'No. The inflatable version involves basketball shooting and requires a shooting area, inflation setup and ball management. A drop-disc board has a different play action and installation footprint, so its dimensions, reset mechanism and accessories should not be used as specifications for this game.' },
    ],
  },
  'connect-four-basketball-inflatable': {
    heading: 'Size the four-in-a-row game around the event workflow',
    sections: [
      { heading: 'Measure three working areas', text: 'Provide the space for the inflatable itself, the players’ shooting approach and the queue or next team. Mark doors, overhead obstructions and neighboring event stations on the venue plan. Size customization should resolve site fit while retaining this model’s existing design, listed material and original accessory package.' },
      { heading: 'Choose a competition format before the event', text: 'A four-in-a-row station can support successive head-to-head rounds or a short tournament when the operator applies clear rules. Explain turn order, the winning line and how this model records each successful shot. Keep any tournament score on the operator’s own event record; the product name does not establish an electronic scoreboard or automatic winner detection.' },
      { heading: 'Build reset time into the program', text: 'Guests need to see when a round has finished and when the next one begins. Pause play while the existing balls and targets are reset, keep retrieval separate from active shooting, and check the unit before changing groups. This makes the station easier to manage alongside other carnival games without changing its construction or adding features.' },
    ],
    faqs: [
      { question: 'What should a venue plan show for a custom-size basketball four-in-a-row unit?', answer: 'Show usable floor dimensions, access and exits, ceiling obstructions, the shooting approach, audience position and the required inflation area. State that only dimensions are being reviewed: the existing design, material and supplied accessories remain the reference configuration.' },
      { question: 'Does a four-in-a-row game need the same rules as a timed basketball shootout?', answer: 'No. A timed shootout counts baskets, while four-in-a-row combines shooting with a line-building objective. Use rules that match this model’s actual target and scoring arrangement. Do not promise arcade timers, sensors or alternative game modes unless they are already specified for this product.' },
    ],
  },
  'inflatable-bumper-balls-for-adults-rental': {
    heading: 'Prepare adult bumper balls for repeated group sessions',
    sections: [
      { heading: 'Check fit before organizing teams', text: 'An adult label does not establish that every participant will fit this wearable ball. Use the operating instructions for the listed model to check body fit, access to the existing grips and straps, and the participant restrictions before assigning teams. Match players appropriately; a larger group should rotate through supervised sessions rather than crowd the playing area.' },
      { heading: 'Keep the field and changeover area separate', text: 'A rental program needs space for play, a waiting group, fitting checks and rest breaks. Assess the proposed surface for sharp objects, nearby obstacles and changes in level. Confirm that the model permits that surface, establish a clear stop signal, and keep spectators outside the play area. The inflatable body is not a substitute for an operator or a documented activity plan.' },
    ],
    faqs: [
      { question: 'Does buying these bumper balls provide a complete bubble-soccer event?', answer: 'The purchase concerns the listed bumper-ball equipment. A soccer ball, goals, field, referee and event service must not be assumed from the rental search term. Compare the existing accessory list with your own event inventory and plan any separate operational equipment without changing this model’s supplied configuration.' },
      { question: 'What should staff do when a bumper ball loses pressure during a session?', answer: 'Stop that participant’s activity and remove the ball from use. Check it according to the model instructions, including the valve, seams, straps and grips. Return it to service only after the cause is resolved and the required checks are complete; do not continue play with reduced pressure.' },
      { question: 'How can a fleet keep individual bumper balls traceable?', answer: 'Keep a unit record linking each ball to its inspection, cleaning, repair and storage history. Record problems found during fitting or between sessions so a damaged unit is not mixed back into the available set. Follow the supplied care instructions for cleaning and complete drying before packing.' },
    ],
  },
};

export const categoryBuyerSupplements: Record<string, BuyerSupplement> = {
  'bounce-house': {
    heading: 'Build a bounce-house range around the bookings you can serve',
    sections: [
      { heading: 'Choose an anchor model before adding another theme', text: 'A rental fleet can compare a broadly usable jumping model with a distinct themed or white-event unit. Start with the venues and enquiries your business actually receives, then compare each model’s listed features and site requirements. Two visually different units may fill the same booking role; a different appearance alone is not evidence that the fleet needs both.' },
      { heading: 'Check how the unit moves through a working day', text: 'Consider delivery access, installation, supervision, collection, cleaning and storage together. A model that suits a customer’s garden may still be unsuitable for your handling or drying arrangements. Request the actual packed dimensions and handling information, then check them against your vehicle, storage route and crew plan.' },
      { heading: 'Keep commercial-use evidence tied to the model', text: 'Use the listed material and configuration as the starting specification. Ask for the applicable instructions, inspection record and market documentation for the selected unit. General claims about PVC, residential fabric or a supplier’s entire range do not establish participant limits, expected service life or approval for one model.' },
    ],
    faqs: [
      { question: 'Should a rental company buy several themes or duplicate a popular model?', answer: 'Use your own booking history, declined enquiries and simultaneous-event demand. A second copy may help when the same model is regularly requested on the same date; a different theme may suit a distinct customer package. Compare the additional unit’s transport, setup and storage needs before deciding.' },
      { question: 'How can a new fleet compare a purchase with consumer bounce-house prices?', answer: 'Compare the exact equipment type, listed specification, original accessories, packing, freight and applicable support. A small home-use price is not a like-for-like benchmark for a commercial unit, and a local rental price includes a different mix of service and equipment costs.' },
    ],
  },
  'bounce-house-combo': {
    heading: 'Assess the play sequence inside a bounce-and-slide combo',
    sections: [
      { heading: 'Follow the participant from entry to exit', text: 'Trace how users enter, bounce, approach the climb and leave the slide on the actual model. A slide that exits beside the entrance creates a different queue arrangement from one with a separate exit. Compare the transitions and supervision views, not just the number of activities in a product name.' },
      { heading: 'Count operating tasks as well as play features', text: 'More features can add variety to a rental package, but also add areas to inspect, clean and monitor. Check how staff will see the bouncing and sliding zones and how participants will be grouped under the model instructions. A multi-activity label does not make mixed-age play or unattended use appropriate.' },
      { heading: 'Select wet or dry bookings from documented uses', text: 'Some combo models support specified wet and dry arrangements; others do not. Confirm the permitted use and original landing configuration for each shortlisted model before promoting a summer package. Retain the listed equipment rather than improvising pools, hoses or dry-use attachments from another supplier’s combo.' },
    ],
    faqs: [
      { question: 'Does a five-in-one combo accommodate five groups at once?', answer: 'No. The label generally describes activities, not independent play zones or participant capacity. Use the exact model’s limits and operating instructions to determine how participants may use its connected areas.' },
      { question: 'When can a combo be a better fleet purchase than two separate units?', answer: 'A combo may suit bookings where one installation provides the requested mix of bouncing and sliding. Separate units may be more useful when your business needs independent placements or different bookings on the same date. Compare the actual footprint, handling, staffing and customer demand rather than assuming one format always costs less to operate.' },
    ],
  },
  'inflatable-games': {
    heading: 'Choose games by the way guests take part',
    sections: [
      { heading: 'Target stations suit successive attempts', text: 'Basketball, toss and other target formats can be compared by their shooting approach, scoring method, ball retrieval and reset routine. A clearly explained objective helps an attendant move from one participant to the next. Check the original game pieces and the actual target arrangement for each model.' },
      { heading: 'Group challenges need coordinated rounds', text: 'Arena and multi-player formats need a shared start, a clear finish and time to reset before the next group. Compare the player positions and attendant views with the kind of school, corporate or festival program you serve. The largest inflatable is not automatically the best choice for a tightly scheduled activity rotation.' },
      { heading: 'Mixed game orders should fill different event roles', text: 'A fleet may pair a quick target attempt with a more involved team game when real bookings justify both. Compare the usable event space, crew workload, original accessories and packing for the selected units. Multiple games do not share a blower or power arrangement unless the actual equipment specification permits it.' },
    ],
    faqs: [
      { question: 'How can I compare guest throughput without a published players-per-hour figure?', answer: 'Break the activity into briefing, play, retrieval, reset and changeover. Use the model’s permitted participant limits and a realistic staffed operating plan for your event. Do not infer a guaranteed throughput from footprint or the number of targets.' },
      { question: 'Does an inflatable sports game include electronic scoring?', answer: 'Only if the selected model already specifies it. Manual target games, basketball four-in-a-row units and electronic light-response games are different products. Compare the actual play and scoring equipment instead of applying arcade features to every sports inflatable.' },
    ],
  },
  'advertising-inflatable': {
    heading: 'Connect an inflatable display with a measurable campaign',
    sections: [
      { heading: 'Start with the visitor action', text: 'Decide whether the event needs a visible landmark, a photo position, a sampling station or an arrival point. Compare the listed advertising formats against that purpose. A mascot, product replica, concession-style display and entrance tunnel can each draw attention, but their guest interaction and working areas differ.' },
      { heading: 'Assess the whole installation in its setting', text: 'Check the main viewing direction, surrounding signage, pedestrian routes and original inflation and anchoring arrangement. A display that looks prominent in isolation can be obscured by queues or neighboring stands. Review the selected model at the actual site scale while keeping its existing design, material and equipment package as the reference.' },
      { heading: 'Measure response without promising a sales result', text: 'The campaign team can track enquiries, photo engagement, visits to a staffed booth or a separately presented campaign code. Use those observations to compare deployments. An inflatable can support visibility, but neither a large size nor a product purchase establishes a guaranteed increase in footfall or sales.' },
      { heading: 'Keep a deployment record for repeat campaigns', text: 'Retain the approved model and dimensions, packing inventory, setup instructions and a record of the accepted installation. Check each venue’s conditions before reusing the unit. Stationary displays, wearable costumes and moving air dancers require different operating arrangements and should not be treated as interchangeable promotional products.' },
    ],
    faqs: [
      { question: 'Should a brand choose a logo display or a product-shaped inflatable?', answer: 'Compare what the audience needs to recognize. A logo display foregrounds brand identity; a replica highlights a particular product silhouette. Review the existing models, viewing distance and event role, then select the format that communicates the campaign clearly without relying on extra text or unlisted functions.' },
      { question: 'Can a promotional inflatable automatically be used on a roof or vehicle?', answer: 'No. Elevated, suspended or vehicle-mounted use needs its own approved design and installation assessment. Select and deploy the listed model only for documented uses; a campaign idea found in a general advertising guide does not authorize a different installation.' },
    ],
  },
  'inflatable-slide': {
    heading: 'Compare slide formats before comparing height',
    sections: [
      { heading: 'A dry slide is a distinct purchase', text: 'For dry events, review a model with documented dry-use surfaces and a suitable landing arrangement. Check the climb, slide, landing and exit as a complete route. A water slide does not become a dry slide simply by turning off the water, and a dry slide should not be promoted for wet use without model approval.' },
      { heading: 'Lane count changes the operating plan', text: 'Compare a single route with models that actually provide separate lanes. More lanes introduce different queue, start and finish arrangements; they do not establish a capacity by themselves. Keep users within the model instructions and make sure staff can monitor the relevant transitions.' },
      { heading: 'Overall height is only one site measurement', text: 'Review the full footprint, required clearance, delivery access and original inflation and anchor positions. The top of a decorative feature is not the slide-platform height. Keep spectators and waiting users away from the landing so the operating route remains usable throughout an event.' },
    ],
    faqs: [
      { question: 'Can I improve a dry slide with water, wax or another lubricant?', answer: 'Do not improvise a surface treatment. Follow the selected slide’s instructions for permitted use, cleaning and care. Adding water or lubricant can change friction and stopping behavior and is not an alternative to choosing an appropriately specified model.' },
      { question: 'Is the tallest slide always the best rental purchase?', answer: 'Choose around actual customers and venues. A taller unit may narrow the sites you can serve or change handling, clearance and staffing needs. Compare permitted users, event role, transport and setup alongside the listed dimensions before adding height to a fleet.' },
    ],
  },
  'inflatable-theme-park': {
    heading: 'Turn a themed equipment collection into a workable visitor journey',
    sections: [
      { heading: 'Separate the play route from the venue route', text: 'Map admission, waiting, attraction access, spectator positions and exits around the actual models. A themed play sequence should not consume the venue’s service or emergency access. Review overhead obstructions and staff views as well as the floor area covered by the equipment.' },
      { heading: 'Use the operating schedule to organize groups', text: 'Open play, booked parties and school sessions create different arrival peaks and changeovers. Plan how groups will be admitted, briefed and moved between suitable attractions under each model’s rules. A shared theme does not mean every attraction suits the same participants or can be supervised from one position.' },
      { heading: 'Identify the boundary of a factory equipment order', text: 'A park project can include several listed inflatable models, but the equipment order is not the same as a completed venue business. Confirm which units and original accessories are supplied, and plan building services, admission systems, staffing, local approvals and other venue operations separately.' },
    ],
    faqs: [
      { question: 'Does a large themed layout establish a visitor capacity?', answer: 'No. Capacity depends on the individual model limits and the whole site’s approved operating plan, including circulation, exits and supervision. Do not divide the floor area by a generic space-per-person figure and publish the result as a manufacturer rating.' },
      { question: 'What helps a venue assess a park before opening?', answer: 'Check the installed equipment against the approved model list and site plan. Confirm the instructions, inspection records, original equipment inventory, permitted participant groups and staff procedures. Resolve issues at attraction transitions and visitor routes before admitting the public.' },
    ],
  },
  'inflatable-water-park': {
    heading: 'Specify a water-park system around the operating water area',
    sections: [
      { heading: 'Identify whether each model floats or contains water', text: 'A floating obstacle module, an inflatable perimeter pool and a slide with a pool landing are different equipment types. Classify the shortlisted models by their documented function before planning connections or installation. A product title containing “water park” or “island” is not sufficient evidence of floating use.' },
      { heading: 'Make retrieval and rescue access part of the plan', text: 'For permitted floating installations, review water access, the documented depth requirements, anchoring and module interfaces with the site operator. Include ways to reach and retrieve equipment for inspection as well as the supervised visitor route. A leisure raft or floating dock rating does not establish the load or use limits of a play module.' },
      { heading: 'Account for the season after the purchase', text: 'Compare inspection, water management, cleaning, drying, retrieval and storage needs for the actual equipment type. A venue’s planned opening hours and local water conditions affect the operational workload. Evaluate those costs with freight and installation rather than judging a park only by the number of modules in the initial order.' },
    ],
    faqs: [
      { question: 'Can models from different water-park systems be connected?', answer: 'Do not assume compatibility from similar colors, shapes or attachment points. Verify the intended interface, dimensions, water requirements and operating documentation for the proposed combination before using it. Keep the original model configuration and accessories as the reference.' },
      { question: 'Does buying an inflatable water park include water treatment or lifeguards?', answer: 'The equipment quotation identifies the listed units and original accessories. Site water management, trained supervision, rescue arrangements and venue services are separate operational responsibilities unless the written agreement explicitly provides a service. Do not infer those services from a general park description.' },
    ],
  },
  'inflatable-obstacle-course': {
    heading: 'Source a challenge course for the events your fleet delivers',
    sections: [
      { heading: 'Match the format to the event objective', text: 'A timed race, a supervised fun run and a team activity do not need the same release pattern or scoring. Compare the actual lanes and obstacle sequence with the event you intend to run. A single course purchase does not establish the long-distance route, optional bypasses or staffing of a touring inflatable 5K.' },
      { heading: 'Review bottlenecks and the route back to the start', text: 'Look at where participants slow down to crawl, climb or prepare to slide. Plan queue placement and a return path outside the activity so the finish remains clear. The operating instructions determine participant spacing; adding spectators or a second group inside the course is not a solution to a long queue.' },
      { heading: 'Compare replacement and expansion by compatibility', text: 'For a modular model, confirm the actual interfaces and documented combinations before considering another section. Similar dimensions or themes do not prove that separate units connect. A land-based course, a floating pool course and a rigid ninja rig also have different setup and use requirements.' },
    ],
    faqs: [
      { question: 'What should a rental fleet check when adding a course alongside its existing units?', answer: 'Compare the new course’s booking role, participant requirements, setup access, packed handling, drying needs and staff workload. Assess whether it fills a real gap in your enquiries and event program rather than duplicating an attraction you already struggle to transport or supervise.' },
      { question: 'Can an obstacle course be advertised for all ages?', answer: 'Use the selected model’s documented participant requirements. A family-event theme or an adult-course search result is not a universal age or weight rating. Explain permitted users and group management accurately when the rental business prepares its customer-facing package.' },
    ],
  },
  'inflatable-mechanical-games': {
    heading: 'Evaluate the complete operator-controlled attraction',
    sections: [
      { heading: 'Treat the controller as part of the equipment review', text: 'A mechanical attraction combines its listed inflatable area with model-specific drive and control equipment. Compare the complete original configuration and operating instructions, including start, stop and emergency procedures. A low advertised price for an inflatable surround is not a like-for-like price for a complete mechanical game.' },
      { heading: 'Plan a staffed operating session', text: 'Allow for participant briefing, controlled entry, an active round, a stop and the next changeover. The operator must be able to observe the attraction and reach its controls as required by the instructions. A mechanical bull and a rotating Wipeout game may both be operator-led, but their participant positions and movement are different.' },
      { heading: 'Set a procedure for faults and return to service', text: 'Assign responsibility for inspection, electrical and mechanical checks, maintenance records and fault reporting. Stop and isolate a problem under the model procedure instead of treating the inflatable pad as protection against equipment faults. Keep the unit unavailable until the required checks and repairs are complete.' },
      { heading: 'Separate factory supply from a staffed rental', text: 'Local rental offers may bundle transport, installation, an operator and a booked number of hours. Compare the factory equipment order on its own written scope, then calculate the staffing, venue coordination and maintenance your rental business needs to deliver that service.' },
    ],
    faqs: [
      { question: 'Can a mechanical game run as an unattended carnival station?', answer: 'Plan it as an operator-led attraction under the selected model’s instructions. Do not assume that an automatic mode or an inflatable landing area permits unattended use. Check required operator competence and supervision before offering bookings.' },
      { question: 'Should the same rider limits be used for every mechanical game?', answer: 'No. Use the specific unit’s documented participant restrictions and operating requirements. Mechanical bulls, sweepers and other controlled games have different motions and configurations; another supplier’s weight, height or speed figures are not ratings for the chosen model.' },
    ],
  },
  'bumper-ball': {
    heading: 'Choose wearable bumper balls for a commercial activity program',
    sections: [
      { heading: 'Separate body-bumper formats before comparing a set', text: 'Wearable bubble-soccer balls, children’s torso rings and other inflatable play balls are different products. Compare the listed model’s intended activity, participant fit and original restraint arrangement before comparing quantities. Use the catalog material and dimensions for each model; a retail toy specification is not evidence for a commercial bumper ball.' },
      { heading: 'Buy for the session schedule, not just the team size', text: 'Build the quantity around the number of players actually active at once, the fitting area, rest rotations and the operator’s inspection routine. Compare the existing inflation equipment and accessories with your fleet inventory. A multi-ball purchase does not by itself include a field, goals, staffing or a locally delivered rental event.' },
      { heading: 'Make surface suitability part of selection', text: 'Grass, sports turf and indoor facilities present different abrasion, access and clearance questions. Identify the actual surface and nearby boundaries when shortlisting a model, then check the operating instructions for permitted use. Keep the playing boundary clear of spectators and provide a place to inspect and clean units between sessions.' },
    ],
    faqs: [
      { question: 'Should a rental fleet use the same bumper ball for adults and children?', answer: 'Do not choose by appearance alone. Match each model to its documented participant requirements and check the fit of the existing shoulder straps and handles. Separate unsuitable participants or select another listed model; do not assume that a large ball automatically accommodates every age or body size.' },
      { question: 'What distinguishes a purchase comparison from a local bumper-ball rental quote?', answer: 'A factory comparison covers the listed balls, quantities, existing accessories and shipment. A local rental offer may bundle a playing venue, setup, session leader or other equipment. Compare those scopes separately so service packages do not distort the equipment purchase decision.' },
    ],
  },
};

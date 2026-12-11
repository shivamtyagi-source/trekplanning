/*
 * Trek Fieldbook — trek data (Goechala, Bikat Adventures, Dec 2026 batch)
 * ---------------------------------------------------------------
 * Everything trek-specific lives here: dates, prep plan, day-by-day
 * guidance, operator confirmations and the morning checklist.
 * To add another trek, copy this file, change the content, and point
 * index.html at the new file (see README).
 *
 * Role-specific text uses keys that match data/roles.js
 * (experienced / firstTime). Prep durations use {dur}, filled from the
 * trekker's fitness baseline: Low = min, Moderate = middle, High = max.
 * A session never goes beyond its max: the taper always holds.
 */
window.TF_TREK = {
  id: 'goechala-2026-12',
  name: 'Goechala',
  operator: 'Bikat Adventures',
  region: 'West Sikkim · India',
  start: '2026-12-25',
  end: '2027-01-03',
  itineraryUrl: 'https://www.bikatadventures.com/Home/Itinerary/goechala-trek',
  highPoint: { label: 'Viewpoint 1', m: 4602, day: 7, note: 'Bikat-listed altitude' },
  offloadPrice: 'Rs 5,500',

  /* ---------- Preparation: 13 days, a taper, not a fitness programme ---------- */
  prepIntro: '13 days is too short to build fitness. Keep familiar activity easy, protect your sleep, and avoid hard workouts, long loaded hikes or unfamiliar strength work. Use these days for pack-fit and gear tests.',
  prep: [
    { date: '2026-12-12', title: 'Gear and baseline check',
      why: 'Thirteen days won’t build fitness, but finding a hot spot now saves a blister on the trail.',
      tasks: {
        experienced: { text: 'Easy run or walk for {dur} min, only if this is familiar. Then check shoes, socks, pack and any rubbing.', min: 30, max: 45 },
        firstTime: { text: 'A comfortable {dur}-minute walk in the shoes you plan to trek in. Notice any rubbing, then check how the daypack sits on your shoulders and hips. No fitness test.', min: 25, max: 35 } } },
    { date: '2026-12-13', title: 'Light strength and mobility',
      why: 'Mobility keeps hips and ankles moving freely without adding fatigue you’d carry into the trek.',
      tasks: {
        experienced: { text: 'Familiar mobility and light activation, {dur} min. No heavy leg lifting.', min: 20, max: 30 },
        firstTime: { text: 'Easy mobility for {dur} min. If comfortable, add 1–2 light sets of chair squats or calf raises.', min: 15, max: 20 } } },
    { date: '2026-12-14', title: 'Easy aerobic day',
      why: 'Easy time on your feet keeps your routine going without tiring you out.',
      tasks: {
        experienced: { text: 'Conversational run or brisk walk, {dur} min.', min: 40, max: 50 },
        firstTime: { text: 'Comfortable walk on level ground, {dur} min.', min: 30, max: 40 } } },
    { date: '2026-12-15', title: 'Gentle stairs',
      why: 'A few stairs remind your legs what climbing feels like. Overdoing them would leave you sore for days.',
      tasks: {
        experienced: { text: 'Controlled stairs for {dur} min, only if you’re used to them. Stop well before fatigue.', min: 10, max: 15 },
        firstTime: { text: 'Easy stairs for {dur} min, only if already familiar. Otherwise take a level walk.', min: 5, max: 10 } } },
    { date: '2026-12-16', title: 'Recovery',
      why: 'Recovery days are when your body absorbs the work. Sleep matters more than any session this week.',
      tasks: {
        experienced: { text: 'Rest, or a relaxed walk of up to {dur} min. Gentle mobility.', min: 15, max: 20 },
        firstTime: { text: 'Rest or a short relaxed walk. Prioritise sleep and hydration.' } } },
    { date: '2026-12-17', title: 'Easy movement',
      why: 'A pace you can keep all day is the most useful trekking skill there is.',
      tasks: {
        experienced: { text: 'Easy run or walk, {dur} min. No intervals.', min: 35, max: 45 },
        firstTime: { text: 'Comfortable walk, {dur} min. Practise a relaxed pace you could keep all day.', min: 30, max: 40 } } },
    { date: '2026-12-18', title: 'Pack-fit practice',
      why: 'You’ll wear this pack for hours each day. Small strap changes now make a big difference later.',
      tasks: {
        experienced: { text: 'Walk {dur} min in trek shoes with the pack you expect to use. Keep the load light and familiar.', min: 45, max: 60 },
        firstTime: { text: 'Walk {dur} min with the daypack at its real, light load. Adjust the straps as you go. No heavy loading.', min: 30, max: 45 } } },
    { date: '2026-12-19', title: 'Recovery and feet',
      why: 'Trim toenails and learn where you rub, so long descents don’t hurt your toes.',
      tasks: {
        experienced: { text: 'Rest or an easy walk of up to {dur} min. Inspect toenails, socks and any hot spots.', min: 20, max: 30 },
        firstTime: { text: 'Rest or an easy walk of up to {dur} min. Check your feet and practise blister prevention.', min: 15, max: 20 } } },
    { date: '2026-12-20', title: 'Last comfortable longer walk',
      why: 'This builds confidence, not fitness. Stopping early is completely fine.',
      tasks: {
        experienced: { text: 'Easy walk, {dur} min, if this fits your normal routine. Otherwise shorten it. No hard hills.', min: 60, max: 90 },
        firstTime: { text: 'Easy walk, {dur} min, only if the earlier sessions felt comfortable. Otherwise 30 min is enough. No catch-up training.', min: 30, max: 60 } } },
    { date: '2026-12-21', title: 'Taper begins',
      why: 'Arriving rested matters more than one more session.',
      tasks: {
        experienced: { text: 'Easy walk or very easy jog, {dur} min. No heavy strength or long efforts.', min: 20, max: 35 },
        firstTime: { text: 'Easy walk, {dur} min. Focus on confidence, not speed or distance.', min: 20, max: 30 } } },
    { date: '2026-12-22', title: 'Mobility and kit test',
      why: 'Practising with gloves on shows what you can actually do in the cold.',
      tasks: {
        experienced: { text: 'Mobility, {dur} min. Test all layers, gloves, headlamp and shoe fit.', min: 15, max: 20 },
        firstTime: { text: 'Gentle mobility, {dur} min. Practise layering, and using the headlamp and daypack with gloves on.', min: 10, max: 15 } } },
    { date: '2026-12-23', title: 'Rest and pack',
      why: 'Packing a day early leaves time to fix whatever is missing.',
      tasks: {
        experienced: { text: 'Rest. Final gear audit, charge devices and confirm Bikat logistics.' },
        firstTime: { text: 'Rest. Final gear audit. Pack the daypack and the main bag separately, and confirm your bag arrangement with Bikat.' } } },
    { date: '2026-12-24', title: 'Travel-ready',
      why: 'Arriving tired is the most common avoidable mistake.',
      tasks: {
        experienced: { text: 'No workout. Eat normally, hydrate, travel calmly and sleep as well as you can.' },
        firstTime: { text: 'No workout. Travel calmly, eat normally, and keep essential medicines and documents with you.' } } }
  ],

  /* ---------- Trek days ---------- */
  days: [
    { day: 1, date: '2026-12-25', title: 'Siliguri to Yuksom', route: '150 km drive · arrival and briefing',
      alt: { m: 1720, label: 'Yuksom · approx. 1,720 m' }, effort: 'Travel and settle in',
      focus: 'Travel patiently, hydrate normally, organise paperwork and attend the Bikat briefing. This is the time to clarify camp routine, offloading handover and emergency communication.',
      guidance: {
        experienced: 'Run your own kit check quickly, then stay available. Agree the group plan and the trek leader’s authority. Don’t set expectations about the high point for anyone else.',
        firstTime: 'Ask every question you have at the briefing: camp routine, bag handover, toilets, what to do if you feel unwell. There are no silly questions on day one.' },
      buddyCheck: 'Say each person’s goal for the trek out loud, and agree that nobody is pressured about Viewpoint 1.',
      carry: 'Keep ID, essential medicine, water, travel layers and valuables with you. Keep trekking bags accessible for the equipment check.',
      avoid: 'Don’t start the trek tired from a rushed journey. Don’t assume Yuksom has gear rental, or that forgotten technical gear can be bought locally.' },
    { day: 2, date: '2026-12-26', title: 'Yuksom to Sachen', route: 'Forest trail · first walking day',
      alt: { m: null, label: 'Yuksom approx. 1,720 m · Sachen altitude to confirm with your guide', confirm: true,
             confirmNote: 'Bikat’s page lists two different values for Sachen.' },
      effort: 'Easy start · steady ascent',
      focus: 'Begin conservatively. Settle into footwear, poles, layering and pack adjustment. Keep steps short and use the group’s natural pace.',
      guidance: {
        experienced: 'Don’t surge ahead and then wait in the cold. Stay connected to the group and let the leader set the pace.',
        firstTime: 'Aim for a pace where you can still talk in full sentences. Stop early to fix rubbing or hot spots: two minutes now prevents a blister later.' },
      buddyCheck: 'At each break: feet, warmth, energy.',
      carry: 'Water, snacks, shell, warm layer, headlamp, personal medicines and rain protection in the daypack. An offloaded bag is not a walking-day resource.',
      avoid: 'Don’t treat the first day as a fitness test or ignore shoe discomfort.' },
    { day: 3, date: '2026-12-27', title: 'Sachen to Tshoka', route: 'Forest ascent · sustained uphill walking',
      alt: { m: 2900, label: 'Tshoka · approx. 2,900 m' }, effort: 'Moderate · sustained ascent',
      focus: 'Use short, efficient steps. Keep breathing controlled. Eat before you feel depleted, and add or remove layers to avoid getting soaked in sweat.',
      guidance: {
        experienced: 'Keep your own effort easy so you’re fresh for Dzongri. Make it normal for anyone to ask for a slower pace.',
        firstTime: 'You can ask for a slower pace at any time without explaining why. Sustained uphill feels hard for everyone; short steps and steady breathing help.' },
      buddyCheck: 'At breaks, check energy, appetite, feet, warmth, and any headache or nausea.',
      carry: 'Daypack essentials stay accessible. Keep the waterproof shell and warm layer near the top, not buried.',
      avoid: 'Don’t skip breaks to keep up, and don’t go higher if symptoms suggest altitude illness.' },
    { day: 4, date: '2026-12-28', title: 'Tshoka to Dzongri', route: 'Major climbing day · Phedang and exposed sections as directed',
      alt: { m: 3970, label: 'Dzongri · approx. 3,970 m' }, effort: 'High · significant altitude gain',
      focus: 'A key effort and acclimatisation day. Start slow, keep steps small, fuel consistently and follow the guide’s pacing. Expect altitude to make ordinary effort feel harder.',
      guidance: {
        experienced: 'Model patience. Support others, but don’t become an unofficial guide: pacing and medical calls belong to the trek leader.',
        firstTime: 'Your goal today is steady movement and honest communication, not matching anyone. Altitude makes ordinary effort feel harder. That’s expected, not a sign you’re failing.' },
      buddyCheck: 'Any altitude symptom goes to the trek leader straight away, yours or someone else’s.',
      carry: 'Gloves, cap, windproof layer, waterproof shell, insulation, water, snacks and medicines in the daypack.',
      avoid: 'No racing, no extra training after reaching camp, no hiding headache, nausea or dizziness, and no going higher if symptomatic.' },
    { day: 5, date: '2026-12-29', title: 'Dzongri Top and back · rest day', route: 'Early excursion and return, then rest',
      alt: { m: 4020, label: 'Dzongri approx. 3,970 m · Dzongri Top approx. 4,020 m' }, effort: 'Optional excursion as directed',
      focus: 'Follow the leader’s decision on the excursion. Use the rest of the day to eat, hydrate normally, stay warm and recover. A rest day is part of the trek, not lost time.',
      guidance: {
        experienced: 'Respect anyone’s choice to skip. Don’t turn the rest day into a training session.',
        firstTime: 'Skipping an optional excursion is fine if the guide permits it. Resting well today helps you go further later.' },
      buddyCheck: 'Before the excursion, each person says how they feel.',
      carry: 'For the excursion: headlamp if needed, warm layers, gloves, water and snacks. Leave camp only with the authorised group plan.',
      avoid: 'Don’t turn the acclimatisation day into a second hard workout. Don’t go exploring alone.' },
    { day: 6, date: '2026-12-30', title: 'Dzongri to Thansing', route: 'Open mountain terrain',
      alt: { m: 3704, label: 'Thansing · approx. 3,704 m' }, effort: 'Moderate · descent and terrain change',
      focus: 'Manage the descent and uneven ground with controlled steps. Wind can be severe in exposed camps: keep wind protection easy to reach and change into dry layers at camp.',
      guidance: {
        experienced: 'Check in with others after the high camp. Help newer trekkers set up layers for quick access, then let them do it themselves.',
        firstTime: 'Practise getting your windproof and waterproof layers out without unpacking the whole daypack. Notice how you feel after the high camp and tell the leader.' },
      buddyCheck: 'Talk through tomorrow for each person (attempt, as far as the body allows, or stay at camp) and accept each answer.',
      carry: 'Windproof outer layer, waterproof shell, warm layer, gloves, cap, headlamp, water and snacks stay with you.',
      avoid: 'Don’t assume a lower camp means no altitude risk. Don’t rely on a down jacket alone to block wind.',
      evening: {
        go: [
          { id: 'repack', label: 'Repack the daypack tonight for the early start (expected around 1 AM, confirm)' },
          { id: 'lamp', label: 'Headlamp charged, plus spare power' },
          { id: 'hands', label: 'Warm gloves, cap and buff on top' },
          { id: 'shell', label: 'Windproof and waterproof shell packed' },
          { id: 'insul', label: 'Insulation layer packed' },
          { id: 'water', label: 'Bottles filled and kept from freezing' },
          { id: 'snacks', label: 'Snacks for the climb' },
          { id: 'meds', label: 'Personal medicines in the daypack' },
          { id: 'clothes', label: 'Morning clothes laid out' },
          { id: 'times', label: 'Departure and turnaround time confirmed with the trek leader' }
        ],
        stay: [
          { id: 'tell', label: 'Tell the trek leader you’re staying at camp' },
          { id: 'routine', label: 'Ask about the camp-day routine and who else stays' },
          { id: 'warm', label: 'Warm layers and headlamp at hand' },
          { id: 'food', label: 'Know when meals and water will be available' },
          { id: 'ready', label: 'Daypack ready in case plans change' }
        ]
      } },
    { day: 7, date: '2026-12-31', title: 'Thansing to Viewpoint 1 and back', route: 'High-point excursion · return to Thansing',
      alt: { m: 4602, label: 'Viewpoint 1 · Bikat-listed approx. 4,602 m' }, effort: 'Very high · the longest, most demanding day',
      focus: 'Confirm the departure time, route, turnaround time, weather window, and whether the excursion is optional for this batch. Prepare the daypack the evening before. The objective is safe decision-making, not reaching a number.',
      guidance: {
        experienced: 'Support each person’s decision without bargaining. Don’t split from the group or arrange an independent return.',
        firstTime: 'Your goal is to enjoy the trek and go as far as your body safely allows. Decide with the trek leader based on how you feel in the morning, and you can change your mind at any point. Turning around is a successful plan.' },
      buddyCheck: 'Nobody splits from the group or arranges an independent return.',
      carry: 'Headlamp with spare power, warm gloves, cap or buff, windproof and waterproof shell, insulation, water, snacks and personal medication. Never rely on the offloaded bag during this excursion.',
      avoid: 'Never continue upward with suspected altitude illness, worsening symptoms, unsafe weather or against the guide’s instruction. Don’t mistake Viewpoint 1 for a guaranteed Goechala Pass summit.',
      briefing: {
        attempt: 'You plan to attempt Viewpoint 1. At the Day 6 briefing, confirm the start time (expected around 1 AM), the turnaround time and the weather window. Go only as part of the leader’s group, and turn around if symptoms appear, the weather turns, or the leader says so.',
        asFar: 'You’ll start with the group and go as far as your body safely allows. Agree with the trek leader how a turnaround works for you: who returns with you, and from where. Turning around early is part of the plan, not a failure.',
        stayCamp: 'You’ve planned a camp day at Thansing. That’s a valid, safe choice. Tell the trek leader the evening before so they know who stays. Rest, eat, stay warm, keep your daypack ready, and don’t wander off alone.'
      } },
    { day: 8, date: '2027-01-01', title: 'Thansing to Tshoka', route: 'Return journey · long descent',
      alt: { m: 2900, label: 'Tshoka · approx. 2,900 m' }, effort: 'Long descent · knees and footing',
      focus: 'Descend steadily, keep poles adjusted and take care on wet, icy or loose sections. Keep eating even though the altitude is dropping.',
      guidance: {
        experienced: 'Follow the guide on frozen sections and use traction only as instructed. Don’t race ahead on the descent.',
        firstTime: 'Descents tire knees and toes more than you’d expect. Shorter steps and poles help. Ask the guide before stepping onto any frozen section.' },
      buddyCheck: 'Check feet, knees and energy at every break.',
      carry: 'The daypack stays fully functional: water, snacks, layers, gloves, rain shell, headlamp and personal essentials.',
      avoid: 'Don’t rush downhill or assume the hardest part is over. Don’t step onto ice without instruction and suitable traction.' },
    { day: 9, date: '2027-01-02', title: 'Tshoka to Yuksom', route: 'Long return descent through forest',
      alt: { m: 1720, label: 'Yuksom · approx. 1,720 m' }, effort: 'Long day · tired legs',
      focus: 'Protect knees and toes on the descent. Use shorter steps, keep laces secure and take breaks before fatigue affects your footing.',
      guidance: {
        experienced: 'Watch for fatigue, blisters and cold in the group, and raise concerns early.',
        firstTime: 'Tired legs make footing less sure. Take breaks before fatigue builds, and say early if a blister starts.' },
      buddyCheck: 'The trek isn’t over until the whole group is safely back.',
      carry: 'Keep water, snacks, blister care, a spare layer, rain protection and documents with you until the operator confirms the trek has ended.',
      avoid: 'Don’t race to finish or leave the group because the destination feels close.' },
    { day: 10, date: '2027-01-03', title: 'Yuksom to Siliguri', route: 'Return drive · trip close-out',
      alt: { m: null, label: 'Road transfer' }, effort: 'Travel and recovery',
      focus: 'Confirm departure timing and transfer details with Bikat. Eat, rest, keep valuables and documents accessible, and check all belongings before leaving.',
      guidance: {
        experienced: 'Collect stored luggage, update family, and do a final belongings check.',
        firstTime: 'Let your family know you’re down. Collect your hotel-stored luggage and check every bag before leaving.' },
      buddyCheck: 'Everyone has their bags, documents and medicines before the drive.',
      carry: 'Travel documents, phone, charger, medicine and valuables with you.',
      avoid: 'Don’t book a tight onward connection without a confirmed transfer buffer.' }
  ],

  /* ---------- Morning check: before leaving camp on a trek day ---------- */
  morningCheck: [
    { id: 'water', label: 'Water bottles filled' },
    { id: 'headlamp', label: 'Headlamp in the daypack, charged' },
    { id: 'shells', label: 'Wind and rain shell on top' },
    { id: 'warm', label: 'Warm layer packed' },
    { id: 'glovescap', label: 'Gloves and cap with you' },
    { id: 'snacks', label: 'Snacks for the day' },
    { id: 'meds', label: 'Personal medicines with you' },
    { id: 'handover', label: 'Main bag handed over for offloading', bags: ['offload'] },
    { id: 'rucksack', label: 'Rucksack packed, day essentials on top', bags: ['carry', 'undecided'] }
  ],

  /* ---------- Operator confirmations (shared by everyone on the device) ---------- */
  confirmations: [
    'Offloading bag weight and dimensions',
    'Bag handover time and location each morning',
    'Which camps receive offloaded bags, and when bags are accessible',
    'Arrangements if a participant skips or turns around before Viewpoint 1',
    'Microspikes and gaiters: requirements and supply',
    'Medical certificate, fitness and ID requirements',
    'Emergency response, evacuation and insurance expectations'
  ],

  /* ---------- Altitude symptoms (wording from v1; source: CDC Yellow Book 2026) ---------- */
  symptoms: {
    amber: ['Headache', 'Dizziness', 'Nausea', 'Vomiting', 'Unusual fatigue', 'Loss of appetite'],
    red: ['Confusion / unusual behaviour', 'Poor coordination / trouble walking straight', 'Breathlessness at rest']
  },

  sources: [
    { title: 'Bikat Adventures · Goechala itinerary and packing list', url: 'https://www.bikatadventures.com/Home/Itinerary/goechala-trek' },
    { title: 'CDC Yellow Book 2026 · High-altitude travel and altitude illness', url: 'https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html' },
    { title: 'Decathlon India · Hiking backpacks', url: 'https://www.decathlon.in/c/hiking-backpacks-26142' },
    { title: 'Decathlon India · Men’s windproof jackets', url: 'https://www.decathlon.in/c/men-windbreaker-jackets-26101' }
  ]
};

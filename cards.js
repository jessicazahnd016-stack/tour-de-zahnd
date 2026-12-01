// The eleven Tour de Zahnd challenge cards.
// `slots` are the photo-proof spaces shown on each card in the app.
// `gps: true` highlights the Strava / Komoot link section for that card.
window.CARDS = [
  {
    n: 1, cat: 'Birthday Ride', title: 'Another Year,\nAnother Gear',
    challenge: 'Ride your age in kilometres.',
    proof: 'Snap your bike and the completed ride distance.',
    tag: 'Age is just a route length.',
    slots: [
      { id: 'bike', label: 'Your bike' },
      { id: 'distance', label: 'Ride distance' },
    ],
    notePh: 'How many km? (No rounding down your age.)',
  },
  {
    n: 2, cat: 'Exploration', title: 'Uncharted Territory',
    challenge: "Explore three roads or trails you've never ridden.",
    proof: 'Take one photo on each of your three new roads or trails.',
    tag: 'There is always another way.',
    slots: [
      { id: 'road1', label: 'New road 1' },
      { id: 'road2', label: 'New road 2' },
      { id: 'road3', label: 'New road 3' },
    ],
    notePh: 'Where were the three new roads?',
  },
  {
    n: 3, cat: 'Memory Quest', title: 'Back to the Beginning',
    challenge: 'Ride to somewhere meaningful from your childhood.',
    proof: 'Photograph your bike at the childhood destination.',
    tag: 'Some roads take you further back.',
    slots: [{ id: 'place', label: 'Bike at the childhood spot' }],
    notePh: 'Where did you go, and why does it matter?',
  },
  {
    n: 4, cat: 'GPS Art', title: 'Highly Questionable Art', gps: true,
    challenge: 'Plan and ride a route that spells "Zahnd" on your GPS map.',
    proof: 'Save a screenshot of the finished ZAHND GPS route.',
    tag: 'better keep that handwriting straight and not wonky',
    slots: [{ id: 'route', label: 'ZAHND route screenshot' }],
    notePh: 'How wonky did the letters get?',
  },
  {
    n: 5, cat: 'Climbing Quest', title: 'The Rematch', gps: true,
    challenge: 'Return to a favourite climb and try to improve your previous time.',
    proof: 'Take a summit photo and capture your old and new climb times.',
    tag: 'Your toughest rival looks familiar.',
    slots: [
      { id: 'summit', label: 'Summit photo' },
      { id: 'times', label: 'Old & new times' },
    ],
    notePh: 'Which climb? Old time → new time',
  },
  {
    n: 6, cat: 'Name Quest', title: 'The Surname Safari',
    challenge: 'Visit five villages or landmarks whose names begin with Z, A, H, N and D, in that order.',
    proof: 'Photograph all five signs in Z-A-H-N-D order.',
    tag: 'A family name worth the detour.',
    slots: [
      { id: 'z', label: 'Z sign', big: 'Z' },
      { id: 'a', label: 'A sign', big: 'A' },
      { id: 'h', label: 'H sign', big: 'H' },
      { id: 'n', label: 'N sign', big: 'N' },
      { id: 'd', label: 'D sign', big: 'D' },
    ],
    notePh: 'Which five places did you find?',
  },
  {
    n: 7, cat: 'Detour Quest', title: 'The Anti-Shortcut', gps: true,
    challenge: 'Choose two places close together. Travel between them using a route at least five times longer than the direct journey.',
    proof: 'Capture your GPS route and the direct distance between the two places.',
    tag: 'Efficiency was never the point.',
    slots: [
      { id: 'route', label: 'GPS route' },
      { id: 'direct', label: 'Direct distance' },
    ],
    notePh: 'From where to where? Route km vs direct km',
  },
  {
    n: 8, cat: 'Double Take', title: 'Seeing Double',
    challenge: 'Find two streets with exactly the same name in different towns. Visit both in one ride.',
    proof: 'Photograph both street signs and a town sign in each place.',
    tag: 'Same name. Definitely a different street.',
    slots: [
      { id: 'street1', label: 'Street sign, town 1' },
      { id: 'town1', label: 'Town sign 1' },
      { id: 'street2', label: 'Street sign, town 2' },
      { id: 'town2', label: 'Town sign 2' },
    ],
    notePh: 'Which street name, and which two towns?',
  },
  {
    n: 9, cat: 'Exploration', title: 'The Tiny Grand Tour', gps: true,
    challenge: 'Set yourself a distance limit, then plan a route through as many different villages or neighbourhoods as possible. Maximum exploring, minimum kilometres.',
    proof: 'Save your GPS route and take one photo in every place you visit.',
    tag: 'Small distance. Grand ambitions.',
    slots: [
      { id: 'route', label: 'GPS route' },
      { id: 'places', label: 'One photo in every place', multi: true },
    ],
    notePh: 'Distance limit, and how many places did you visit?',
  },
  {
    n: 10, cat: 'Four-Season Quest', title: 'Same Place,\nFour Seasons',
    challenge: 'Choose a favourite viewpoint. Ride there in winter, spring, summer and autumn, taking the same photograph each time. Complete the collection.',
    proof: 'Take four matching photos: winter, spring, summer and autumn.',
    tag: 'One view. Four reasons to return.',
    slots: [
      { id: 'winter', label: 'Winter', big: '❄' },
      { id: 'spring', label: 'Spring', big: '✿' },
      { id: 'summer', label: 'Summer', big: '☀' },
      { id: 'autumn', label: 'Autumn', big: '❦' },
    ],
    notePh: 'Which viewpoint did you choose?',
  },
  {
    n: 11, cat: 'Snack Quest', title: 'Dinner on Wheels',
    challenge: 'Collect snacks from three cantons representing three different Swiss language regions, then bring your finds home.',
    proof: 'Photograph your three snacks with a receipt or place name for each.',
    tag: 'Three languages. One hungry cyclist.',
    slots: [
      { id: 'snack1', label: 'Snack 1 + receipt' },
      { id: 'snack2', label: 'Snack 2 + receipt' },
      { id: 'snack3', label: 'Snack 3 + receipt' },
    ],
    notePh: 'Which snacks, from which cantons?',
  },
];
window.CARDS.forEach(c => { c.img = 'img/card' + String(c.n).padStart(2, '0') + '.jpg'; });

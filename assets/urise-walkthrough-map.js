const hall = { x: 8, z: 14 };
const arenaDoor = { x: 23, z: 21 };
const gate = { x: 14, z: 21 };
const arenaEntrance = { x: 14, z: 20 };

export const campusStops = [
  { id: 'gate', title: 'South Faculty Gate', name: 'South Faculty Gate', point: gate, description: 'Use South Faculty Gate to enter UMT Lahore. Ask the symposium team at the gate where to check in.', link: './#arrival' },
  { id: 'hakeem', title: 'Hakeem Saeed Hall', name: 'Hakeem Saeed Hall', point: hall, description: 'HS Hall hosts the opening ceremony, screenings, evening events and the Workshop Artefacts Exhibition. The inaugural ceremony starts at 9:15 a.m. on 5 January.', link: './#inaugural-ceremony' },
  { id: 'saleem', title: 'Saleem Asghar Hall', name: 'Saleem Asghar Hall', point: { x: 22, z: 14 }, description: 'This hall hosts selected featured talks, conversations and performances. Check your session for its time and venue.', link: './#venue-saleem-asghar' },
  { id: 'rooms', title: 'Paper and workshop rooms', name: 'Session rooms', point: { x: 18, z: 7 }, description: 'Presenters should open their session in the programme for the exact room and time. Show the room code to an usher at check-in.', link: './academic-programme.html' },
  { id: 'lunch', title: 'Lunch · Faculty Lounge', name: 'Faculty Lounge', point: { x: 7, z: 21 }, description: 'The lunch and prayer break is at the Faculty Lounge. On 5 and 6 January it runs from 1:15 to 2:00 p.m. On 7 January it runs from 1:40 to 2:15 p.m.', link: './#programme' },
  { id: 'arena', title: 'UMT Arena · Exhibitions and stalls', name: 'UMT Arena', point: arenaDoor, description: 'Enter the ground floor of UMT Arena to explore exhibitions, workshops, stalls, food vendors and the photo booth.', link: './#main-art-exhibition' },
  { id: 'north', title: 'North Corridor exhibition', name: 'North Corridor', point: { x: 7, z: 6 }, description: 'Find the Hast-o-Neest Traditional Architecture and Design exhibition in the first-floor North Corridor, 4–7 January.', link: './#hast-o-neest-architecture-exhibition' },
  { id: 'dinner', title: 'Day 1 dinner · Hakeem Saeed Hall', name: 'Dinner · HS Hall', point: hall, description: 'Dinner is in Hakeem Saeed Hall on 5 January, from 8 p.m. after Orchestra Around the Globe.', link: './#day-1-dinner' },
];

const zones = {
  exhibition: { wall: '#85afc5', side: '#6590a7', roof: '#a8c9da' },
  stall: { wall: '#d2b48a', side: '#ae8e63', roof: '#e1cba7' },
  workshop: { wall: '#7aa98a', side: '#588464', roof: '#b2ce9e' },
  food: { wall: '#df9e57', side: '#af693b', roof: '#f0bc7e' },
  photo: { wall: '#c58dab', side: '#a46a8b', roof: '#e4b8d0' },
};

// Each illustrated stall has an accessible point just outside its display.
// Display zones follow the organizer's layout; slots within zones are indicative.
const standRows = [
  ['tla', 'The Literary Archive', 'Literary Archive', 'exhibition', 3, 16, 'Archive display of books and brochures. Avelune Studio is next to this stand.'],
  ['avelune-studio', 'Avelune Studio', 'Avelune Studio', 'exhibition', 7, 16, 'Handmade chenille flowers and gifts, next to The Literary Archive.', '#avelune-studio'],
  ['alvi', 'Alvi’s Art Institute', 'Alvi’s Art', 'exhibition', 17, 16, 'Alvi Art Exhibition.'],
  ['fazeela-khan', 'Fazeela Khan', 'Fazeela Khan', 'exhibition', 21, 16, 'Textures & Texts: Master Studies in Art and Selected Written Works.', '#fazeela-khan-art-exhibition'],
  ['farooq-riaz-museum', 'Farooq Riaz Museum', 'Farooq Riaz Museum', 'exhibition', 2, 3, 'Museum exhibition.'],
  ['national-history-museum', 'National History Museum', 'National History Museum', 'exhibition', 2, 6, 'Digital exhibition with a planned VR experience. Check the programme for hours.', '#national-history-museum-digital-exhibition'],
  ['drawology', 'Drawology', 'Drawology', 'exhibition', 2, 9, 'Crochet and handmade items.'],
  ['anaar-space', 'Rumaan Art – Anaar Space', 'Anaar Space', 'exhibition', 2, 12, 'Art exhibition by Rumaan Art.'],
  ['bare-petal-jewels', 'Bare Petal Jewels', 'Bare Petal Jewels', 'stall', 6, 2, 'Jewellery stall.', '#bare-petal-jewels'],
  ['pret-by-reem', 'Pret by Reem', 'Pret by Reem', 'stall', 10, 2, 'Flowers and gajra stall.', '#pret-by-reem'],
  ['arjewels', 'Arjewels', 'Arjewels', 'stall', 14, 2, 'Jewellery stall.', '#arjewels'],
  ['oxford', 'Oxford University Press', 'Oxford UP', 'stall', 18, 2, 'Oxford University Press stall.'],
  ['liberty-publishing', 'Liberty Publishing', 'Liberty Publishing', 'stall', 22, 2, 'Liberty Publishing bookstall.', '#liberty-publishing'],
  ['workshops', 'Central workshop area', 'Workshops', 'workshop', 10, 9, 'The workshop area is in the centre of the Arena. Check your session listing to confirm its venue before you go.', '#workshops'],
  ['heavenly-brand', 'Heavenly Brand', 'Heavenly Brand', 'food', 25, 8, 'Heavenly Kitchen and Heavenly Jewels.', '#heavenly-brand'],
  ['ghar-ka-zaika', 'Ghar Ka Zaika', 'Ghar Ka Zaika', 'food', 25, 11, 'Food stall on the side of the Arena.', '#ghar-ka-zaika'],
  ['sadiq-golay-wala', 'Sadiq Golay Wala', 'Sadiq Golay Wala', 'food', 25, 14, 'Food vendor on the right side, with tikka and other snacks. The photo booth is behind the food vendors.'],
  ['photo-booth', 'Photo booth', 'Photo booth', 'photo', 25, 5, 'On the right side of the Arena, behind the food vendors.'],
];

const arenaStands = standRows.map(([id, title, name, zone, x, z, description, anchor]) => {
  const central = zone === 'workshop';
  const width = central ? 9 : 3;
  const depth = central ? 4 : 2;
  const point = x === 25 ? {x:x-1,z:z+1}
    : x === 2 ? {x:x+width+1,z:z+1}
    : {x:x+(central ? 4 : 1),z:z+depth+1};
  return {
    id, title, name, zone, description, link: './' + (anchor ?? '#main-art-exhibition'),
    point,
    block: { x, z, width, depth, height: central ? .9 : 1.55, ...zones[zone], stand: true, zone },
  };
});

export const arenaStops = [
  { id: 'arena-entry', title: 'Arena entrance', name: 'Arena entrance', point: arenaEntrance,
    description: 'Face into the Arena from the entrance. Exhibitions are in front and left. Workshops are central. Food and the photo booth are on the right.',
    link: './#main-art-exhibition' },
  ...arenaStands,
];

const building = (x, z, width, depth, height, wall, side, roof) => ({ x, z, width, depth, height, wall, side, roof });
const campusBuildings = [
  building(4, 2, 6, 3, 1.9, '#c6b290', '#9b8660', '#eed4a3'),
  building(13, 2, 10, 4, 2.45, '#c9bd94', '#a2986d', '#e7d9ac'),
  building(4, 8, 8, 5, 3.1, '#d4ae84', '#ad795f', '#ecd1a3'),
  building(18, 8, 9, 5, 3, '#d7bf89', '#ac8859', '#efdb9c'),
  building(3, 16, 8, 4, 2, '#bfc8aa', '#90a581', '#dce3c4'),
  building(19, 16, 8, 4, 2.7, '#a9c9c3', '#789b93', '#d2e5dc'),
];
const path = (x, z, width, depth) => ({x, z, width, depth});

export const worlds = {
  campus: {
    id: 'campus', width: 30, depth: 23, start: gate, stops: campusStops, blocks: campusBuildings,
    paths: [path(13, 1, 2, 22), path(1, 6, 28, 1), path(2, 13, 27, 2), path(1, 20, 28, 2)],
    trees: [{x: 2, z: 5}, {x: 3, z: 7}, {x: 28, z: 5}, {x: 27, z: 15}, {x: 12, z: 17}, {x: 17, z: 18},
      {x: 2, z: 15}, {x: 28, z: 11}, {x: 10, z: 3}, {x: 17, z: 1.3}],
  },
  arena: {
    id: 'arena', width: 30, depth: 22, start: arenaEntrance, stops: arenaStops, blocks: arenaStands.map(stand => stand.block),
    paths: [path(12, 1, 4, 21), path(5, 6, 20, 2), path(5, 13, 20, 2), path(1, 19, 28, 2)],
    trees: [],
  },
};

export const itineraries = {
  participant: [
    ['campus', 'gate'], ['campus', 'hakeem'], ['campus', 'lunch'],
    ['campus', 'arena'], ['campus', 'dinner'],
  ],
  presenter: [
    ['campus', 'gate'], ['campus', 'rooms'], ['campus', 'lunch'],
    ['campus', 'arena'], ['campus', 'dinner'],
  ],
  exhibitor: [
    ['campus', 'gate'], ['campus', 'arena'], ['arena', 'arena-entry'],
  ],
};

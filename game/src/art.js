// Paper Atlas Twins — all four picture pairs are painted here with plain canvas
// shapes. Each scene function paints the left picture when `alt` is false and the
// right picture when `alt` is true; the branches marked DIFF are exactly the
// differences listed in SCENES below, at the same coordinates.
'use strict';

const SCENES = [
  {
    id: 'farm', name: '1 · Sunflower Farm', par: 150,
    blurb: 'A windmill, a red barn and a very patient scarecrow.',
    diffs: [
      { x: 205, y: 66, r: 34, label: 'a cloud has drifted away' },
      { x: 508, y: 60, r: 28, label: 'the windmill blade tip changed colour' },
      { x: 160, y: 292, r: 26, label: 'the barn loft window went dark' },
      { x: 160, y: 366, r: 32, label: 'the barn door lost its white cross' },
      { x: 330, y: 260, r: 28, label: 'the scarecrow changed hats' },
      { x: 258, y: 376, r: 26, label: 'the fence bird flew off' },
      { x: 172, y: 464, r: 32, label: 'an extra hay bale rolled in' },
      { x: 532, y: 424, r: 36, label: 'the tallest sunflower is gone' },
      { x: 392, y: 196, r: 26, label: 'the butterfly changed colour' },
    ],
  },
  {
    id: 'reef', name: '2 · Coral Reef Post', par: 150,
    blurb: 'A little submarine delivers letters to the reef.',
    diffs: [
      { x: 240, y: 198, r: 26, label: 'a submarine porthole vanished' },
      { x: 445, y: 140, r: 30, label: 'the turtle grew a new shell spot' },
      { x: 92, y: 92, r: 32, label: 'the jellyfish floated away' },
      { x: 362, y: 264, r: 26, label: 'an extra fish joined the school' },
      { x: 120, y: 454, r: 28, label: 'the starfish changed colour' },
      { x: 472, y: 446, r: 34, label: 'the treasure chest slammed shut' },
      { x: 302, y: 452, r: 30, label: 'the old anchor disappeared' },
      { x: 66, y: 392, r: 34, label: 'the coral changed colour' },
      { x: 150, y: 94, r: 24, label: 'a giant bubble appeared' },
    ],
  },
  {
    id: 'alpine', name: '3 · Cable-Car Station', par: 165,
    blurb: 'Last gondola up the mountain before the lamps come on.',
    diffs: [
      { x: 362, y: 238, r: 36, label: 'the gondola was repainted' },
      { x: 142, y: 205, r: 26, label: 'the station flag is missing' },
      { x: 172, y: 320, r: 26, label: 'a station window went dark' },
      { x: 488, y: 402, r: 26, label: "the snowman's scarf changed colour" },
      { x: 544, y: 326, r: 34, label: 'a pine tree was felled' },
      { x: 300, y: 436, r: 28, label: "the skier's jacket changed colour" },
      { x: 238, y: 400, r: 26, label: 'the signpost now points the other way' },
      { x: 98, y: 312, r: 24, label: 'the icicles melted' },
      { x: 522, y: 72, r: 28, label: 'the moon came out' },
    ],
  },
  {
    id: 'oasis', name: '4 · Oasis Caravan', par: 165,
    blurb: 'Camels rest where the dunes fold around green water.',
    diffs: [
      { x: 468, y: 96, r: 36, label: 'the sun shrank' },
      { x: 147, y: 326, r: 26, label: 'a coconut fell from the palm' },
      { x: 196, y: 301, r: 24, label: 'the tent flag changed colour' },
      { x: 182, y: 372, r: 32, label: 'the tent stripe changed colour' },
      { x: 392, y: 368, r: 30, label: "the camel's saddle changed colour" },
      { x: 502, y: 422, r: 32, label: 'the baby camel wandered off' },
      { x: 270, y: 420, r: 26, label: 'the lantern went out' },
      { x: 332, y: 462, r: 26, label: 'a water jug appeared' },
      { x: 212, y: 472, r: 26, label: 'the pond flower closed' },
    ],
  },
];

// ---- tiny painting helpers -------------------------------------------------
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ell(c, x, y, rx, ry, col, rot) {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.fill();
}
function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, col) {
  c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function poly(c, pts, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x0, y0, x1, y1, col, w) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 34 * s, 15 * s, col); ell(c, x - 22 * s, y + 5 * s, 22 * s, 11 * s, col);
  ell(c, x + 24 * s, y + 5 * s, 24 * s, 12 * s, col); ell(c, x + 2 * s, y - 9 * s, 22 * s, 13 * s, col);
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
// Deterministic scatter so both pictures share identical decoration.
function scatter(seed, n, fn) {
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < n; i++) fn(rnd(), rnd(), i);
}

// ---- scene 1: sunflower farm ----------------------------------------------
function sunflower(c, x, y, s) {
  line(c, x, y + 46 * s, x, y + 8 * s, '#3e7d32', 5 * s);
  ell(c, x - 13 * s, y + 30 * s, 13 * s, 6 * s, '#4c9440', -0.6);
  ell(c, x + 13 * s, y + 38 * s, 13 * s, 6 * s, '#57a34a', 0.6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ell(c, x + Math.cos(a) * 17 * s, y + Math.sin(a) * 17 * s, 11 * s, 6 * s,
      i % 2 ? '#ffc21f' : '#ffb703', a);
  }
  circ(c, x, y, 13 * s, '#6b4423');
  circ(c, x - 4 * s, y - 3 * s, 2 * s, '#8a5a2e'); circ(c, x + 5 * s, y + 4 * s, 2 * s, '#8a5a2e');
  circ(c, x + 2 * s, y - 6 * s, 1.8 * s, '#54331a');
}
function hayBale(c, x, y, r) {
  circ(c, x, y, r, '#e8b84b'); circ(c, x, y, r * 0.72, '#f2cd72');
  circ(c, x, y, r * 0.45, '#e8b84b'); circ(c, x, y, r * 0.2, '#c9962e');
  c.strokeStyle = '#c9962e'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, r * 0.86, 0.4, 2.4); c.stroke();
}
function paintFarm(c, alt) {
  rect(c, 0, 0, 600, 520, grad(c, 0, 0, 0, 340, [[0, '#6fc3f2'], [0.6, '#bfe7fb'], [1, '#fff3c4']]));
  // sun with rays
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 82 + Math.cos(a) * 42, 78 + Math.sin(a) * 42, 82 + Math.cos(a) * 56, 78 + Math.sin(a) * 56, '#ffd23f', 5);
  }
  circ(c, 82, 78, 36, '#ffe45e'); circ(c, 82, 78, 30, '#fff3a0');
  cloud(c, 330, 54, 0.9, 'rgba(255,255,255,.92)');
  cloud(c, 520, 150, 0.7, 'rgba(255,255,255,.85)');
  if (!alt) cloud(c, 205, 66, 1, '#ffffff'); // DIFF 1
  bird(c, 268, 118, 1, '#33566e'); bird(c, 300, 132, 0.8, '#33566e'); bird(c, 420, 84, 0.9, '#33566e');
  // rolling hills + striped field
  ell(c, 90, 356, 260, 86, '#8fce62'); ell(c, 520, 366, 280, 96, '#7cc454');
  rect(c, 0, 372, 600, 148, grad(c, 0, 372, 0, 520, [[0, '#a8d95e'], [1, '#6fae3e']]));
  for (let i = 0; i < 7; i++) poly(c, [[i * 96 - 40, 520], [i * 96 + 6, 520], [300 + (i - 3) * 34, 380], [292 + (i - 3) * 34, 380]], 'rgba(255,240,170,.20)');
  // dirt path
  poly(c, [[150, 520], [236, 520], [196, 402], [168, 402]], '#dcb87e');
  scatter(41, 26, (a, b) => ell(c, 160 + a * 62, 412 + b * 100, 5, 3, 'rgba(160,120,70,.5)'));
  // windmill (right)
  poly(c, [[452, 352], [504, 352], [490, 168], [466, 168]], '#e8dcc4');
  poly(c, [[452, 352], [478, 352], [478, 168], [466, 168]], '#d9c9a8');
  rect(c, 462, 318, 32, 34, '#8a5a2e'); circ(c, 478, 250, 11, '#7ec8f7');
  c.strokeStyle = '#8a5a2e'; c.lineWidth = 3; c.beginPath(); c.arc(478, 250, 11, 0, 7); c.stroke();
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 2 + 0.42;
    const tx = 478 + Math.cos(a) * 76, ty = 128 + Math.sin(a) * 76;
    line(c, 478, 128, tx, ty, '#7a5c36', 6);
    const px = Math.cos(a + Math.PI / 2) * 13, py = Math.sin(a + Math.PI / 2) * 13;
    poly(c, [[478 + Math.cos(a) * 30, 128 + Math.sin(a) * 30], [tx, ty], [tx + px, ty + py],
      [478 + Math.cos(a) * 30 + px, 128 + Math.sin(a) * 30 + py]], '#fdf6e3');
  }
  // DIFF 2: coloured cap on the upward blade tip (478,56-ish along blade)
  const tipA = -Math.PI / 2 + 0.42;
  circ(c, 478 + Math.cos(tipA) * 74, 128 + Math.sin(tipA) * 74, 13, alt ? '#8b5cf6' : '#e63946');
  circ(c, 478, 128, 11, '#8a5a2e'); circ(c, 478, 128, 5, '#5d3d1e');
  // barn (left)
  rect(c, 76, 276, 168, 128, '#c0392b');
  for (let i = 0; i < 6; i++) line(c, 92 + i * 28, 280, 92 + i * 28, 400, 'rgba(0,0,0,.13)', 3);
  poly(c, [[60, 282], [160, 216], [260, 282], [236, 282], [160, 236], [84, 282]], '#7a4a2b');
  poly(c, [[84, 282], [160, 236], [236, 282]], '#a93226');
  circ(c, 160, 292, 17, alt ? '#1d4e5f' : '#ffd23f'); // DIFF 3
  c.strokeStyle = '#fdf6e3'; c.lineWidth = 4; c.beginPath(); c.arc(160, 292, 17, 0, 7); c.stroke();
  line(c, 143, 292, 177, 292, '#fdf6e3', 3); line(c, 160, 275, 160, 309, '#fdf6e3', 3);
  rect(c, 128, 330, 64, 74, '#922b21');
  c.strokeStyle = '#fdf6e3'; c.lineWidth = 5; c.strokeRect(128, 330, 64, 74);
  if (!alt) { line(c, 130, 332, 190, 402, '#fdf6e3', 6); line(c, 190, 332, 130, 402, '#fdf6e3', 6); } // DIFF 4
  rect(c, 92, 322, 26, 26, '#bfe7fb'); c.strokeStyle = '#fdf6e3'; c.lineWidth = 3; c.strokeRect(92, 322, 26, 26);
  rect(c, 204, 322, 26, 26, '#bfe7fb'); c.strokeRect(204, 322, 26, 26);
  // silo peeking behind barn
  rect(c, 244, 252, 34, 150, '#cfd8dc'); ell(c, 261, 252, 17, 12, '#90a4ae');
  line(c, 244, 292, 278, 292, '#90a4ae', 3); line(c, 244, 332, 278, 332, '#90a4ae', 3);
  // apple tree
  rect(c, 40, 330, 12, 62, '#7a4a2b');
  circ(c, 46, 308, 38, '#3e7d32'); circ(c, 22, 330, 26, '#4c9440'); circ(c, 72, 330, 26, '#57a34a');
  scatter(7, 12, (a, b) => circ(c, 18 + a * 58, 284 + b * 58, 4.5, '#e63946'));
  // scarecrow
  line(c, 330, 300, 330, 404, '#7a4a2b', 7);
  line(c, 292, 318, 368, 310, '#7a4a2b', 6);
  poly(c, [[306, 306], [354, 306], [362, 362], [298, 362]], '#3a86ff');
  poly(c, [[314, 362], [346, 362], [350, 404], [310, 404]], '#5a4632');
  for (const fx of [292, 368]) for (let i = 0; i < 4; i++)
    line(c, fx, 314, fx + (i - 1.5) * 6, 332, '#e8b84b', 3);
  circ(c, 330, 282, 19, '#f2cd72');
  circ(c, 323, 279, 2.6, '#333'); circ(c, 337, 279, 2.6, '#333');
  c.strokeStyle = '#a86f2c'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(330, 286, 8, 0.25, Math.PI - 0.25); c.stroke();
  ell(c, 330, 264, 30, 8, alt ? '#0e9594' : '#f4841f'); // DIFF 5 hat
  rrect(c, 313, 240, 34, 26, 6, alt ? '#0e9594' : '#f4841f');
  rect(c, 313, 258, 34, 7, '#7a4a2b');
  // fence
  for (let x = 236; x <= 560; x += 36) { rect(c, x, 384, 7, 44, '#a9743f'); poly(c, [[x, 384], [x + 7, 384], [x + 3.5, 376]], '#a9743f'); }
  line(c, 232, 396, 572, 396, '#8a5a2e', 5); line(c, 232, 416, 572, 416, '#8a5a2e', 5);
  if (!alt) { // DIFF 6 bird on fence post
    ell(c, 258, 374, 13, 9, '#3a86ff', -0.3); circ(c, 268, 366, 7, '#3a86ff');
    poly(c, [[274, 366], [284, 369], [274, 372]], '#ffb703');
    circ(c, 270, 364, 1.8, '#fff'); ell(c, 254, 372, 8, 5, '#2b6cb0', -0.5);
    poly(c, [[246, 378], [234, 388], [248, 386]], '#2b6cb0');
  }
  // butterfly
  const bf = alt ? '#3a86ff' : '#ff5d8f'; // DIFF 9
  ell(c, 380, 188, 13, 9, bf, -0.7); ell(c, 404, 188, 13, 9, bf, 0.7);
  ell(c, 382, 204, 10, 7, bf, 0.6); ell(c, 402, 204, 10, 7, bf, -0.6);
  ell(c, 392, 196, 4, 13, '#333');
  line(c, 392, 184, 384, 172, '#333', 2); line(c, 392, 184, 400, 172, '#333', 2);
  // hay bales + sunflowers foreground
  hayBale(c, 88, 458, 30);
  if (alt) hayBale(c, 172, 464, 28); // DIFF 7
  sunflower(c, 300, 448, 0.95); sunflower(c, 420, 462, 1.05); sunflower(c, 36, 452, 0.8);
  sunflower(c, 560, 470, 0.75);
  if (!alt) sunflower(c, 532, 424, 1.25); // DIFF 8
  scatter(99, 40, (a, b) => {
    const x = 8 + a * 584, y = 428 + b * 84;
    circ(c, x, y, 3.4, ['#ff5d8f', '#ffffff', '#ffd23f', '#c77dff'][Math.floor(a * 97) % 4]);
  });
  scatter(55, 34, (a, b) => line(c, 8 + a * 584, 500 - b * 66, 12 + a * 584, 486 - b * 66, '#4c9440', 2.5));
}

// ---- scene 2: coral reef ---------------------------------------------------
function fish(c, x, y, s, col, flip) {
  const d = flip ? -1 : 1;
  ell(c, x, y, 17 * s, 9 * s, col);
  poly(c, [[x - 15 * s * d, y], [x - 27 * s * d, y - 10 * s], [x - 27 * s * d, y + 10 * s]], col);
  circ(c, x + 9 * s * d, y - 2 * s, 2.4 * s, '#123');
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.4 * s;
  c.beginPath(); c.arc(x + 2 * s * d, y, 7 * s, -1.1, 1.1); c.stroke();
}
function coralBranch(c, x, y, s, col) {
  c.strokeStyle = col; c.lineCap = 'round';
  const limb = (x0, y0, x1, y1, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  limb(x, y, x, y - 44 * s, 11 * s);
  limb(x, y - 26 * s, x - 24 * s, y - 52 * s, 8 * s);
  limb(x, y - 34 * s, x + 22 * s, y - 62 * s, 8 * s);
  limb(x - 24 * s, y - 52 * s, x - 34 * s, y - 74 * s, 6 * s);
  limb(x + 22 * s, y - 62 * s, x + 34 * s, y - 80 * s, 6 * s);
  for (const [tx, ty] of [[0, -44], [-34, -74], [34, -80], [-24, -52], [22, -62]])
    circ(c, x + tx * s, y + ty * s, 6 * s, col);
}
function seaweed(c, x, y, h, col) {
  c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x - 14, y - h * 0.35, x + 14, y - h * 0.65, x - 4, y - h); c.stroke();
}
function paintReef(c, alt) {
  rect(c, 0, 0, 600, 520, grad(c, 0, 0, 0, 520, [[0, '#2bb3c0'], [0.45, '#1273a8'], [1, '#0b3d66']]));
  for (let i = 0; i < 5; i++)
    poly(c, [[60 + i * 120, 0], [110 + i * 120, 0], [60 + i * 120, 330], [10 + i * 120, 330]], 'rgba(255,255,220,.10)');
  ell(c, 300, -30, 340, 60, 'rgba(255,255,255,.35)');
  scatter(31, 70, (a, b) => circ(c, a * 600, b * 430, 1.8, 'rgba(255,255,255,.5)'));
  // distant rock arch
  ell(c, 540, 330, 90, 150, '#0e4d73'); ell(c, 40, 360, 80, 130, '#0e4d73');
  // sand
  poly(c, [[0, 452], [140, 428], [320, 446], [470, 430], [600, 452], [600, 520], [0, 520]], '#ecd9a0');
  poly(c, [[0, 478], [200, 462], [420, 476], [600, 464], [600, 520], [0, 520]], '#e2c98a');
  scatter(17, 30, (a, b) => ell(c, a * 600, 452 + b * 60, 6, 3, 'rgba(180,150,90,.45)'));
  // jellyfish
  if (!alt) { // DIFF 3
    ell(c, 92, 88, 30, 24, 'rgba(255,150,200,.9)');
    ell(c, 92, 80, 20, 14, 'rgba(255,200,230,.9)');
    circ(c, 82, 86, 3, '#7a2e5a'); circ(c, 102, 86, 3, '#7a2e5a');
    for (let i = 0; i < 5; i++) {
      c.strokeStyle = 'rgba(255,150,200,.85)'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(70 + i * 11, 106);
      c.bezierCurveTo(64 + i * 11, 128, 78 + i * 11, 140, 70 + i * 11, 162); c.stroke();
    }
  }
  // submarine
  ell(c, 205, 202, 108, 42, '#ffb703');
  ell(c, 205, 188, 100, 30, '#ffc93f');
  poly(c, [[102, 202], [66, 172], [66, 232]], '#f4841f');
  circ(c, 66, 202, 9, '#c25e10');
  rrect(c, 168, 140, 58, 34, 12, '#f4841f');
  line(c, 197, 140, 197, 112, '#8a5a2e', 6); line(c, 197, 112, 220, 112, '#8a5a2e', 6);
  circ(c, 224, 112, 6, '#3a86ff');
  poly(c, [[150, 238], [196, 238], [182, 262], [162, 262]], '#f4841f');
  for (const px of [150, 195]) {
    circ(c, px, 198, 15, '#bfe7fb');
    c.strokeStyle = '#8a5a2e'; c.lineWidth = 4; c.beginPath(); c.arc(px, 198, 15, 0, 7); c.stroke();
    circ(c, px - 4, 192, 4, 'rgba(255,255,255,.8)');
  }
  if (!alt) { // DIFF 1 third porthole
    circ(c, 240, 198, 15, '#bfe7fb');
    c.strokeStyle = '#8a5a2e'; c.lineWidth = 4; c.beginPath(); c.arc(240, 198, 15, 0, 7); c.stroke();
    circ(c, 236, 192, 4, 'rgba(255,255,255,.8)');
  } else {
    circ(c, 240, 198, 6, '#f4841f');
  }
  circ(c, 292, 196, 10, '#ffe45e'); // headlamp
  poly(c, [[300, 188], [392, 158], [392, 238], [300, 206]], 'rgba(255,240,170,.20)');
  // bubbles trail
  for (const [bx, by, br] of [[120, 150, 7], [104, 128, 9], [128, 112, 6], [96, 168, 5]]) {
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2;
    c.beginPath(); c.arc(bx, by, br, 0, 7); c.stroke();
  }
  if (alt) { // DIFF 9 giant bubble
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3;
    c.beginPath(); c.arc(150, 94, 19, 0, 7); c.stroke();
    ell(c, 143, 86, 6, 4, 'rgba(255,255,255,.75)', -0.6);
  }
  // turtle
  ell(c, 445, 150, 52, 36, '#2e8b57');
  ell(c, 445, 144, 44, 29, '#3aa655');
  for (const [sx, sy] of [[425, 132], [462, 128], [445, 158], [420, 156], [468, 154]])
    circ(c, sx, sy, 8, '#1f6b3a');
  if (alt) circ(c, 445, 140, 10, '#ffd23f'); // DIFF 2 new spot
  circ(c, 504, 138, 15, '#57b06a');
  circ(c, 509, 134, 2.6, '#123');
  c.strokeStyle = '#1f6b3a'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(506, 142, 6, 0.2, 1.6); c.stroke();
  ell(c, 408, 182, 20, 9, '#57b06a', 0.7); ell(c, 486, 180, 20, 9, '#57b06a', -0.7);
  ell(c, 420, 116, 16, 8, '#57b06a', -0.7);
  // fish school
  fish(c, 330, 300, 0.9, '#ff8fa3'); fish(c, 392, 316, 0.8, '#ffd23f');
  fish(c, 300, 336, 0.75, '#7bdff2'); fish(c, 448, 292, 0.85, '#c77dff');
  fish(c, 512, 330, 0.9, '#ff8fa3', true); fish(c, 84, 300, 0.8, '#ffd23f');
  fish(c, 140, 336, 0.7, '#7bdff2');
  if (alt) fish(c, 362, 264, 1, '#ff6b35'); // DIFF 4
  // corals + seaweed
  coralBranch(c, 66, 448, 1.05, alt ? '#14b8a6' : '#ff5d8f'); // DIFF 8
  coralBranch(c, 548, 452, 0.9, '#c77dff');
  coralBranch(c, 208, 466, 0.62, '#ff9e5e');
  seaweed(c, 160, 470, 96, '#1f9d63'); seaweed(c, 182, 472, 70, '#27b573');
  seaweed(c, 520, 474, 88, '#1f9d63'); seaweed(c, 36, 474, 64, '#27b573');
  for (const [ax, ay, col] of [[250, 478, '#ff5d8f'], [262, 484, '#ff8fa3'], [238, 484, '#ff8fa3']])
    ell(c, ax, ay, 10, 14, col);
  // starfish
  c.save(); c.translate(120, 454); c.rotate(0.4);
  c.fillStyle = alt ? '#8b5cf6' : '#ff7b33'; // DIFF 5
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 11 : 26;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill(); c.restore();
  circ(c, 120, 454, 4, 'rgba(255,255,255,.7)');
  // anchor
  if (!alt) { // DIFF 7
    c.strokeStyle = '#546e7a'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.arc(302, 424, 10, 0, 7); c.stroke();
    line(c, 302, 434, 302, 482, '#546e7a', 8);
    line(c, 278, 448, 326, 448, '#546e7a', 7);
    c.beginPath(); c.arc(302, 462, 27, 0.25, Math.PI - 0.25); c.stroke();
    poly(c, [[272, 468], [262, 448], [284, 452]], '#546e7a');
    poly(c, [[332, 468], [342, 448], [320, 452]], '#546e7a');
  }
  // treasure chest
  rrect(c, 428, 452, 88, 44, 6, '#7a4a2b');
  for (const bx of [442, 472, 502]) rect(c, bx, 452, 8, 44, '#5d3d1e');
  if (!alt) { // DIFF 6 open with gold
    poly(c, [[428, 452], [516, 452], [500, 420], [444, 420]], '#8a5a2e');
    ell(c, 472, 448, 40, 13, '#ffd23f');
    scatter(23, 14, (a, b) => circ(c, 440 + a * 64, 438 + b * 12, 5, '#ffe45e'));
    circ(c, 458, 440, 5, '#e63946'); circ(c, 490, 442, 5, '#3a86ff');
  } else {
    rrect(c, 428, 428, 88, 28, 13, '#8a5a2e');
    rect(c, 464, 446, 16, 20, '#ffd23f'); circ(c, 472, 456, 4, '#7a4a2b');
  }
  scatter(61, 16, (a, b) => ell(c, 20 + a * 560, 478 + b * 34, 8, 5, ['#fff1f2', '#ffe4e6', '#fef3c7'][Math.floor(a * 89) % 3]));
}

// ---- scene 3: alpine cable-car station ------------------------------------
function pine(c, x, y, s, snow) {
  rect(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#6b4423');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 10) * s, top = y - (96 - i * 26) * s;
    poly(c, [[x - w / 2, top + 40 * s], [x + w / 2, top + 40 * s], [x, top]], i % 2 ? '#1f6b4a' : '#26755a');
    if (snow) poly(c, [[x - w * 0.28, top + 22 * s], [x + w * 0.28, top + 22 * s], [x, top]], 'rgba(255,255,255,.85)');
  }
}
function paintAlpine(c, alt) {
  rect(c, 0, 0, 600, 520, grad(c, 0, 0, 0, 380, [[0, '#2b3a67'], [0.55, '#7d7fc4'], [1, '#f7c8a0']]));
  scatter(13, 60, (a, b) => circ(c, a * 600, b * 210, 1.7, 'rgba(255,255,255,.8)'));
  if (alt) { // DIFF 9 moon
    circ(c, 522, 72, 26, '#fdf6d8'); circ(c, 510, 64, 22, '#39477a');
  }
  // mountains
  poly(c, [[-20, 340], [150, 130], [320, 340]], '#5a6b9e');
  poly(c, [[104, 190], [150, 130], [198, 192], [172, 178], [150, 200], [128, 176]], '#ffffff');
  poly(c, [[220, 350], [420, 110], [620, 350]], '#48598c');
  poly(c, [[366, 176], [420, 110], [476, 178], [446, 160], [420, 188], [394, 158]], '#ffffff');
  poly(c, [[380, 360], [540, 200], [660, 360]], '#5a6b9e');
  poly(c, [[500, 240], [540, 200], [582, 242], [558, 230], [540, 250], [522, 228]], '#ffffff');
  // snow ground
  poly(c, [[0, 368], [200, 344], [420, 362], [600, 348], [600, 520], [0, 520]], '#eef4fb');
  poly(c, [[0, 440], [240, 418], [600, 436], [600, 520], [0, 520]], '#dde9f7');
  ell(c, 130, 486, 150, 26, 'rgba(255,255,255,.8)');
  ell(c, 470, 500, 170, 24, 'rgba(255,255,255,.7)');
  // cable lines + far gondola
  line(c, 196, 268, 600, 120, '#2b2b3a', 3);
  line(c, 196, 282, 600, 134, '#2b2b3a', 2.4);
  line(c, 520, 150, 520, 176, '#2b2b3a', 4);
  rrect(c, 496, 176, 48, 40, 9, '#ffb703');
  rect(c, 503, 184, 34, 16, '#bfe7fb');
  // main gondola
  line(c, 362, 208, 362, 150, '#2b2b3a', 5);
  circ(c, 362, 148, 7, '#2b2b3a');
  rrect(c, 322, 208, 80, 62, 14, alt ? '#0e9594' : '#e63946'); // DIFF 1
  rrect(c, 330, 218, 64, 30, 8, '#d8f3ff');
  line(c, 351, 218, 351, 248, 'rgba(43,43,58,.5)', 3); line(c, 373, 218, 373, 248, 'rgba(43,43,58,.5)', 3);
  circ(c, 341, 238, 7, '#f2c49b'); circ(c, 383, 238, 7, '#c68863');
  rect(c, 322, 254, 80, 8, 'rgba(0,0,0,.18)');
  // station building
  rect(c, 56, 300, 168, 108, '#8a5a3b');
  for (let i = 0; i < 5; i++) line(c, 56, 322 + i * 20, 224, 322 + i * 20, 'rgba(0,0,0,.15)', 3);
  poly(c, [[40, 304], [140, 244], [240, 304]], '#5d3d1e');
  poly(c, [[40, 304], [140, 244], [240, 304], [222, 304], [140, 260], [58, 304]], '#ffffff');
  line(c, 128, 252, 128, 196, '#5d3d1e', 5);
  if (!alt) poly(c, [[128, 196], [162, 205], [128, 216]], '#e63946'); // DIFF 2
  circ(c, 128, 194, 5, '#ffd23f');
  if (!alt) for (let i = 0; i < 5; i++) // DIFF 8 icicles
    poly(c, [[78 + i * 10, 302], [86 + i * 10, 302], [82 + i * 10, 326 - (i % 3) * 5]], 'rgba(190,230,255,.95)');
  rect(c, 76, 330, 34, 34, '#ffd23f');
  c.strokeStyle = '#5d3d1e'; c.lineWidth = 4; c.strokeRect(76, 330, 34, 34);
  line(c, 93, 330, 93, 364, '#5d3d1e', 3);
  rect(c, 154, 302, 36, 36, alt ? '#243447' : '#ffd23f'); // DIFF 3
  c.strokeStyle = '#5d3d1e'; c.strokeRect(154, 302, 36, 36);
  line(c, 172, 302, 172, 338, '#5d3d1e', 3); line(c, 154, 320, 190, 320, '#5d3d1e', 3);
  rrect(c, 118, 356, 38, 52, 5, '#5d3d1e'); circ(c, 148, 384, 3.5, '#ffd23f');
  rrect(c, 66, 272, 148, 22, 6, '#fdf6e3');
  c.fillStyle = '#5d3d1e'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText('GIPFEL STATION', 140, 288);
  // lamps
  for (const lx of [262, 452]) {
    line(c, lx, 420, lx, 356, '#2b2b3a', 5);
    circ(c, lx, 348, 17, 'rgba(255,210,63,.35)'); circ(c, lx, 348, 9, '#ffd23f');
  }
  // pines
  pine(c, 268, 398, 0.85, true); pine(c, 560, 420, 0.95, true); pine(c, 36, 452, 1.05, true);
  pine(c, 420, 392, 0.7, true);
  if (!alt) pine(c, 544, 380, 1.15, true); // DIFF 5
  // signpost
  line(c, 238, 446, 238, 392, '#6b4423', 6);
  if (!alt) poly(c, [[210, 392], [252, 392], [266, 402], [252, 412], [210, 412]], '#0e9594');
  else poly(c, [[266, 392], [224, 392], [210, 402], [224, 412], [266, 412]], '#0e9594'); // DIFF 7
  c.fillStyle = '#fff'; c.font = 'bold 11px Georgia, serif'; c.fillText('PISTE', 238, 406);
  // skier
  line(c, 282, 478, 330, 470, '#e63946', 5); line(c, 284, 486, 332, 478, '#e63946', 5);
  line(c, 300, 452, 292, 474, '#2b3a67', 8); line(c, 306, 452, 316, 472, '#2b3a67', 8);
  poly(c, [[288, 420], [314, 416], [312, 454], [290, 456]], alt ? '#8b5cf6' : '#f4841f'); // DIFF 6
  line(c, 292, 428, 272, 448, alt ? '#8b5cf6' : '#f4841f', 7);
  line(c, 312, 426, 330, 442, alt ? '#8b5cf6' : '#f4841f', 7);
  line(c, 272, 448, 266, 476, '#888', 3); line(c, 330, 442, 340, 468, '#888', 3);
  circ(c, 301, 406, 12, '#f2c49b');
  ell(c, 301, 396, 13, 8, '#e63946'); circ(c, 301, 388, 5, '#fff');
  // snowman
  circ(c, 488, 462, 30, '#ffffff'); circ(c, 488, 418, 21, '#ffffff'); circ(c, 488, 386, 15, '#ffffff');
  ell(c, 488, 402, 17, 7, alt ? '#27b573' : '#e63946'); // DIFF 4 scarf
  rect(c, 498, 404, 10, 26, alt ? '#27b573' : '#e63946');
  circ(c, 483, 382, 2.4, '#222'); circ(c, 493, 382, 2.4, '#222');
  poly(c, [[488, 386], [508, 390], [488, 392]], '#f4841f');
  circ(c, 488, 414, 3, '#222'); circ(c, 488, 426, 3, '#222');
  line(c, 468, 416, 442, 398, '#6b4423', 4); line(c, 508, 416, 532, 402, '#6b4423', 4);
  ell(c, 488, 372, 16, 5, '#2b3a67'); rect(c, 478, 352, 20, 20, '#2b3a67');
  // falling snow + tracks
  scatter(71, 80, (a, b) => circ(c, a * 600, b * 500, 2.4, 'rgba(255,255,255,.85)'));
  c.strokeStyle = 'rgba(150,175,210,.6)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(240, 500); c.bezierCurveTo(320, 478, 380, 496, 470, 484); c.stroke();
}

// ---- scene 4: desert oasis -------------------------------------------------
function palm(c, x, y, s, lean) {
  c.strokeStyle = '#8a5a2e'; c.lineWidth = 11 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y);
  c.quadraticCurveTo(x + lean * 18 * s, y - 70 * s, x + lean * 44 * s, y - 128 * s); c.stroke();
  const tx = x + lean * 44 * s, ty = y - 128 * s;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.14);
    c.strokeStyle = i % 2 ? '#2e9e5b' : '#35b06a'; c.lineWidth = 7 * s;
    c.beginPath(); c.moveTo(tx, ty);
    c.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty - Math.sin(a) * 44 * s,
      tx + Math.cos(a) * 84 * s, ty - Math.sin(a) * 44 * s + 34 * s);
    c.stroke();
  }
  return [tx, ty];
}
function camel(c, x, y, s, saddleCol, flip) {
  const d = flip ? -1 : 1;
  c.strokeStyle = '#c98d4e'; c.lineCap = 'round';
  for (const [lx, bend] of [[-34, -4], [-20, 5], [26, -5], [40, 4]]) {
    c.lineWidth = 9 * s;
    c.beginPath(); c.moveTo(x + lx * s * d, y - 38 * s);
    c.lineTo(x + (lx + bend) * s * d, y - 18 * s); c.lineTo(x + lx * s * d, y); c.stroke();
  }
  ell(c, x, y - 52 * s, 52 * s, 27 * s, '#d9a05b');
  ell(c, x - 14 * s * d, y - 78 * s, 21 * s, 18 * s, '#d9a05b');
  ell(c, x + 20 * s * d, y - 76 * s, 19 * s, 16 * s, '#d9a05b');
  c.strokeStyle = '#d9a05b'; c.lineWidth = 15 * s;
  c.beginPath(); c.moveTo(x + 44 * s * d, y - 62 * s);
  c.quadraticCurveTo(x + 66 * s * d, y - 88 * s, x + 74 * s * d, y - 104 * s); c.stroke();
  ell(c, x + 84 * s * d, y - 106 * s, 16 * s, 10 * s, '#d9a05b', 0.25 * d);
  circ(c, x + 80 * s * d, y - 110 * s, 2.6 * s, '#333');
  poly(c, [[x + 70 * s * d, y - 114 * s], [x + 76 * s * d, y - 126 * s], [x + 80 * s * d, y - 112 * s]], '#c98d4e');
  if (saddleCol) {
    rrect(c, x - 24 * s, y - 96 * s, 48 * s, 26 * s, 7 * s, saddleCol);
    rect(c, x - 24 * s, y - 78 * s, 48 * s, 6 * s, '#ffd23f');
    for (let i = 0; i < 4; i++) circ(c, x + (-16 + i * 11) * s, y - 84 * s, 3 * s, '#fff');
  }
  c.strokeStyle = '#a8743a'; c.lineWidth = 4 * s;
  c.beginPath(); c.moveTo(x - 50 * s * d, y - 62 * s);
  c.quadraticCurveTo(x - 60 * s * d, y - 40 * s, x - 56 * s * d, y - 24 * s); c.stroke();
}
function paintOasis(c, alt) {
  rect(c, 0, 0, 600, 520, grad(c, 0, 0, 0, 360, [[0, '#3d348b'], [0.45, '#c94f7c'], [0.8, '#f4845f'], [1, '#f7c873']]));
  scatter(19, 50, (a, b) => circ(c, a * 600, b * 150, 1.7, 'rgba(255,255,255,.75)'));
  const sunR = alt ? 30 : 44; // DIFF 1
  circ(c, 468, 96, sunR + 16, 'rgba(255,190,90,.35)');
  circ(c, 468, 96, sunR, '#ffd23f'); circ(c, 468, 96, sunR * 0.78, '#ffe89a');
  bird(c, 120, 84, 1.1, '#3d2c4e'); bird(c, 168, 104, 0.9, '#3d2c4e'); bird(c, 330, 66, 0.9, '#3d2c4e');
  cloud(c, 180, 140, 0.9, 'rgba(255,180,160,.75)');
  cloud(c, 540, 190, 0.75, 'rgba(255,190,170,.7)');
  // dunes
  poly(c, [[0, 330], [160, 268], [360, 322], [600, 272], [600, 520], [0, 520]], '#e8a75c');
  poly(c, [[0, 392], [200, 336], [430, 384], [600, 344], [600, 520], [0, 520]], '#dd9247');
  poly(c, [[0, 452], [260, 410], [600, 446], [600, 520], [0, 520]], '#cf8136');
  c.strokeStyle = 'rgba(255,220,170,.7)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 392); c.quadraticCurveTo(200, 336, 430, 384); c.stroke();
  c.beginPath(); c.moveTo(0, 452); c.quadraticCurveTo(260, 410, 600, 446); c.stroke();
  // distant caravan silhouettes
  camel(c, 96, 322, 0.34, null, false); camel(c, 168, 330, 0.3, null, false);
  // pond
  ell(c, 238, 478, 150, 36, '#2bb3c0');
  ell(c, 238, 472, 138, 30, '#4fd1d9');
  ell(c, 190, 466, 60, 12, 'rgba(255,255,255,.4)');
  for (const [lx, ly] of [[150, 486], [300, 488], [262, 462]]) ell(c, lx, ly, 17, 7, '#2e9e5b');
  if (!alt) { // DIFF 9 lotus
    for (let i = -2; i <= 2; i++) ell(c, 212 + i * 9, 468 - (2 - Math.abs(i)) * 4, 8, 13, i % 2 ? '#ff8fa3' : '#ff5d8f', i * 0.45);
    circ(c, 212, 468, 5, '#ffd23f');
  }
  // palms
  const [ptx, pty] = palm(c, 96, 452, 1.15, 1);
  circ(c, ptx - 8, pty + 12, 8, '#6b4423'); circ(c, ptx + 10, pty + 14, 8, '#6b4423');
  if (!alt) circ(c, 147, 334, 8, '#6b4423'); // DIFF 2 third coconut
  palm(c, 560, 446, 1.0, -1);
  palm(c, 430, 430, 0.72, 1);
  // big tent
  poly(c, [[96, 430], [182, 318], [268, 430]], '#fdf0d5');
  poly(c, [[182, 318], [268, 430], [222, 430]], '#f3ddba');
  poly(c, [[128, 388], [182, 318], [236, 388], [214, 388], [182, 344], [150, 388]], alt ? '#8b5cf6' : '#0e9594'); // DIFF 4 stripe band
  poly(c, [[160, 430], [182, 384], [204, 430]], '#5d3d1e');
  line(c, 182, 318, 182, 292, '#6b4423', 4);
  poly(c, [[182, 292], [214, 300], [182, 310]], alt ? '#ffd23f' : '#e63946'); // DIFF 3
  // small tent
  poly(c, [[452, 442], [512, 366], [572, 442]], '#f7e3c3');
  poly(c, [[512, 366], [572, 442], [540, 442]], '#eecfa3');
  poly(c, [[496, 442], [512, 408], [528, 442]], '#5d3d1e');
  line(c, 512, 366, 512, 348, '#6b4423', 3);
  poly(c, [[512, 348], [534, 354], [512, 362]], '#0e9594');
  // rug + pots + lantern
  poly(c, [[268, 452], [348, 452], [362, 478], [254, 478]], '#c0392b');
  poly(c, [[280, 458], [336, 458], [344, 472], [272, 472]], '#e67e22');
  circ(c, 308, 465, 6, '#ffd23f');
  if (alt) { // DIFF 8 jug appears
    ell(c, 332, 466, 13, 16, '#b5651d'); rect(c, 326, 444, 12, 12, '#b5651d');
    ell(c, 332, 444, 9, 4, '#8a4b12');
    c.strokeStyle = '#8a4b12'; c.lineWidth = 4;
    c.beginPath(); c.arc(346, 462, 9, -1.2, 1.2); c.stroke();
  }
  line(c, 270, 446, 270, 408, '#6b4423', 4);
  if (!alt) circ(c, 270, 420, 20, 'rgba(255,210,63,.4)'); // DIFF 7 lantern glow
  rrect(c, 259, 406, 22, 28, 5, alt ? '#9aa5b1' : '#ffd23f');
  c.strokeStyle = '#6b4423'; c.lineWidth = 3; c.strokeRect(259, 406, 22, 28);
  line(c, 270, 406, 270, 398, '#6b4423', 3);
  // camels
  camel(c, 392, 452, 0.92, alt ? '#3a86ff' : '#e63946', false); // DIFF 5 saddle
  if (!alt) camel(c, 502, 462, 0.52, '#0e9594', true); // DIFF 6 baby camel
  // grass tufts, rocks, footprints
  scatter(43, 26, (a, b) => {
    const x = 20 + a * 560, y = 452 + b * 56;
    line(c, x, y, x - 5, y - 13, '#2e9e5b', 3); line(c, x + 4, y, x + 8, y - 12, '#35b06a', 3);
  });
  scatter(29, 14, (a, b) => ell(c, 16 + a * 568, 440 + b * 66, 9, 5, 'rgba(150,95,50,.55)'));
  scatter(37, 12, (a, b) => ell(c, 330 + a * 220, 470 + b * 36, 6, 3, 'rgba(120,70,35,.5)'));
}

const PAINTERS = { farm: paintFarm, reef: paintReef, alpine: paintAlpine, oasis: paintOasis };

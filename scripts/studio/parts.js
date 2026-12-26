// The parts the studio photographs. Each function builds one arrangement; size and place on the floor are
// worked out by the studio. House rule: black, graphite and chrome, with one neon component in the picture.
import {
  M,
  TAU,
  V3,
  around,
  at,
  ball,
  box,
  circle,
  coil,
  cut,
  disc,
  faceMaterial,
  gearOutline,
  group,
  hexagon,
  lathe,
  mesh,
  nut,
  plate,
  polygon,
  printed,
  ringOf,
  rod,
  roundRect,
  screenMaterial,
  sector,
  size,
  smooth,
  sweep,
  thread,
  tube,
  turn,
} from './kit.js';
import * as THREE from 'three';

const { cos, sin, PI } = Math;
/** Puts a part on the floor at x, z, whatever way it is turned. */
export const stand = (node, x = 0, z = 0) => {
  const holder = group(node);
  holder.updateMatrixWorld(true);
  const low = new THREE.Box3().setFromObject(holder, true).min.y;
  return at(holder, x, -low, z);
};

// ---------- Print ----------
export const slash = (g, x, y, w, h, colour) => {
  g.fillStyle = colour;
  g.beginPath();
  g.moveTo(x + h * 0.45, y);
  g.lineTo(x + h * 0.45 + w, y);
  g.lineTo(x + w, y + h);
  g.lineTo(x, y + h);
  g.fill();
};
export const words = (g, text, x, y, font, colour, align = 'left') => {
  g.font = font;
  g.fillStyle = colour;
  g.textAlign = align;
  g.fillText(text, x, y);
};
/** A plain label: the grade and what it is. No brand, because these are drawings, not stock. */
export const label = (big, small, foot, { round = false } = {}) =>
  printed(round ? 2700 : 900, 1100, (g, full, h) => {
    const dark = true;
    const w = 900;
    g.fillStyle = '#0c0e10';
    g.fillRect(0, 0, full, h);
    if (round) g.translate(900, 0);
    slash(g, -40, 620, 560, 46, '#90f20d');
    slash(g, 560, 620, 120, 46, '#90f20d');
    slash(g, 720, 620, 40, 46, '#90f20d');
    const ink = dark ? '#f2f4f5' : '#0c0e10';
    let points = 250;
    do {
      points -= 6;
      g.font = `italic 900 ${points}px Saira`;
    } while (g.measureText(big).width > w - 130);
    words(g, big, 60, 520, `italic 900 ${points}px Saira`, ink);
    words(g, small, 64, 780, '700 62px Saira', ink);
    words(g, foot, 64, 990, '600 44px Saira', dark ? '#9ba3ab' : '#5d6167');
  });

// ---------- Engine ----------
function plug() {
  const strap = tube(
    [
      [0.085, 0.02, 0],
      [0.088, -0.1, 0],
      [0.06, -0.145, 0],
      [0.0, -0.148, 0],
    ],
    0.02,
    M.steel,
  );
  return group(
    lathe(
      [
        [0.0001, 2.02],
        [0.07, 2.02],
        [0.085, 1.98],
        [0.06, 1.93],
        [0.085, 1.88],
        [0.085, 1.78],
        [0.05, 1.75],
      ],
      M.chrome,
    ),
    lathe(
      [
        [0.05, 1.76],
        [0.1, 1.74],
        ...around(5, (_, i) => [
          [0.125, 1.68 - i * 0.075],
          [0.105, 1.645 - i * 0.075],
        ]).flat(),
        [0.125, 1.28],
        [0.135, 0.98],
        [0.19, 0.93],
      ],
      M.ceramic,
      { bevel: 0.004 },
    ),
    lathe(
      [
        [0.18, 0.96],
        [0.215, 0.93],
        [0.23, 0.86],
      ],
      M.chrome,
    ),
    at(nut(0.285, 0.25, M.chrome), 0, 0.74),
    lathe(
      [
        [0.2, 0.63],
        [0.225, 0.6],
        [0.225, 0.54],
        [0.19, 0.52],
        [0.19, 0.48],
      ],
      M.chrome,
    ),
    lathe(
      [
        [0.17, 0.52],
        [0.245, 0.505],
        [0.245, 0.47],
        [0.16, 0.455],
      ],
      M.copper,
    ),
    at(thread(0.16, 0.42, M.steel), 0, 0.24),
    lathe(
      [
        [0.0001, 0.0],
        [0.1, 0.02],
        [0.13, 0.03],
        [0.145, 0.05],
      ],
      M.steel,
    ),
    at(rod(0.032, 0.12, M.ceramic), 0, -0.02),
    at(rod(0.014, 0.08, M.chrome), 0, -0.09),
    strap,
    lathe(
      [
        [0.137, 1.16],
        [0.139, 1.16],
        [0.141, 1.05],
        [0.139, 1.05],
      ],
      M.neon,
      { bevel: 0 },
    ),
  );
}
export const sparkPlug = () =>
  group(
    stand(turn(plug(), 0, 0.4, 0), -0.75, -0.25),
    stand(turn(plug(), 0, -0.3, 0), 0, -0.45),
    stand(turn(plug(), 0, 0.5, PI / 2 + 0.06), 0.95, 0.75),
  );

function pistonBody() {
  const skirt = lathe(
    [
      [0.0001, 0.62],
      [0.35, 0.62],
      [0.4, 0.655],
      [0.74, 0.66],
      [0.76, 0.64],
      [0.76, 0.55],
      [0.7, 0.55],
      [0.7, 0.5],
      [0.76, 0.5],
      [0.76, 0.42],
      [0.7, 0.42],
      [0.7, 0.37],
      [0.76, 0.37],
      [0.76, 0.29],
      [0.7, 0.29],
      [0.7, 0.22],
      [0.76, 0.22],
      [0.765, -0.55],
      [0.68, -0.55],
      [0.68, 0.1],
      [0.0001, 0.12],
    ],
    M.turned,
    { bevel: 0.008 },
  );
  const ring = (y, material) =>
    lathe(
      [
        [0.7, y],
        [0.772, y],
        [0.772, y + 0.05],
        [0.7, y + 0.05],
      ],
      material,
      { bevel: 0.004 },
    );
  return group(
    skirt,
    ring(0.5, M.chrome),
    ring(0.37, M.dark),
    ring(0.225, M.neonMetal),
    at(disc(0.2, 1.5, M.chrome), 0, -0.08),
    ...[-1, 1].map((side) =>
      at(
        turn(
          lathe(
            [
              [0.13, -0.02],
              [0.27, -0.02],
              [0.27, 0.02],
              [0.13, 0.02],
            ],
            M.face,
          ),
          PI / 2,
        ),
        0,
        -0.08,
        side * 0.755,
      ),
    ),
  );
}
function conrod() {
  const beam = cut(
    (s) => {
      s.moveTo(-0.13, -0.2);
      s.quadraticCurveTo(-0.1, -1.0, -0.24, -1.45);
      s.lineTo(0.24, -1.45);
      s.quadraticCurveTo(0.1, -1.0, 0.13, -0.2);
    },
    0.2,
    M.cast,
    { bevel: 0.03 },
  );
  const web = at(
    size(
      cut(
        (s) => {
          s.moveTo(-0.06, -0.3);
          s.lineTo(-0.1, -1.3);
          s.lineTo(0.1, -1.3);
          s.lineTo(0.06, -0.3);
        },
        0.06,
        M.dark,
        { bevel: 0.01 },
      ),
      1,
    ),
    0,
    0,
    0.09,
  );
  const eye = (outer, inner, y) =>
    at(cut(circle(outer), 0.3, M.cast, { bevel: 0.03, holes: [circle(inner)], segments: 96 }), 0, y);
  const shell = (outer, inner, y) =>
    at(cut(circle(outer), 0.31, M.brass, { bevel: 0.008, holes: [circle(inner)], segments: 96 }), 0, y);
  const bolt = (x) => group(at(rod(0.11, 0.62, M.cast), x, -1.78), at(nut(0.11, 0.13, M.chrome), x, -2.13));
  return group(
    beam,
    web,
    eye(0.29, 0.2, -0.08),
    eye(0.58, 0.41, -1.8),
    shell(0.415, 0.38, -1.8),
    bolt(-0.54),
    bolt(0.54),
    at(box(1.3, 0.012, 0.31, M.gloss, 0.002), 0, -1.8),
  );
}
/** The engine picture: a piston on its rod, leaning back a little. */
export const piston = () => turn(group(at(pistonBody(), 0, 1.4), at(conrod(), 0, 1.32)), 0, 0.35, 0.16);
export const engineSet = () => {
  const gear = group(
    cut(gearOutline(34, 0.86, 1), 0.24, M.steel, {
      bevel: 0.015,
      holes: around(6, (a) => circle(0.17, cos(a) * 0.55, sin(a) * 0.55)).concat(circle(0.2)),
    }),
    cut(circle(0.34), 0.34, M.face, { holes: [circle(0.2)], segments: 80 }),
  );
  return group(
    piston(),
    at(turn(size(gear, 1.12), 0, -0.5, 0.06), 1.75, 0.18, -0.65),
    at(turn(size(plug(), 0.85), 0, 0.9, PI / 2), 1.7, -0.72, 0.85),
  );
};
export const beltKit = () => {
  const pulley = (radius, teeth, material) =>
    group(
      cut(gearOutline(teeth, radius * 0.94, radius), 0.42, material, {
        bevel: 0.01,
        holes: [circle(radius * 0.72)],
      }),
      cut(circle(radius * 0.76), 0.16, material, {
        holes: around(5, (a) => circle(radius * 0.17, cos(a) * radius * 0.47, sin(a) * radius * 0.47)),
      }),
      disc(radius * 0.24, 0.46, M.dark),
      at(turn(nut(radius * 0.15, 0.1, M.chrome), PI / 2), 0, 0, 0.26),
    );
  const loop = [];
  const [r1, r2, gap] = [0.98, 0.5, 1.9];
  const lean = Math.asin((r1 - r2) / gap);
  for (let i = 0; i <= 60; i += 1) {
    const a = PI / 2 + lean + (i / 60) * (PI - 2 * lean + 4 * lean * 0);
    loop.push([cos(a) * r1, sin(a) * r1]);
  }
  for (let i = 0; i <= 40; i += 1) {
    const a = -PI / 2 - lean + (i / 40) * (PI + 2 * lean);
    loop.push([gap + cos(a) * r2, sin(a) * r2]);
  }
  const outline = [
    [0, -0.2],
    [0.07, -0.2],
    [0.07, 0.2],
    [0, 0.2],
  ];
  loop.push(loop[0]);
  const count = loop.length - 1;
  const belt = sweep(
    outline,
    (t) => {
      const i = Math.round(t * count) % count;
      const [a, b] = [loop[(i + count - 1) % count], loop[(i + 1) % count]];
      const along = V3(b[0] - a[0], b[1] - a[1], 0).normalize();
      return {
        p: V3(loop[i][0], loop[i][1], 0),
        x: V3(along.y, -along.x, 0).multiplyScalar(1),
        y: V3(0, 0, 1),
      };
    },
    count,
    M.rubber,
    { caps: false },
  );
  const tension = at(
    group(
      lathe(
        [
          [0.2, -0.2],
          [0.33, -0.2],
          [0.33, 0.2],
          [0.2, 0.2],
        ],
        M.turned,
      ),
      rod(0.2, 0.34, M.neonMetal),
      rod(0.08, 0.44, M.chrome),
    ),
    1.15,
    -1.18,
    0.75,
  );
  return group(belt, pulley(0.96, 44, M.dark), at(pulley(0.48, 22, M.steel), gap), tension);
};
export const mount = () =>
  group(
    cut(
      (s) => {
        s.moveTo(-1.25, -0.75);
        s.lineTo(1.25, -0.75);
        s.lineTo(1.25, -0.5);
        s.quadraticCurveTo(0.95, -0.35, 0.78, 0.2);
        s.absarc(0, 0.2, 0.78, 0, PI, false);
        s.quadraticCurveTo(-0.95, -0.35, -1.25, -0.5);
      },
      0.5,
      M.cast,
      { bevel: 0.05, holes: [circle(0.58, 0, 0.2)] },
    ),
    at(
      cut(circle(0.585), 0.46, M.rubber, {
        holes: [sector(0.36, 0.5, 0.5, 2.6), sector(0.36, 0.5, 3.7, 5.7)],
        bevel: 0.03,
      }),
      0,
      0.2,
    ),
    at(disc(0.24, 0.72, M.turned), 0, 0.2),
    at(disc(0.115, 0.76, M.gloss), 0, 0.2),
    ...[-1, 1].map((x) =>
      at(group(rod(0.17, 0.04, M.chrome), at(nut(0.13, 0.13, M.neonMetal), 0, 0.08)), x * 1.03, -0.42, 0),
    ),
  );

// ---------- Brakes ----------
function brakeDisc({ rusty = false, holes = true } = {}) {
  const face = rusty ? M.rust : faceMaterial(1);
  const edge = rusty ? M.rust : M.cast;
  const drilled = holes
    ? around(8, (a) =>
        [0, 1, 2].map((k) =>
          circle(0.028, cos(a + k * 0.16) * (0.66 + k * 0.12), sin(a + k * 0.16) * (0.66 + k * 0.12)),
        ),
      ).flat()
    : [];
  const side = (z) =>
    at(
      cut(circle(1), 0.075, face, { bevel: 0.01, holes: [circle(0.5), ...drilled], segments: 128 }),
      0,
      0,
      z,
    );
  return group(
    side(0.085),
    side(-0.085),
    ...around(40, (a) =>
      turn(at(box(0.44, 0.028, 0.11, edge, 0.004), cos(a) * 0.76, sin(a) * 0.76, 0), 0, 0, a + 0.25),
    ),
    turn(
      lathe(
        [
          [0.52, -0.1],
          [0.53, 0.05],
          [0.5, 0.1],
          [0.48, 0.38],
          [0.45, 0.42],
          [0.2, 0.42],
          [0.2, 0.36],
          [0.42, 0.36],
          [0.45, 0.05],
        ],
        rusty ? M.rust : M.dark,
      ),
      PI / 2,
    ),
    ...ringOf(5, 0.325, 0.41, () => disc(0.045, 0.05, M.gloss, 0.004), 0.3),
  );
}
export function caliper(material = M.neonMetal) {
  const [a, b] = [-0.52, 0.52];
  const cheek = (z, depth) => at(cut(sector(0.62, 1.1, a, b), depth, material, { bevel: 0.05 }), 0, 0, z);
  return group(
    cheek(0.27, 0.26),
    cheek(-0.28, 0.24),
    ...[-0.36, 0.36].map((angle) =>
      turn(cut(sector(1.03, 1.2, angle - 0.14, angle + 0.14), 0.74, material, { bevel: 0.03 }), 0, 0, 0),
    ),
    ...[-0.27, 0.27].map((angle) =>
      group(
        at(disc(0.155, 0.08, material, 0.03), cos(angle) * 0.86, sin(angle) * 0.86, 0.41),
        at(disc(0.1, 0.03, M.gloss, 0.01), cos(angle) * 0.86, sin(angle) * 0.86, 0.45),
      ),
    ),
    ...[-0.44, 0.44].map((angle) =>
      at(turn(nut(0.055, 0.07, M.chrome), PI / 2), cos(angle) * 1.02, sin(angle) * 1.02, 0.42),
    ),
    at(turn(rod(0.035, 0.12, M.chrome), 0, 0, -0.3), cos(0.5) * 1.2, sin(0.5) * 1.2, 0),
  );
}
export const discAndCaliper = () => group(brakeDisc(), turn(caliper(), 0, 0, 0.42));
export const discPair = () =>
  group(turn(brakeDisc(), 0, 0.1, 0.2), at(turn(brakeDisc(), 0, 0.42, 0), 0.95, 0, -0.75));
function pad(material = M.dark) {
  const shape = (inner, outer, a) => (s) => {
    s.absarc(0, 0, outer, PI / 2 + a, PI / 2 - a, true);
    s.absarc(0, 0, inner, PI / 2 - a * 0.92, PI / 2 + a * 0.92, false);
    s.closePath();
  };
  return at(
    group(
      cut(shape(1.42, 2.12, 0.5), 0.1, material, { bevel: 0.02 }),
      ...[-1, 1].map((side) => at(box(0.2, 0.2, 0.09, material, 0.03), side * 0.83, 1.66, 0)),
      at(cut(shape(1.47, 2.07, 0.225), 0.2, M.friction, { bevel: 0.035 }), -0.02, 0, 0.14).rotateZ(0.245),
      at(cut(shape(1.47, 2.07, 0.225), 0.2, M.friction, { bevel: 0.035 }), 0.02, 0, 0.14).rotateZ(-0.245),
    ),
    0,
    -1.42,
    0,
  );
}
export const brakePads = () =>
  group(
    stand(turn(group(pad(M.neonMetal)), -0.16, 0.3, 0), -0.7, 0),
    stand(turn(group(pad()), -0.14, 0.3, 0), 0.75, -0.75),
    stand(turn(group(pad()), -PI / 2, 0, -0.4), 0.95, 0.95),
  );
export const brakeShoes = () => {
  const shoe = () => {
    const [a, b] = [-1.05, 1.05];
    return group(
      cut(sector(0.72, 0.97, a, b), 0.07, M.dark, {
        bevel: 0.015,
        holes: [circle(0.05, 0.85, 0), circle(0.04, cos(0.6) * 0.84, sin(0.6) * 0.84)],
      }),
      cut(sector(0.96, 1.0, a, b), 0.44, M.dark, { bevel: 0.008, segments: 90 }),
      cut(sector(1.0, 1.075, a * 0.86, b * 0.86), 0.42, M.friction, { bevel: 0.015, segments: 90 }),
    );
  };
  const spring = (y, material) => at(turn(coil(0.07, 0.62, 13, 0.018, material), 0, 0, PI / 2), 0, y, 0.12);
  const hook = (y) =>
    [-1, 1].map((s) =>
      tube(
        [
          [s * 0.3, y, 0.12],
          [s * 0.38, y, 0.12],
          [s * 0.46, y + 0.01, 0.05],
        ],
        0.018,
        M.chrome,
      ),
    );
  return group(
    at(shoe(), 0.06),
    at(turn(shoe(), 0, 0, PI), -0.06),
    spring(0.72, M.neonMetal),
    ...hook(0.72),
    spring(-0.66, M.chrome),
    ...hook(-0.66),
    at(turn(rod(0.05, 0.7, M.chrome), 0, 0, PI / 2), 0, 0.42),
    at(turn(nut(0.1, 0.12, M.brass), 0, 0, PI / 2), 0.1, 0.42),
  );
};

// ---------- Suspension ----------
function damper(spring = M.neonMetal) {
  return group(
    lathe(
      [
        [0.0001, -1.5],
        [0.3, -1.5],
        [0.31, -1.42],
        [0.31, -0.35],
        [0.3, -0.3],
        [0.09, -0.28],
      ],
      M.gloss,
    ),
    lathe(
      [
        [0.31, -0.62],
        [0.58, -0.6],
        [0.6, -0.5],
        [0.58, -0.47],
        [0.31, -0.5],
      ],
      M.dark,
    ),
    at(rod(0.08, 2.0, M.chrome), 0, 0.6),
    at(coil(0.46, 1.85, 6, 0.068, spring), 0, 0.46),
    lathe(
      [
        [0.1, 1.42],
        [0.56, 1.4],
        [0.6, 1.46],
        [0.56, 1.52],
        [0.42, 1.56],
        [0.36, 1.66],
        [0.12, 1.7],
      ],
      M.black,
    ),
    at(rod(0.05, 0.36, M.steel), 0, 1.84),
    at(nut(0.1, 0.1, M.chrome), 0, 1.78),
    ...around(3, (a) => at(rod(0.035, 0.22, M.chrome), cos(a) * 0.42, 1.62, sin(a) * 0.42)),
    ...[-1, 1].map((s) =>
      at(
        cut(roundRect(0.36, 0.62, 0.06), 0.05, M.black, {
          holes: [circle(0.06, 0.06, 0.16), circle(0.06, 0.06, -0.16)],
        }),
        0.28,
        -1.28,
        s * 0.13,
      ),
    ),
    lathe(
      [
        [0.312, -1.2],
        [0.33, -1.2],
        [0.33, -1.12],
        [0.312, -1.12],
      ],
      M.steel,
    ),
  );
}
export const shocks = () =>
  group(stand(turn(damper(), 0, 0.5, 0), -0.75, 0), stand(turn(damper(), 0, 0.2, 0), 0.75, -0.7));
const boot = (material = M.rubber) =>
  lathe(
    [
      [0.1, 0.34],
      [0.12, 0.3],
      [0.1, 0.27],
      [0.17, 0.22],
      [0.14, 0.18],
      [0.23, 0.12],
      [0.24, 0.04],
      [0.2, 0],
    ],
    material,
  );
export const joint = () =>
  group(
    boot(),
    at(rod(0.075, 0.24, M.chrome), 0, 0.42),
    at(thread(0.07, 0.24, M.steel), 0, 0.62),
    at(nut(0.13, 0.12, M.neonMetal), 0, 0.6),
  );
export const lowerArm = () =>
  group(
    cut(
      (s) => {
        s.moveTo(-1.5, 0.1);
        s.quadraticCurveTo(-0.6, 0.35, -0.3, 1.0);
        s.quadraticCurveTo(-0.15, 1.3, 0.15, 1.2);
        s.quadraticCurveTo(0.35, 1.1, 0.35, 0.8);
        s.quadraticCurveTo(0.45, 0.2, 1.35, -0.2);
        s.quadraticCurveTo(1.55, -0.4, 1.3, -0.6);
        s.quadraticCurveTo(0.2, -0.35, -1.4, -0.38);
        s.quadraticCurveTo(-1.75, -0.2, -1.5, 0.1);
      },
      0.2,
      M.cast,
      {
        bevel: 0.07,
        holes: [circle(0.19, 0.02, 0.35), circle(0.13, 0.62, -0.12), circle(0.13, -0.62, -0.06)],
      },
    ),
    at(
      turn(group(rod(0.3, 0.42, M.rubber), rod(0.36, 0.3, M.dark), rod(0.13, 0.52, M.turned)), 0, 0, 0),
      -1.45,
      -0.13,
      0,
    ),
    at(
      turn(group(rod(0.36, 0.3, M.dark), rod(0.3, 0.42, M.rubber), rod(0.13, 0.52, M.turned)), PI / 2),
      0.03,
      1.02,
      0,
    ),
    at(turn(group(rod(0.3, 0.26, M.dark), at(joint(), 0, 0.12)), PI / 2), 1.32, -0.4, 0.05),
  ).rotateX(-0.95);
export const links = () => {
  const link = () => {
    const end = (y, d) =>
      at(turn(group(rod(0.2, 0.2, M.dark), at(joint(), 0, 0.09)), 0, 0, (d * -PI) / 2), 0, y, 0);
    return group(rod(0.085, 2.4, M.black), end(1.25, 1), end(-1.25, 1));
  };
  return group(stand(turn(link(), 0, 0.5, 0), -0.45), stand(turn(link(), 0, 0.2, 0), 0.55, -0.4));
};

// ---------- Oils ----------
export function can(material, cap, print, handle = true) {
  const body = cut(
    (s) => {
      s.moveTo(-0.7, -1);
      s.lineTo(0.7, -1);
      s.quadraticCurveTo(0.76, -1, 0.76, -0.92);
      s.lineTo(0.76, 0.52);
      s.quadraticCurveTo(0.76, 0.72, 0.6, 0.82);
      s.lineTo(0.2, 1.06);
      s.quadraticCurveTo(0.12, 1.1, 0, 1.1);
      s.lineTo(-0.56, 1.1);
      s.quadraticCurveTo(-0.76, 1.1, -0.76, 0.9);
      s.lineTo(-0.76, -0.92);
      s.quadraticCurveTo(-0.76, -1, -0.7, -1);
    },
    0.66,
    material,
    {
      bevel: 0.09,
      holes: handle
        ? [
            (p) => {
              p.moveTo(-0.56, 0.62);
              p.lineTo(-0.56, 0.86);
              p.quadraticCurveTo(-0.56, 0.92, -0.5, 0.92);
              p.lineTo(-0.1, 0.92);
              p.quadraticCurveTo(0.0, 0.92, 0.08, 0.86);
              p.lineTo(0.34, 0.68);
              p.quadraticCurveTo(0.42, 0.58, 0.3, 0.56);
              p.lineTo(-0.5, 0.56);
              p.quadraticCurveTo(-0.56, 0.56, -0.56, 0.62);
            },
          ]
        : [],
    },
  );
  const ribs = Array.from({ length: 3 }, (_, i) =>
    at(box(1.58, 0.022, 0.6, material, 0.01), 0, -0.9 + i * 0.06),
  );
  const lid = at(
    turn(
      group(
        lathe(
          [
            [0.0001, 0.3],
            [0.2, 0.3],
            [0.225, 0.27],
            [0.235, 0.02],
            [0.0001, 0.02],
          ],
          cap,
        ),
        ...around(36, (a) => at(box(0.02, 0.22, 0.02, cap, 0.005), cos(a) * 0.236, 0.14, sin(a) * 0.236)),
        lathe(
          [
            [0.2, 0],
            [0.26, 0],
            [0.26, -0.05],
            [0.2, -0.05],
          ],
          cap,
        ),
      ),
      0,
      0,
      -0.52,
    ),
    0.47,
    0.98,
    0,
  );
  return group(
    body,
    ...ribs,
    lid,
    at(plate(1.16, 1.18, print), 0, -0.24, 0.3305 + 0.001),
    at(turn(plate(1.16, 1.18, print), 0, PI), 0, -0.24, -0.332),
  );
}
export const oilCan =
  (grade = '5W-30', kind = 'FULLY SYNTHETIC', foot = 'ENGINE OIL  4 L', body = M.gloss) =>
  () =>
    turn(can(body, M.neon, label(grade, kind, foot)), 0, 0.1, 0);
function filterCan(material = M.gloss, band = M.neonMetal) {
  const top = lathe(
    [
      [0.0001, 1.0],
      [0.42, 1.0],
      [0.52, 0.96],
      [0.56, 0.88],
      [0.56, -0.72],
      [0.6, -0.76],
      [0.6, -0.86],
      [0.55, -0.9],
    ],
    material,
  );
  return group(
    top,
    ...around(15, (a) =>
      at(turn(box(0.05, 0.34, 0.16, material, 0.024), 0, -a, 0), cos(a) * 0.545, 0.76, sin(a) * 0.545),
    ),
    lathe(
      [
        [0.561, 0.16],
        [0.566, 0.16],
        [0.566, 0.04],
        [0.561, 0.04],
      ],
      band,
      { bevel: 0 },
    ),
    lathe(
      [
        [0.0001, -0.86],
        [0.19, -0.86],
        [0.19, -0.9],
        [0.55, -0.9],
      ],
      M.steel,
    ),
    lathe(
      [
        [0.4, -0.9],
        [0.42, -0.95],
        [0.49, -0.95],
        [0.51, -0.9],
      ],
      M.rubber,
    ),
    ...around(8, (a) => at(rod(0.055, 0.02, M.gloss, 0.003), cos(a) * 0.3, -0.905, sin(a) * 0.3)),
    at(rod(0.17, 0.02, M.gloss, 0.003), 0, -0.905),
  );
}
export const oilFilter = () =>
  group(
    stand(filterCan()),
    stand(turn(group(turn(filterCan(M.gloss, M.steel), PI / 2 - 0.05)), 0, -0.55, 0), 1.35, 0.35),
  );
export const oilService = () =>
  group(
    stand(turn(can(M.gloss, M.neon, label('5W-30', 'FULLY SYNTHETIC', 'ENGINE OIL  4 L')), 0, 0.12, 0)),
    stand(size(filterCan(M.gloss, M.chrome), 0.66), 1.45, 0.3),
  );
export const fluid =
  (grade = 'DOT 4', kind = 'BRAKE FLUID', foot = '500 ML') =>
  () => {
    const wrap = label(grade, kind, foot, { round: true });
    return turn(
      group(
        lathe(
          [
            [0.0001, -1],
            [0.44, -1],
            [0.5, -0.94],
            [0.5, 0.5],
            [0.44, 0.7],
            [0.24, 0.84],
            [0.22, 0.98],
          ],
          M.gloss,
          { bevel: 0.03 },
        ),
        lathe(
          [
            [0.502, -0.72],
            [0.503, -0.72],
            [0.503, 0.4],
            [0.502, 0.4],
          ],
          wrap,
          { bevel: 0, start: PI * 0.0 },
        ),
        group(
          lathe(
            [
              [0.0001, 1.24],
              [0.26, 1.24],
              [0.29, 1.2],
              [0.29, 0.92],
              [0.0001, 0.92],
            ],
            M.neon,
          ),
          ...around(40, (a) =>
            at(box(0.018, 0.22, 0.018, M.neon, 0.004), cos(a) * 0.29, 1.06, sin(a) * 0.29),
          ),
        ),
      ),
      0,
      PI + 0.42,
      0,
    );
  };
export const spray =
  (big = 'WAX', kind = 'GLOSS POLISH', foot = '300 ML') =>
  () => {
    const wrap = label(big, kind, foot, { round: true });
    return turn(
      group(
        lathe(
          [
            [0.0001, -1.2],
            [0.36, -1.2],
            [0.4, -1.16],
            [0.4, 0.82],
            [0.34, 0.94],
            [0.2, 1.0],
          ],
          M.chrome,
        ),
        lathe(
          [
            [0.401, -0.72],
            [0.402, -0.72],
            [0.402, 0.3],
            [0.401, 0.3],
          ],
          wrap,
          { bevel: 0 },
        ),
        lathe(
          [
            [0.0001, 1.42],
            [0.24, 1.42],
            [0.31, 1.36],
            [0.36, 0.88],
            [0.0001, 0.88],
          ],
          M.neon,
          { bevel: 0.03 },
        ),
      ),
      0,
      PI + 0.42,
      0,
    );
  };
export const waxTin = () => {
  const top = printed(1024, 1024, (g, w) => {
    g.fillStyle = '#0c0e10';
    g.fillRect(0, 0, w, w);
    slash(g, 60, 560, 520, 44, '#90f20d');
    slash(g, 640, 560, 110, 44, '#90f20d');
    slash(g, 800, 560, 40, 44, '#90f20d');
    words(g, 'CARNAUBA', 512, 500, 'italic 900 150px Saira', '#f2f4f5', 'center');
    words(g, 'WAX POLISH', 512, 720, '700 74px Saira', '#9ba3ab', 'center');
  });
  const tin = (lid) =>
    group(
      lathe(
        [
          [0.0001, -0.22],
          [0.86, -0.22],
          [0.9, -0.18],
          [0.9, 0.2],
        ],
        M.gloss,
      ),
      lathe(
        [
          [0.905, -0.04],
          [0.92, -0.04],
          [0.92, 0.22],
          [0.88, 0.25],
          [0.0001, 0.25],
        ],
        M.chrome,
      ),
      lid && at(turn(mesh(new THREE.CircleGeometry(0.85, 96), top), -PI / 2), 0, 0.2515, 0),
    );
  return group(
    stand(turn(tin(true), 1.25, 0, 0), 0, -0.3),
    stand(
      group(
        lathe(
          [
            [0.0001, -0.22],
            [0.86, -0.22],
            [0.9, -0.18],
            [0.9, 0.2],
            [0.86, 0.2],
            [0.86, -0.1],
          ],
          M.chrome,
        ),
        lathe(
          [
            [0.0001, 0.08],
            [0.6, 0.09],
            [0.86, 0.07],
          ],
          M.neon,
        ),
      ),
      1.1,
      0.75,
    ),
  );
};

// ---------- Filters ----------
const pleats = (w, h, d, count, material) => {
  const outline = [];
  for (let i = 0; i <= count * 2; i += 1)
    outline.push([-w / 2 + (i / (count * 2)) * w, i % 2 ? d / 2 : -d / 2]);
  return sweep(
    [...outline, ...outline.map(([x, y]) => [x, y - 0.02]).reverse()],
    (t) => ({ p: V3(0, (t - 0.5) * h, 0), x: V3(1, 0, 0), y: V3(0, 0, 1) }),
    1,
    material,
  );
};
export const airFilter =
  (paper = M.paper, frame = M.neon) =>
  () =>
    turn(
      group(
        cut(roundRect(2.5, 1.9, 0.12), 0.34, frame, { bevel: 0.07, holes: [roundRect(2.16, 1.56, 0.06)] }),
        pleats(2.16, 1.56, 0.26, 34, paper),
        ...[-0.4, 0.4].map((y) => at(box(2.16, 0.03, 0.02, M.black, 0.008), 0, y, 0.14)),
      ),
      -0.14,
      0.42,
      0,
    );

export const cabinFilter = () => airFilter(M.charcoal, M.neon)();

// ---------- Electrical ----------
export const battery = () => {
  const post = (x, material) =>
    at(
      group(
        lathe(
          [
            [0.0001, 0.2],
            [0.09, 0.2],
            [0.11, 0],
            [0.17, 0],
            [0.17, -0.03],
          ],
          M.steel,
        ),
        lathe(
          [
            [0.17, -0.03],
            [0.22, -0.03],
            [0.22, 0.03],
            [0.17, 0.03],
          ],
          material,
        ),
      ),
      x,
      0.86,
      0.33,
    );
  return turn(
    group(
      box(2.3, 1.36, 1.24, M.black, 0.05),
      at(box(2.36, 0.22, 1.3, M.gloss, 0.05), 0, 0.72),
      post(-0.85, M.neon),
      post(0.85, M.black),
      at(
        plate(
          1.7,
          0.86,
          printed(1400, 700, (g, w, h) => {
            g.fillStyle = '#0c0e10';
            g.fillRect(0, 0, w, h);
            slash(g, -30, 440, 800, 40, '#90f20d');
            slash(g, 830, 440, 150, 40, '#90f20d');
            slash(g, 1040, 440, 50, 40, '#90f20d');
            words(g, '12V 45Ah', 50, 360, 'italic 900 250px Saira', '#f2f4f5');
            words(g, 'MAINTENANCE FREE', 56, 610, '700 84px Saira', '#9ba3ab');
          }),
        ),
        0,
        -0.06,
        0.6215,
      ),
      ...Array.from({ length: 9 }, (_, i) =>
        at(box(0.03, 1.1, 0.03, M.black, 0.01), 1.155, -0.04, -0.5 + i * 0.125),
      ),
      tube(
        [
          [-0.5, 0.82, -0.1],
          [-0.44, 1.02, -0.1],
          [0.44, 1.02, -0.1],
          [0.5, 0.82, -0.1],
        ],
        0.045,
        M.rubber,
        { tension: 0.2 },
      ),
    ),
    0,
    -0.36,
    0,
  );
};
/** A thin wheel speed sensor on its lead. */
export const speedSensor = () =>
  group(
    at(turn(rod(0.2, 0.7, M.gloss), 0, 0, PI / 2), -0.6, 0.2),
    at(turn(rod(0.14, 0.2, M.chrome), 0, 0, PI / 2), -1.02, 0.2),
    at(
      cut(roundRect(0.7, 0.34, 0.15), 0.12, M.gloss, { holes: [circle(0.09, 0.2, 0)] }).rotateX(PI / 2),
      -0.25,
      0.32,
      0.1,
    ),
    tube(
      [
        [-0.25, 0.2, 0],
        [0.4, 0.2, -0.1],
        [1.0, 0.1, -0.6],
        [0.7, 0.1, -1.1],
        [-0.2, 0.1, -0.9],
        [-0.1, 0.1, 0.5],
        [0.8, 0.1, 0.7],
        [1.4, 0.1, 0.4],
      ],
      0.06,
      M.neon,
    ),
    at(turn(box(0.44, 0.24, 0.3, M.gloss, 0.05), 0, 0.5, 0), 1.6, 0.13, 0.3),
  );
export const coilPack = () => {
  const one = (material) =>
    group(
      lathe(
        [
          [0.1, -1.4],
          [0.17, -1.4],
          [0.19, -1.3],
          [0.16, -1.24],
          [0.16, -0.7],
          [0.2, -0.64],
          [0.2, -0.5],
          [0.15, -0.46],
        ],
        M.rubber,
      ),
      at(rod(0.13, 1.1, M.gloss), 0, 0),
      at(rod(0.2, 0.3, M.gloss), 0, 0.5),
      at(box(0.62, 0.4, 0.46, material, 0.05), 0.02, 0.82),
      at(box(0.36, 0.26, 0.3, M.gloss, 0.03), 0.46, 0.84),
      at(
        cut(roundRect(0.36, 0.3, 0.12), 0.1, M.gloss, { holes: [circle(0.08)] }).rotateX(PI / 2),
        -0.44,
        0.72,
      ),
      at(rod(0.1, 0.11, M.chrome), -0.44, 0.72),
    );
  return group(
    stand(turn(one(M.neon), 0, -0.5, 0), -0.55),
    stand(turn(one(M.gloss), 0, -0.5, 0), 0.65, -0.55),
  );
};
export const sensor = () =>
  turn(
    group(
      turn(
        group(
          lathe(
            [
              [0.0001, -1.0],
              [0.12, -0.99],
              [0.17, -0.94],
              [0.17, -0.5],
            ],
            M.steel,
          ),
          ...around(8, (a) =>
            at(
              turn(box(0.05, 0.2, 0.02, M.gloss, 0.01), 0, -a + PI / 2, 0),
              cos(a) * 0.166,
              -0.74,
              sin(a) * 0.166,
            ),
          ),
          at(thread(0.25, 0.42, M.steel), 0, -0.3),
          lathe(
            [
              [0.2, -0.1],
              [0.34, -0.09],
              [0.34, -0.04],
              [0.2, -0.03],
            ],
            M.copper,
          ),
          at(nut(0.38, 0.28, M.chrome), 0, 0.11),
          at(rod(0.2, 0.7, M.chrome), 0, 0.6),
          lathe(
            [
              [0.2, 0.92],
              [0.22, 0.95],
              [0.2, 1.05],
              [0.12, 1.1],
            ],
            M.rubber,
          ),
        ),
        0,
        0,
        -0.95,
      ),
      tube(
        [
          [0.88, 0.63, 0],
          [1.5, 1.05, 0.05],
          [2.1, 0.6, 0.1],
          [1.7, -0.35, 0.35],
          [0.8, -0.55, 0.6],
          [0.2, -0.3, 0.8],
        ],
        0.075,
        M.neon,
      ),
      at(turn(box(0.5, 0.26, 0.3, M.gloss, 0.05), 0.1, -0.6, 0.4), 0.02, -0.18, 0.88),
    ),
    0,
    0.15,
    0,
  );

// ---------- Cooling ----------
export const radiator = () => {
  const fins = printed(
    256,
    256,
    (g, w) => {
      g.fillStyle = '#8d9197';
      g.fillRect(0, 0, w, w);
      for (let i = 0; i < 16; i += 1) {
        g.fillStyle = i % 2 ? '#3a3d42' : '#c9ccd2';
        g.beginPath();
        g.moveTo(i * 16, 0);
        g.lineTo(i * 16 + 7, 0);
        g.lineTo(i * 16 + 15, w);
        g.lineTo(i * 16 + 8, w);
        g.fill();
      }
    },
    { metalness: 0.9, roughness: 0.4 },
  );
  fins.map.repeat.set(9, 1);
  const rows = 22;
  return turn(
    group(
      ...Array.from({ length: rows + 1 }, (_, i) =>
        at(box(2.4, 0.03, 0.2, M.steel, 0.01), 0, -0.82 + (i / rows) * 1.64),
      ),
      ...Array.from({ length: rows }, (_, i) =>
        at(plate(2.4, 0.062, fins), 0, -0.82 + ((i + 0.5) / rows) * 1.64, 0.085),
      ),
      at(box(2.4, 1.64, 0.08, M.gloss, 0.01), 0, 0, -0.02),
      ...[-1, 1].map((s) =>
        group(
          at(box(0.24, 1.84, 0.34, M.black, 0.09), s * 1.3, 0),
          at(
            turn(
              group(
                rod(0.13, 0.36, M.black),
                at(
                  lathe(
                    [
                      [0.13, 0.02],
                      [0.155, 0.02],
                      [0.155, 0.08],
                      [0.13, 0.08],
                    ],
                    M.black,
                  ),
                  0,
                  0.08,
                ),
              ),
              PI / 2,
            ),
            s * 1.3,
            s * 0.6,
            0.28,
          ),
        ),
      ),
      at(box(2.72, 0.08, 0.24, M.steel, 0.02), 0, 0.88),
      at(box(2.72, 0.08, 0.24, M.steel, 0.02), 0, -0.88),
      at(
        group(
          rod(0.14, 0.1, M.black),
          at(
            lathe(
              [
                [0.0001, 0.14],
                [0.2, 0.14],
                [0.22, 0.1],
                [0.22, 0.02],
                [0.0001, 0.02],
              ],
              M.neonMetal,
            ),
            0,
            0.02,
          ),
          at(box(0.52, 0.07, 0.1, M.neonMetal, 0.03), 0, 0.12),
        ),
        1.3,
        0.96,
      ),
    ),
    -0.06,
    0.42,
    0,
  );
};
export const waterPump = () =>
  turn(
    group(
      cut(
        (s) => {
          s.absarc(0, 0, 0.95, 0.3, PI * 1.75, false);
          s.quadraticCurveTo(1.0, -1.1, 1.35, -0.7);
          s.quadraticCurveTo(1.5, -0.1, 0.95, 0.3);
        },
        0.4,
        M.cast,
        { bevel: 0.06 },
      ),
      ...ringOf(6, 0.93, 0, () => group(disc(0.16, 0.44, M.cast), disc(0.07, 0.48, M.gloss)), 0.5),
      at(disc(0.42, 0.5, M.cast), 0, 0, 0.32),
      at(disc(0.2, 0.3, M.chrome), 0, 0, 0.62),
      at(
        group(
          cut(circle(0.72), 0.3, M.neonMetal, {
            bevel: 0.02,
            holes: around(4, (a) => circle(0.13, cos(a) * 0.42, sin(a) * 0.42)),
            segments: 96,
          }),
          ...[-0.09, 0, 0.09].map((z) =>
            at(
              turn(
                lathe(
                  [
                    [0.7, -0.02],
                    [0.755, -0.03],
                    [0.755, 0.03],
                    [0.7, 0.02],
                  ],
                  M.dark,
                ),
                PI / 2,
              ),
              0,
              0,
              z,
            ),
          ),
          at(disc(0.22, 0.36, M.turned), 0, 0, 0),
        ),
        0,
        0,
        0.78,
      ),
    ),
    0,
    0.6,
    0,
  );

// ---------- Clutch, fuel ----------
export const clutch = () => {
  const plateRing = turn(
    lathe(
      [
        [0.62, -0.05],
        [1.0, -0.05],
        [1.0, 0.05],
        [0.62, 0.05],
      ],
      M.friction,
    ),
    PI / 2,
  );
  const friction = group(
    plateRing,
    ...around(24, (a) =>
      turn(at(box(0.42, 0.018, 0.015, M.gloss, 0.004), cos(a) * 0.81, sin(a) * 0.81, 0.052), 0, 0, a + 0.12),
    ),
    ...ringOf(24, 0.68, 0.052, () => disc(0.018, 0.02, M.copper, 0.004)),
    cut(circle(0.64), 0.05, M.steel, {
      bevel: 0.01,
      holes: around(4, (a) => (p) => {
        const c = [cos(a) * 0.4, sin(a) * 0.4];
        p.absellipse(c[0], c[1], 0.17, 0.085, 0, TAU, false, a + PI / 2);
      }),
      segments: 96,
    }),
    ...around(4, (a) =>
      turn(
        at(turn(coil(0.07, 0.3, 7, 0.022, M.neonMetal), 0, 0, 0), cos(a) * 0.4, sin(a) * 0.4, 0.02),
        0,
        0,
        a,
      ),
    ),
    cut(circle(0.26), 0.12, M.dark, { holes: [gearOutline(20, 0.13, 0.155)] }),
    cut(circle(0.2), 0.3, M.turned, { holes: [gearOutline(20, 0.13, 0.155)] }),
  );
  const cover = group(
    cut(circle(1.1), 0.16, M.dark, { bevel: 0.03, holes: [circle(0.62)], segments: 128 }),
    ...around(18, (a) =>
      turn(at(box(0.44, 0.13, 0.03, M.gunmetal, 0.012), cos(a) * 0.46, sin(a) * 0.46, 0.09), 0, 0.12, a),
    ),
    ...ringOf(9, 1.0, 0.09, () => at(turn(nut(0.05, 0.05, M.chrome), PI / 2), 0, 0)),
  );
  return group(turn(at(cover, 0.75, 0.1, -0.7), 0, 0.25, 0), turn(friction, -0.08, 0.3, 0.1));
};
export const cvBoot = () => {
  const folds = [];
  for (let i = 0; i < 6; i += 1) {
    const r = 0.42 + i * 0.09;
    folds.push([r + 0.16, 0.8 - i * 0.24], [r + 0.02, 0.7 - i * 0.24]);
  }
  return turn(
    group(
      lathe(
        [[0.3, 1.1], [0.36, 1.1], [0.36, 0.9], ...folds, [1.0, -0.75], [1.0, -1.0], [0.94, -1.0]],
        M.rubber,
        { bevel: 0.03 },
      ),
      lathe(
        [
          [0.365, 1.05],
          [0.385, 1.05],
          [0.385, 0.95],
          [0.365, 0.95],
        ],
        M.neonMetal,
      ),
      lathe(
        [
          [1.005, -0.82],
          [1.025, -0.82],
          [1.025, -0.92],
          [1.005, -0.92],
        ],
        M.neonMetal,
      ),
      at(rod(0.27, 1.0, M.chrome), 0, 1.1),
      at(thread(0.16, 0.3, M.steel), 0, 1.72),
    ),
    0,
    0,
    -0.5,
  );
};
export const fuelPump = () =>
  turn(
    group(
      rod(0.42, 1.5, M.chrome),
      at(rod(0.43, 0.3, M.gloss), 0, 0.8),
      at(rod(0.43, 0.24, M.gloss), 0, -0.82),
      at(rod(0.1, 0.4, M.gloss), 0.16, 1.1),
      at(box(0.3, 0.3, 0.24, M.neon, 0.04), -0.16, 1.05),
      at(rod(0.5, 0.22, M.charcoal), 0.12, -1.02),
      lathe(
        [
          [0.421, 0.3],
          [0.424, 0.3],
          [0.424, 0.18],
          [0.421, 0.18],
        ],
        M.neon,
        { bevel: 0 },
      ),
      tube(
        [
          [-0.16, 1.2, 0],
          [-0.2, 1.6, 0.1],
          [-0.7, 1.7, 0.3],
          [-1.0, 1.0, 0.5],
          [-0.95, 0.2, 0.6],
        ],
        0.035,
        M.neon,
      ),
      tube(
        [
          [-0.1, 1.2, 0.05],
          [-0.1, 1.7, 0.1],
          [-0.65, 1.85, 0.3],
          [-1.12, 1.0, 0.45],
          [-1.05, 0.2, 0.6],
        ],
        0.035,
        M.gloss,
      ),
    ),
    0,
    0.2,
    0.18,
  );
export const exhaustTip = () => {
  const tip = () =>
    group(
      lathe(
        [
          [0.36, -1.5],
          [0.4, -1.5],
          [0.4, -0.7],
          [0.62, -0.35],
          [0.66, 0.9],
          [0.7, 0.96],
          [0.66, 1.0],
          [0.58, 0.96],
          [0.56, 0.2],
          [0.34, -0.3],
          [0.34, -1.5],
        ],
        M.chrome,
        { bevel: 0.03 },
      ),
      lathe(
        [
          [0.5, 0.6],
          [0.52, 0.6],
          [0.52, 0.72],
          [0.5, 0.72],
        ],
        M.neonMetal,
      ),
      at(rod(0.5, 0.1, M.gloss), 0, -0.1),
      ...[-1.3, -1.05].map((y) =>
        lathe(
          [
            [0.402, y],
            [0.42, y],
            [0.42, y + 0.06],
            [0.402, y + 0.06],
          ],
          M.dark,
        ),
      ),
    );
  return group(turn(at(tip(), -0.72, 0, 0), 1.25, 0, 0), turn(at(tip(), 0.72, 0, 0), 1.25, 0, 0));
};

// ---------- Body ----------
export const mirror = () => {
  // A squared-off oval, wide and low, that shrinks towards the back.
  const oval = (w, h) =>
    Array.from({ length: 90 }, (_, i) => {
      const a = (i / 90) * TAU;
      const f = (v, r) => Math.sign(v) * Math.abs(v) ** 0.62 * r;
      return [f(cos(a), w), f(sin(a), h)];
    });
  const layers = [
    [1, 0.34],
    [1.03, 0.2],
    [1.02, 0],
    [0.97, -0.2],
    [0.86, -0.38],
    [0.66, -0.52],
    [0.36, -0.6],
    [0.02, -0.62],
  ];
  const curve = new THREE.CatmullRomCurve3(layers.map(([k, z]) => V3(k, z, 0)));
  const shell = sweep(
    oval(1.2, 0.72),
    (t) => {
      const p = curve.getPoint(1 - t);
      return { p: V3(0.12 * (1 - p.x), 0, p.y), x: V3(p.x, 0, 0), y: V3(0, p.x, 0) };
    },
    60,
    M.gloss,
    { caps: false },
  );
  const glass = at(
    cut(
      polygon(oval(1.08, 0.6)),
      0.02,
      new THREE.MeshPhysicalMaterial({ color: '#cfd6dc', metalness: 1, roughness: 0.03 }),
      { bevel: 0.004 },
    ),
    0,
    0,
    0.26,
  );
  const inner = at(cut(polygon(oval(1.16, 0.68)), 0.06, M.black, { bevel: 0.01 }), 0, 0, 0.21);
  const lamp = tube(
    Array.from({ length: 40 }, (_, i) => {
      const t = i / 39;
      const a = PI * (0.98 + t * 0.36);
      const f = (v, r) => Math.sign(v) * Math.abs(v) ** 0.62 * r;
      return [f(cos(a), 1.235), f(sin(a), 0.75) * 0.5 - 0.05, 0.22 - t * 0.2];
    }),
    0.034,
    M.light,
  );
  return group(
    shell,
    inner,
    glass,
    lamp,
    at(turn(box(0.66, 0.24, 0.34, M.black, 0.1), 0, 0, -0.42), 1.12, -0.66, -0.08),
    at(turn(box(0.14, 0.8, 0.8, M.black, 0.06), 0, 0, 0.08), 1.5, -0.86, -0.08),
  );
};
export const wipers = () => {
  const blade = (length, trim) => {
    const along = (t) => ({
      p: V3((t - 0.5) * length, 0.22 * (1 - (2 * t - 1) ** 2), 0),
      x: V3(0, 1, 0),
      y: V3(0, 0, 1),
    });
    return group(
      sweep(
        [
          [0.0, -0.09],
          [0.1, -0.02],
          [0.17, 0.05],
          [0.0, 0.09],
        ],
        along,
        60,
        M.black,
      ),
      sweep(
        [
          [-0.12, -0.012],
          [0, -0.03],
          [0, 0.03],
          [-0.12, 0.012],
        ],
        along,
        60,
        M.rubber,
      ),
      at(box(0.62, 0.17, 0.26, M.gloss, 0.05), 0, 0.3, 0),
      at(box(0.24, 0.05, 0.27, trim, 0.02), 0, 0.37, 0),
    );
  };
  return group(
    at(turn(blade(4.2, M.neon), -0.1, 0, 0.5), 0, 0.2, 0),
    at(turn(blade(3.4, M.neon), -0.1, 0, 0.5), 0.75, -0.25, 0.7),
  );
};
/** The plan of a bumper: nearly straight across the front, then round the corners. */
const arcPath = (width, depth) => (t) => {
  const s = t * 2 - 1;
  const at2 = (v) => {
    const a = Math.abs(v);
    return [
      Math.sign(v) * width * Math.sin((a * PI) / 2) ** 0.8,
      -depth * (0.12 * a * a + 0.88 * Math.max(0, (a - 0.45) / 0.55) ** 2.2),
    ];
  };
  const [x, z] = at2(s);
  const [x1, z1] = at2(Math.min(1, s + 0.01));
  const [x0, z0] = at2(Math.max(-1, s - 0.01));
  const along = V3(x1 - x0, 0, z1 - z0).normalize();
  return { p: V3(x, 0, z), x: V3(-along.z, 0, along.x), y: V3(0, 1, 0) };
};
export const bumper = (lipOnly = false) => {
  const skin = smooth(
    [
      [0, 0.55],
      [0.12, 0.42],
      [0.2, 0.14],
      [0.17, -0.18],
      [0.25, -0.46],
      [0.08, -0.56],
      [-0.06, -0.48],
      [0.05, -0.15],
      [0.04, 0.2],
      [-0.06, 0.5],
    ],
    80,
  );
  const opening = (x, y, w, h, z, bars) =>
    at(
      group(
        cut(
          (s) => {
            s.moveTo(-w * 0.86, -h);
            s.lineTo(w * 0.86, -h);
            s.lineTo(w, h * 0.7);
            s.lineTo(w * 0.96, h);
            s.lineTo(-w * 0.96, h);
            s.lineTo(-w, h * 0.7);
          },
          0.08,
          M.matt,
          { bevel: 0.03 },
        ),
        ...Array.from({ length: bars }, (_, i) =>
          at(
            box(w * 1.66, 0.022, 0.04, M.dark, 0.008),
            0,
            -h * 0.66 + (i / Math.max(1, bars - 1)) * h * 1.3,
            0.05,
          ),
        ),
      ),
      x,
      y,
      z,
    );
  const lip = (y, reach) =>
    sweep(
      smooth(
        [
          [-0.05, -0.03],
          [reach, -0.025],
          [reach + 0.02, 0.01],
          [-0.05, 0.03],
        ],
        30,
      ),
      (t) => {
        const f = arcPath(2.02, 1.12)(t);
        f.p.y = y;
        return f;
      },
      120,
      M.neonMetal,
    );
  if (lipOnly)
    return group(
      sweep(
        smooth(
          [
            [-0.1, 0.2],
            [0.02, 0.17],
            [0.12, 0.02],
            [0.4, -0.08],
            [0.42, -0.13],
            [0.0, -0.12],
            [-0.12, 0.05],
          ],
          60,
        ),
        arcPath(2.0, 1.1),
        120,
        M.gloss,
      ),
      sweep(
        smooth(
          [
            [0.38, -0.09],
            [0.45, -0.085],
            [0.45, -0.135],
            [0.38, -0.14],
          ],
          24,
        ),
        arcPath(2.0, 1.1),
        120,
        M.neonMetal,
      ),
      ...[-1.1, 1.1].map((x) =>
        at(
          turn(
            cut(
              polygon([
                [-0.16, -0.1],
                [0.24, -0.1],
                [0.06, 0.22],
                [-0.16, 0.18],
              ]),
              0.03,
              M.gloss,
            ),
            0,
            PI / 2,
            0,
          ),
          x,
          0,
          0.2,
        ),
      ),
    );
  return group(
    sweep(skin, arcPath(2.0, 1.1), 120, M.gunmetal),
    opening(0, -0.2, 0.86, 0.2, 0.17, 4),
    ...[-1, 1].map((s) => {
      const o = opening(0, 0, 0.26, 0.15, 0, 2);
      return at(turn(o, 0, s * 0.3, 0), s * 1.36, -0.2, 0.17);
    }),
    at(cut(roundRect(0.7, 0.18, 0.03), 0.03, M.matt), 0, 0.2, 0.19),
    lip(-0.6, 0.26),
  );
};
export const lip = () => bumper(true);
export const spoiler = (finish = 'gloss') => {
  const wing = smooth(
    [
      [0.5, 0.02],
      [0.3, 0.09],
      [0, 0.11],
      [-0.35, 0.06],
      [-0.6, 0.0],
      [-0.3, -0.01],
      [0.1, -0.02],
    ],
    60,
  );
  const path = (t) => {
    const s = 2 * t - 1;
    return {
      p: V3(s * 2.1, 0.16 * (1 - s ** 4), -0.24 * s * s),
      x: V3(0, 0.12, 1).normalize(),
      y: V3(0, 1, -0.12).normalize(),
    };
  };
  const end = (s) =>
    at(
      turn(
        cut(
          (q) => {
            q.moveTo(-0.62, -0.42);
            q.lineTo(0.5, -0.42);
            q.lineTo(0.62, 0.2);
            q.lineTo(-0.7, 0.26);
          },
          0.05,
          M.neonMetal,
          { bevel: 0.015 },
        ),
        0,
        PI / 2,
        0,
      ),
      s * 2.12,
      0.02,
      -0.22,
    );
  const leg = (s) =>
    at(
      turn(
        cut(
          (q) => {
            q.moveTo(-0.3, -0.6);
            q.lineTo(0.34, -0.6);
            q.lineTo(0.16, 0.12);
            q.lineTo(-0.12, 0.12);
          },
          0.09,
          M.gloss,
        ),
        0,
        PI / 2,
        0,
      ),
      s * 0.95,
      -0.06,
      0.02,
    );
  return turn(group(sweep(wing, path, 80, M[finish]), end(-1), end(1), leg(-1), leg(1)), 0.12, 0.35, 0);
};
export const visors = (edge = 'neonMetal') => {
  const tint = new THREE.MeshPhysicalMaterial({
    color: '#0b0d0f',
    roughness: 0.04,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  });
  const strip = (length, bow) =>
    group(
      sweep(
        smooth(
          [
            [0, 0.24],
            [0.13, 0.2],
            [0.24, 0.02],
            [0.26, -0.2],
            [0.235, -0.2],
            [0.21, 0.0],
            [0.11, 0.16],
            [0, 0.2],
          ],
          60,
        ),
        (t) => {
          const s = t * 2 - 1;
          const taper = 1 - (0.55 * Math.max(0, Math.abs(s) - 0.55)) / 0.45;
          return { p: V3(s * length, bow * (1 - s * s), 0), x: V3(0, 0, taper), y: V3(0, taper, 0) };
        },
        80,
        tint,
      ),
      sweep(
        [
          [0.265, -0.2],
          [0.265, -0.16],
          [0.235, -0.16],
          [0.235, -0.2],
        ],
        (t) => {
          const s = t * 1.84 - 0.92;
          const taper = 1 - (0.55 * Math.max(0, Math.abs(s) - 0.55)) / 0.45;
          return { p: V3(s * length, bow * (1 - s * s), 0), x: V3(0, 0, taper), y: V3(0, taper, 0) };
        },
        80,
        M[edge],
      ),
    );
  return group(
    stand(turn(strip(2.1, 0.5), -0.3, 0.12, 0), 0, -0.8),
    stand(turn(strip(1.8, 0.42), -0.3, 0.12, 0), 0.25, 0.5),
  );
};
export const wrapRoll = (film, second = 'carbon') => {
  const satin = film
    ? M[film]
    : new THREE.MeshPhysicalMaterial({
        color: '#1b1d20',
        roughness: 0.34,
        clearcoat: 0.5,
        clearcoatRoughness: 0.34,
      });
  const roll = (r, l, film) =>
    group(
      turn(rod(r, l, film, 0.01), 0, 0, PI / 2),
      ...[-1, 1].map((s) =>
        at(
          turn(
            lathe(
              [
                [r * 0.42, -0.01],
                [r * 0.52, -0.01],
                [r * 0.52, 0.01],
                [r * 0.42, 0.01],
              ],
              M.paper,
            ),
            0,
            0,
            PI / 2,
          ),
          (s * l) / 2,
          0,
          0,
        ),
      ),
      turn(rod(r * 0.43, l + 0.02, M.gloss, 0.004), 0, 0, PI / 2),
    );
  const sheet = sweep(
    [
      [-1.35, 0],
      [1.35, 0],
      [1.35, 0.012],
      [-1.35, 0.012],
    ],
    (t) => {
      const d = t * 2.6;
      const lift = 0.36 * Math.exp(-((d - 2.2) ** 2) * 4) + 0.02;
      return { p: V3(0, lift + (d > 2.2 ? 0 : 0), d * 0.92), x: V3(1, 0, 0), y: V3(0, 1, 0) };
    },
    90,
    satin,
  );
  return turn(
    group(
      at(roll(0.42, 2.7, satin), 0, 0.42, 0),
      at(sheet, 0, 0, 0.0),
      at(roll(0.34, 2.6, M[second]), 0.1, 0.34, -0.78),
      at(roll(0.3, 2.5, M.neonMetal), -0.05, 0.95, -0.4),
    ),
    0,
    0.5,
    0,
  );
};

// ---------- Turned parts ----------
export const spacers = (rusty = false) => {
  const one = (face, lip) =>
    group(
      cut(circle(1), 0.22, face, {
        bevel: 0.025,
        holes: [circle(0.36), ...around(5, (a) => circle(0.085, cos(a) * 0.66, sin(a) * 0.66))],
        segments: 128,
      }),
      turn(
        lathe(
          [
            [0.36, 0.0],
            [0.42, 0.0],
            [0.42, 0.24],
            [0.38, 0.27],
            [0.36, 0.27],
          ],
          lip,
        ),
        PI / 2,
      ),
    );
  return group(
    turn(one(rusty ? M.rust : faceMaterial(1), rusty ? M.rust : M.neonMetal), -0.1, 0.3, 0.2),
    at(
      turn(one(rusty ? M.rust : faceMaterial(1), rusty ? M.rust : M.neonMetal), -0.1, 0.5, 0),
      0.95,
      0,
      -0.7,
    ),
  );
};
export const gearKnob = () => {
  const dial = printed(512, 512, (g, w) => {
    g.fillStyle = '#0a0b0c';
    g.fillRect(0, 0, w, w);
    g.strokeStyle = '#f2f4f5';
    g.lineWidth = 12;
    g.beginPath();
    for (const x of [156, 256, 356]) {
      g.moveTo(x, 170);
      g.lineTo(x, 342);
    }
    g.moveTo(156, 256);
    g.lineTo(356, 256);
    g.stroke();
    [
      ['1', 156, 140],
      ['2', 156, 410],
      ['3', 256, 140],
      ['4', 256, 410],
      ['5', 356, 140],
      ['R', 356, 410],
    ].forEach(([t, x, y]) =>
      words(g, t, x, y, '800 62px Saira', t === 'R' ? '#90f20d' : '#f2f4f5', 'center'),
    );
  });
  return turn(
    group(
      lathe(
        [
          [0.0001, 1.0],
          [0.36, 1.0],
          [0.58, 0.92],
          [0.68, 0.66],
          [0.6, 0.36],
          [0.4, 0.05],
          [0.34, -0.3],
          [0.36, -0.52],
          [0.0001, -0.52],
        ],
        M.turned,
        { bevel: 0.07 },
      ),
      at(turn(mesh(new THREE.CircleGeometry(0.33, 80), dial), -PI / 2), 0, 1.002, 0),
      lathe(
        [
          [0.345, -0.22],
          [0.37, -0.24],
          [0.37, -0.32],
          [0.35, -0.34],
        ],
        M.neonMetal,
      ),
      at(rod(0.1, 0.9, M.chrome), 0, -0.9),
      lathe(
        [
          [0.16, -0.75],
          [0.3, -0.86],
          [0.24, -0.98],
          [0.46, -1.1],
          [0.4, -1.22],
          [0.72, -1.36],
          [0.9, -1.5],
          [0.0001, -1.5],
        ],
        M.leather,
        { bevel: 0.05 },
      ),
    ),
    0.32,
    0.3,
    -0.1,
  );
};
export const bush = (rusty = false) => {
  const metal = rusty ? M.rust : M.brass;
  const sleeve = () =>
    lathe(
      [
        [0.42, -0.8],
        [0.7, -0.8],
        [0.7, 0.62],
        [0.95, 0.62],
        [0.95, 0.8],
        [0.42, 0.8],
        [0.42, -0.8],
      ],
      metal,
      { bevel: 0.03 },
    );
  return group(sleeve(), at(turn(sleeve(), 0, 0, 1.32), 2.0, -0.08, 0.35));
};
export const drum = (rusty = false) => {
  const metal = rusty ? M.rust : M.turned;
  return turn(
    group(
      turn(
        lathe(
          [
            [0.34, 0.3],
            [0.94, 0.3],
            [1.0, 0.24],
            [1.0, -0.42],
            [1.06, -0.44],
            [1.06, -0.54],
            [0.88, -0.54],
            [0.88, 0.16],
            [0.34, 0.16],
          ],
          metal,
          { bevel: 0.02 },
        ),
        -PI / 2,
        0,
        0,
      ),
      ...ringOf(5, 0.6, -0.31, () => disc(0.06, 0.02, M.gloss, 0.004)),
      !rusty &&
        turn(
          lathe(
            [
              [1.002, -0.2],
              [1.006, -0.2],
              [1.006, -0.12],
              [1.002, -0.12],
            ],
            M.neonMetal,
            { bevel: 0 },
          ),
          -PI / 2,
          0,
          0,
        ),
    ),
    0,
    0.55,
    0,
  );
};
export const pulley = (rusty = false) => {
  const metal = rusty ? M.rust : M.turned;
  const grooves = Array.from({ length: 6 }, (_, i) => [
    [1.0, 0.27 - i * 0.09],
    [0.93, 0.225 - i * 0.09],
  ]).flat();
  return turn(
    group(
      turn(
        lathe(
          [[0.62, 0.3], [0.96, 0.3], ...grooves, [1.0, -0.27], [0.96, -0.3], [0.62, -0.3], [0.62, 0.3]],
          metal,
          { bevel: 0.006 },
        ),
        PI / 2,
      ),
      cut(circle(0.66), 0.14, rusty ? M.rust : faceMaterial(0.7), {
        holes: around(3, (a) => sector(0.32, 0.54, a, a + 1.5)),
        segments: 80,
      }),
      disc(0.24, 0.5, rusty ? M.rust : M.neonMetal),
      at(turn(nut(0.13, 0.08, rusty ? M.rust : M.chrome), PI / 2), 0, 0, 0.28),
    ),
    0,
    0.5,
    0,
  );
};
/** The lathe at work: a shaft in the chuck, the tool touching it and swarf coming off. */
export const latheScene = () => {
  const along = (node) => turn(node, 0, 0, PI / 2);
  const jaw = (a) => {
    const g = group(
      at(box(0.5, 0.42, 0.34, M.steel, 0.02), 0, 0.72, 0),
      at(box(0.3, 0.3, 0.32, M.steel, 0.02), 0.2, 0.44, 0),
    );
    return turn(at(g, 0.45), a, 0, 0);
  };
  const swarf = Array.from({ length: 3 }, (_, i) =>
    tube(
      Array.from({ length: 70 }, (_, k) => {
        const t = k / 69;
        const r = 0.05 + 0.04 * t;
        return [
          1.62 + i * 0.05 + 0.5 * t * (i - 0.6),
          0.02 - t * (0.55 + i * 0.16) + sin(k * 0.9) * r,
          0.62 + t * 0.35 + cos(k * 0.9) * r,
        ];
      }),
      0.011,
      M.chrome,
      { segments: 300 },
    ),
  );
  return group(
    along(
      lathe(
        [
          [0.0001, 0.95],
          [1.12, 0.95],
          [1.2, 0.88],
          [1.2, -0.2],
          [1.12, -0.28],
          [0.3, -0.28],
          [0.3, -0.1],
        ],
        M.turned,
      ),
    ),
    ...[0.2, 0.2 + TAU / 3, 0.2 + (2 * TAU) / 3].map(jaw),
    along(
      lathe(
        [
          [0.0001, 0.2],
          [0.44, 0.2],
          [0.44, -1.55],
          [0.4, -1.62],
          [0.33, -1.64],
          [0.33, -2.5],
          [0.24, -2.56],
          [0.24, -3.1],
          [0.2, -3.16],
          [0.0001, -3.16],
        ],
        M.turned,
        { bevel: 0.015 },
      ),
    ),
    at(
      group(
        at(box(0.3, 0.24, 1.7, M.neonMetal, 0.03), 0, 0, 0.98),
        at(
          turn(
            cut(
              polygon([
                [-0.14, -0.11],
                [0.14, -0.11],
                [0.02, 0.14],
              ]),
              0.09,
              M.brass,
              { bevel: 0.012 },
            ),
            -PI / 2,
          ),
          0,
          0.12,
          0.12,
        ),
        at(rod(0.04, 0.06, M.gloss), 0, 0.16, 0.16),
      ),
      1.66,
      -0.05,
      0.36,
    ),
    ...swarf,
  );
};
export const wrenches = () => {
  const one = (l, material = M.chrome) =>
    group(
      cut(
        (s) => {
          const a = 0.62;
          s.absarc(0, l, 0.36, PI / 2 + a, PI / 2 - a + TAU * 0.999 - 0, false);
        },
        0.01,
        M.gloss,
      ),
      cut(
        (s) => {
          const c = V3(0, l, 0);
          const o = 0.6;
          s.moveTo(-0.13, 0);
          s.lineTo(-0.1, l - 0.4);
          s.quadraticCurveTo(-0.4, l - 0.25, -0.38, l + 0.05);
          s.lineTo(-0.3, l + 0.34);
          s.lineTo(-0.16, l + 0.38);
          s.lineTo(-0.18, l + 0.06);
          s.quadraticCurveTo(0, l - 0.1, 0.18, l + 0.06);
          s.lineTo(0.2, l + 0.38);
          s.lineTo(0.34, l + 0.3);
          s.quadraticCurveTo(0.44, l - 0.2, 0.1, l - 0.4);
          s.lineTo(0.13, 0);
          void c;
          void o;
        },
        0.13,
        material,
        { bevel: 0.03 },
      ),
      at(cut(circle(0.3), 0.15, material, { bevel: 0.03, holes: [hexagon(0.17)] }), 0, -0.16),
    );
  return group(
    ...[1.5, 1.75, 2.0, 2.25, 2.5]
      .map((l, i) =>
        at(
          turn(size(one(l, i === 2 ? M.neonMetal : M.chrome), 0.86 + i * 0.05), -0.12, 0, 0),
          (i - 2) * 0.86,
          0,
          0,
        ),
      )
      .map((node) => ((node.children[0].visible = false), node)),
  );
};

// ---------- Lighting ----------
export const ledBulbs = () => {
  const one = (ring) =>
    group(
      ...Array.from({ length: 9 }, (_, i) =>
        at(
          lathe(
            [
              [0.0001, 0],
              [0.36, 0],
              [0.36, 0.035],
              [0.0001, 0.035],
            ],
            M.dark,
          ),
          0,
          -1.1 + i * 0.075,
        ),
      ),
      at(rod(0.22, 0.75, M.dark), 0, -0.8),
      at(rod(0.37, 0.12, M.gloss), 0, -1.16),
      lathe(
        [
          [0.2, -0.4],
          [0.5, -0.38],
          [0.52, -0.33],
          [0.5, -0.3],
          [0.2, -0.28],
        ],
        M.chrome,
      ),
      ...around(3, (a) =>
        at(turn(box(0.16, 0.05, 0.2, M.chrome, 0.015), 0, -a, 0), cos(a) * 0.52, -0.34, sin(a) * 0.52),
      ),
      lathe(
        [
          [0.2, -0.22],
          [0.3, -0.22],
          [0.3, -0.12],
          [0.2, -0.1],
        ],
        ring,
      ),
      at(rod(0.14, 0.4, M.chrome), 0, 0),
      at(box(0.24, 1.0, 0.09, M.steel, 0.03), 0, 0.6),
      ...[1, -1].map((s) => at(box(0.15, 0.44, 0.02, M.white, 0.008), 0, 0.72, s * 0.048)),
      at(box(0.2, 0.08, 0.1, M.copper, 0.02), 0, 0.38),
    );
  return group(
    stand(turn(one(M.neonMetal), 0, 0.3, 0), -0.7),
    stand(turn(one(M.neonMetal), 0, -0.35, -1.42), 0.75, 0.55),
  );
};
export const fogLamps = () => {
  const lens = () =>
    new THREE.MeshPhysicalMaterial({
      color: '#dfe8ef',
      roughness: 0.02,
      metalness: 0.2,
      clearcoat: 1,
      transparent: true,
      opacity: 0.42,
      envMapIntensity: 3,
    });
  const one = () =>
    group(
      turn(
        group(
          lathe(
            [
              [0.0001, -0.6],
              [0.5, -0.6],
              [0.8, -0.2],
              [0.98, 0.1],
              [1.0, 0.24],
              [0.94, 0.28],
              [0.86, 0.2],
              [0.6, -0.1],
              [0.0001, -0.12],
            ],
            M.gloss,
            { bevel: 0.02 },
          ),
          lathe(
            [
              [0.86, 0.2],
              [0.88, 0.24],
              [0.8, 0.24],
              [0.72, 0.08],
              [0.5, 0.0],
            ],
            M.chrome,
          ),
          lathe(
            [
              [0.76, 0.16],
              [0.79, 0.19],
              [0.76, 0.22],
              [0.73, 0.19],
            ],
            M.light,
            { bevel: 0 },
          ),
          size(ball(0.48, lens()), 1, 0.62, 1).translateY(0.02),
          at(rod(0.42, 0.02, M.white), 0, -0.06),
          ...around(12, (a) =>
            at(turn(box(0.12, 0.3, 0.02, M.gloss, 0.006), 0, -a, 0), cos(a) * 0.6, -0.42, sin(a) * 0.6),
          ),
        ),
        PI / 2,
      ),
    );
  return group(stand(turn(one(), 0, 0.42, 0), -0.6, 0.2), stand(turn(one(), 0, 0.42, 0), 1.25, -0.6));
};
export const ambientKit = () => {
  const loop = Array.from({ length: 200 }, (_, i) => {
    const t = i / 199;
    const a = t * TAU * 3.2;
    const r = 0.95 - t * 0.16;
    return [cos(a) * r, 0.06 + t * 0.34, sin(a) * r];
  });
  return group(
    tube([...loop, [1.35, 0.3, 0.5], [1.8, 0.06, 0.75]], 0.042, M.light, { segments: 600 }),
    at(turn(box(0.7, 0.2, 0.5, M.gloss, 0.05), 0, -0.4, 0), 2.05, 0.1, 0.85),
    at(turn(plate(0.4, 0.05, M.light), -PI / 2, 0, -0.4), 2.05, 0.202, 0.85),
    at(rod(0.12, 0.06, M.chrome), 0, 0.03, 0),
  );
};
export const drl = () => {
  const strip = (l) => {
    const f = (t) => {
      const s = t * 2 - 1;
      return {
        p: V3(s * l, 0.32 * (1 - s * s) + 0.12 * s, 0.3 * (1 - s * s)),
        x: V3(0, 0, 1),
        y: V3(0, 1, 0),
      };
    };
    return group(
      sweep(roundLoop(0.17, 0.13), f, 90, M.gloss),
      sweep(
        roundLoop(0.05, 0.08).map(([a, b]) => [a + 0.16, b]),
        f,
        90,
        M.light,
      ),
    );
  };
  return group(
    stand(turn(strip(2.0), -0.35, 0.12, 0), 0, -0.75),
    stand(turn(strip(2.0), -0.35, 0.12, 0), 0.15, 0.55),
  );
};
export function roundLoop(w, h) {
  return smooth(
    [
      [-w, -h],
      [0, -h * 1.05],
      [w, -h],
      [w * 1.05, 0],
      [w, h],
      [0, h * 1.05],
      [-w, h],
      [-w * 1.05, 0],
    ],
    40,
  );
}

// ---------- Interior ----------
const cushion = (w, h, d, material, r = 0.16) => box(w, h, d, material, r);
export function seat({ trim = M.neon } = {}) {
  const piping = (points) => tube(points, 0.016, trim, { tension: 0.35 });
  const back = group(
    cushion(1.0, 1.9, 0.34, M.leather),
    ...Array.from({ length: 5 }, (_, i) =>
      at(cushion(0.82, 0.3, 0.2, M.leather, 0.09), 0, -0.62 + i * 0.31, 0.14),
    ),
    ...[-1, 1].map((s) => {
      const spine = new THREE.CatmullRomCurve3(
        [
          [0.5, -0.98, 0.0],
          [0.62, -0.72, 0.18],
          [0.68, -0.25, 0.27],
          [0.66, 0.2, 0.22],
          [0.66, 0.55, 0.14],
          [0.58, 0.88, 0.05],
          [0.36, 1.03, -0.02],
        ].map(([x, y, z]) => V3(s * x, y, z)),
      );
      return sweep(
        roundLoop(0.17, 0.27),
        (t) => {
          const p = spine.getPoint(t);
          const k = 0.32 + 0.68 * Math.min(1, sin(t * PI) * 2.2);
          return { p, x: V3(s * k, 0, -0.3 * k), y: V3(s * 0.3 * k, 0, k) };
        },
        80,
        M.leather,
      );
    }),
    ...[-1, 1].map((s) =>
      piping([
        [s * 0.44, -0.8, 0.27],
        [s * 0.45, 0, 0.28],
        [s * 0.45, 0.62, 0.27],
        [s * 0.36, 0.9, 0.2],
      ]),
    ),
    at(cushion(0.72, 0.46, 0.3, M.leather, 0.14), 0, 1.36, 0.04),
    ...[-0.17, 0.17].map((x) => at(rod(0.025, 0.4, M.chrome), x, 1.08, 0.02)),
    at(cushion(0.98, 1.9, 0.2, M.gloss, 0.1), 0, 0, -0.16),
  );
  const base = group(
    cushion(1.02, 0.34, 1.3, M.leather),
    ...Array.from({ length: 4 }, (_, i) =>
      at(cushion(0.82, 0.2, 0.3, M.leather, 0.09), 0, 0.12, -0.42 + i * 0.31),
    ),
    ...[-1, 1].map((s) => {
      const spine = new THREE.CatmullRomCurve3(
        [
          [0.55, 0.0, -0.66],
          [0.62, 0.12, -0.3],
          [0.64, 0.15, 0.1],
          [0.62, 0.1, 0.48],
          [0.5, -0.03, 0.72],
        ].map(([x, y, z]) => V3(s * x, y, z)),
      );
      return sweep(
        roundLoop(0.18, 0.22),
        (t) => {
          const k = 0.4 + 0.6 * Math.min(1, sin(t * PI) * 2.4);
          return { p: spine.getPoint(t), x: V3(s * k, 0.2 * k, 0), y: V3(s * -0.3 * k, k, 0) };
        },
        70,
        M.leather,
      );
    }),
    ...[-1, 1].map((s) =>
      piping([
        [s * 0.44, 0.24, -0.5],
        [s * 0.45, 0.25, 0.1],
        [s * 0.45, 0.22, 0.52],
        [s * 0.42, 0.06, 0.66],
      ]),
    ),
    ...[-1, 1].map((s) => at(box(0.06, 0.07, 1.5, M.steel, 0.015), s * 0.42, -0.4, 0)),
    at(box(0.86, 0.24, 0.9, M.gloss, 0.06), 0, -0.26, -0.05),
  );
  return group(at(turn(back, -0.24, 0, 0), 0, 1.22, -0.72), base);
}
export const seats = (trim = 'neon') =>
  group(
    turn(seat({ trim: M[trim] }), 0, 0.42, 0),
    at(turn(seat({ trim: M[trim] }), 0, 0.42, 0), 1.75, 0, -1.0),
  );
export const oneSeat = (trim = 'neon') => turn(seat({ trim: M[trim] }), 0, 0.3, 0);
export function steeringWheel(mark = M.neon, grip = M.leather) {
  const rim = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * TAU;
    const y = Math.max(sin(a) * 1.12, -0.88 - 0.03 * Math.abs(cos(a)));
    return [cos(a) * 1.12, y, 0];
  });
  const spoke = (points) => cut(polygon(points), 0.1, M.gunmetal, { bevel: 0.025 });
  return turn(
    group(
      tube(rim, 0.115, grip, { closed: true, tension: 0.5 }),
      turn(mesh(new THREE.TorusGeometry(1.12, 0.121, 28, 16, 0.11), mark), 0, 0, PI / 2 - 0.055),
      ...[-1, 1].map((s) =>
        spoke(
          [
            [s * 0.28, 0.2],
            [s * 1.06, 0.16],
            [s * 1.08, -0.06],
            [s * 0.3, -0.16],
          ]
            .slice(0)
            .sort(() => 0),
        ),
      ),
      spoke([
        [-0.2, -0.2],
        [-0.13, -0.9],
        [0.13, -0.9],
        [0.2, -0.2],
      ]),
      at(size(ball(0.42, M.leather), 1.02, 0.88, 0.42), 0, 0, 0.04),
      at(disc(0.13, 0.03, M.chrome, 0.01), 0, 0.02, 0.21),
      ...[-1, 1].map((s) =>
        at(
          group(
            box(0.26, 0.17, 0.05, M.gloss, 0.03),
            at(box(0.07, 0.07, 0.03, M.dark, 0.012), -0.06, 0, 0.03),
            at(box(0.07, 0.07, 0.03, M.dark, 0.012), 0.06, 0, 0.03),
          ),
          s * 0.68,
          0.06,
          0.08,
        ),
      ),
      at(rod(0.2, 0.5, M.gloss), 0, 0, -0.3).rotateX(PI / 2),
    ),
    -0.32,
    0,
    0,
  );
}
const mapScreen = () =>
  screenMaterial(1600, 900, (g, w, h) => {
    g.fillStyle = '#07090a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1b2024';
    g.lineWidth = 16;
    g.lineCap = 'round';
    for (const [a, b, c, d] of [
      [0, 260, 1000, 60],
      [80, 900, 620, 0],
      [0, 640, 1000, 760],
      [420, 900, 1000, 330],
      [0, 440, 700, 900],
      [760, 900, 860, 0],
    ]) {
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(c, d);
      g.stroke();
    }
    g.strokeStyle = '#90f20d';
    g.lineWidth = 20;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(180, 820);
    g.lineTo(330, 540);
    g.lineTo(600, 580);
    g.lineTo(700, 330);
    g.lineTo(860, 130);
    g.stroke();
    g.fillStyle = '#f2f4f5';
    g.beginPath();
    g.arc(330, 540, 24, 0, TAU);
    g.fill();
    g.fillStyle = '#101315';
    g.fillRect(1000, 0, 600, h);
    words(g, '9:41', 1080, 210, '800 150px Saira', '#f2f4f5');
    words(g, 'Now playing', 1080, 330, '600 44px Saira', '#9ba3ab');
    g.fillStyle = '#1a1d21';
    for (const y of [400, 640]) {
      g.beginPath();
      g.roundRect(1080, y, 200, 190, 28);
      g.roundRect(1320, y, 200, 190, 28);
      g.fill();
    }
    g.fillStyle = '#90f20d';
    g.beginPath();
    g.moveTo(1150, 440);
    g.lineTo(1150, 550);
    g.lineTo(1235, 495);
    g.fill();
    g.strokeStyle = '#f2f4f5';
    g.lineWidth = 10;
    g.beginPath();
    g.arc(1420, 495, 44, 0, TAU);
    g.moveTo(1146, 700);
    g.lineTo(1146, 770);
    g.moveTo(1180, 680);
    g.lineTo(1180, 790);
    g.moveTo(1214, 710);
    g.lineTo(1214, 760);
    g.stroke();
    g.strokeRect(1376, 700, 88, 70);
  });
export const headUnit = () =>
  turn(
    group(
      box(2.9, 1.76, 0.12, M.gloss, 0.055),
      at(plate(2.68, 1.5, mapScreen()), 0, 0.02, 0.062),
      at(box(2.2, 1.2, 0.5, M.dark, 0.03), 0, -0.02, -0.3),
    ),
    -0.12,
    0.42,
    0,
  );
/** The driver's seat view. With `lit` false: the same cabin before the light and the screen went in. */
export const cockpit = (lit = true) => {
  const dash = sweep(
    smooth(
      [
        [0.7, 0.42],
        [0.2, 0.62],
        [-0.8, 0.66],
        [-1.0, 0.0],
        [-0.4, -0.5],
        [0.4, -0.45],
        [0.55, 0.0],
      ],
      70,
    ),
    (t) => {
      const s = t * 2 - 1;
      return { p: V3(s * 4.2, 0, -0.5 * s * s), x: V3(0, 0, 1), y: V3(0, 1, 0) };
    },
    60,
    M.leather,
  );
  const light = tube(
    Array.from({ length: 30 }, (_, i) => {
      const s = (i / 29) * 2 - 1;
      return [s * 4.1, 0.06, 0.6 - 0.5 * s * s];
    }),
    0.022,
    lit ? M.light : M.black,
  );
  const vent = (x) =>
    at(
      group(
        cut(roundRect(0.9, 0.3, 0.13), 0.12, M.gunmetal, { holes: [roundRect(0.8, 0.2, 0.09)] }),
        ...[-0.05, 0.04].map((y) => at(box(0.8, 0.02, 0.1, M.gloss, 0.006), 0, y, -0.01)),
      ),
      x,
      0.27,
      0.62,
    );
  return group(
    at(dash, 0, 0.5, -1.7),
    at(light, 0, 0.5, -1.62),
    at(group(vent(1.9)), 0, 0.5, -1.72),
    at(
      turn(
        size(
          group(box(2.9, 1.7, 0.1, M.gloss, 0.05), lit && at(plate(2.7, 1.5, mapScreen()), 0, 0, 0.052)),
          0.62,
        ),
        -0.1,
        -0.18,
        0,
      ),
      1.35,
      1.35,
      -0.95,
    ),
    at(steeringWheel(lit ? M.neon : M.leather), -1.2, 0.86, 0.1),
  );
};
export const floorMats = () => {
  const quilt = printed(
    512,
    512,
    (g, w) => {
      g.fillStyle = '#17191c';
      g.fillRect(0, 0, w, w);
      g.strokeStyle = '#5d6167';
      g.lineWidth = 4;
      g.setLineDash([14, 10]);
      for (let i = -w; i < w * 2; i += 128) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + w, w);
        g.moveTo(i + w, 0);
        g.lineTo(i, w);
        g.stroke();
      }
    },
    { roughness: 0.5, clearcoat: 0.15 },
  );
  quilt.map.repeat.set(0.9, 0.9);
  const edge = [
    [-0.8, -1.1],
    [0.8, -1.1],
    [0.95, -0.95],
    [0.95, 0.55],
    [0.7, 0.85],
    [0.55, 1.15],
    [-0.8, 1.15],
    [-0.95, 1.0],
    [-0.95, -0.95],
  ];
  const mat = () =>
    group(
      cut(polygon(edge), 0.13, quilt, { bevel: 0.06 }),
      tube(
        edge.map(([x, y]) => [x * 1.05, y * 1.045, 0]),
        0.075,
        M.leather,
        { closed: true, tension: 0.12 },
      ),
      at(cut(roundRect(0.86, 0.5, 0.07), 0.04, M.rubber, { bevel: 0.015 }), -0.2, -0.62, 0.075),
      ...[0, 1, 2, 3].map((i) => at(box(0.7, 0.028, 0.03, M.neon, 0.01), -0.2, -0.77 + i * 0.1, 0.1)),
    );
  return group(stand(turn(mat(), -0.5, 0.16, 0), -1.0, 0.1), stand(turn(mat(), -0.5, 0.16, 0), 1.15, -0.35));
};
export const perfume = () =>
  group(
    turn(
      group(
        box(
          0.9,
          1.0,
          0.44,
          new THREE.MeshPhysicalMaterial({
            color: '#dfe6ea',
            roughness: 0.02,
            transparent: true,
            opacity: 0.34,
            clearcoat: 1,
            envMapIntensity: 2.5,
          }),
          0.12,
        ),
        at(box(0.72, 0.56, 0.3, M.neon, 0.08), 0, -0.13),
        at(rod(0.17, 0.14, M.chrome), 0, 0.56),
        at(rod(0.26, 0.42, M.gloss, 0.03), 0, 0.82),
        at(box(0.3, 0.2, 0.5, M.gloss, 0.05), 0, -0.05, -0.42),
      ),
      0,
      0.5,
      0,
    ),
  );
export const trimKit = () => {
  const panel = (w, h, holes, accent) =>
    group(
      cut(roundRect(w, h, 0.12), 0.1, M.carbon, {
        bevel: 0.035,
        holes: holes.map(([x, y, a, b]) => roundRect(a, b, 0.06, x, y)),
      }),
      ...holes.map(([x, y, a, b]) =>
        at(
          cut(roundRect(a + 0.05, b + 0.05, 0.08), 0.05, accent, {
            bevel: 0.015,
            holes: [roundRect(a - 0.04, b - 0.04, 0.05)],
          }),
          x,
          y,
          0.05,
        ),
      ),
    );
  return group(
    stand(
      turn(
        panel(
          2.0,
          1.45,
          [
            [0, 0.24, 1.5, 0.72],
            [0, -0.46, 1.5, 0.2],
          ],
          M.neonMetal,
        ),
        -0.2,
        0.2,
        0,
      ),
      -0.75,
      -0.35,
    ),
    stand(
      turn(
        panel(
          0.75,
          1.75,
          [
            [0, 0.45, 0.42, 0.42],
            [0, -0.35, 0.42, 0.7],
          ],
          M.chrome,
        ),
        -0.26,
        0.2,
        0,
      ),
      1.05,
      -0.15,
    ),
    stand(turn(panel(1.7, 0.46, [[-0.35, 0, 0.72, 0.18]], M.chrome), -1.15, 0.2, 0), 0.1, 1.0),
  );
};
export const steeringCover = (grip = 'leather', mark = 'neon') => steeringWheel(M[mark], M[grip]);

// ---------- Multimedia ----------
export const lensEye = (r) =>
  group(
    disc(r, 0.16, M.gloss, 0.02),
    at(
      turn(
        lathe(
          [
            [r * 0.7, 0],
            [r * 0.95, 0.03],
            [r * 0.95, 0.06],
            [r * 0.72, 0.05],
          ],
          M.chrome,
        ),
        PI / 2,
      ),
      0,
      0,
      0.06,
    ),
    at(
      size(
        ball(
          r * 0.68,
          new THREE.MeshPhysicalMaterial({
            color: '#0a1220',
            roughness: 0.02,
            clearcoat: 1,
            metalness: 0.4,
            envMapIntensity: 2,
          }),
        ),
        1,
        1,
        0.42,
      ),
      0,
      0,
      0.06,
    ),
  );
export const camera = () =>
  turn(
    group(
      box(1.1, 0.9, 0.7, M.gloss, 0.16),
      at(lensEye(0.34), 0, 0.02, 0.38),
      ...around(8, (a) => at(disc(0.035, 0.02, M.white, 0.003), cos(a) * 0.42, 0.02 + sin(a) * 0.36, 0.352)),
      at(box(1.5, 0.1, 0.5, M.dark, 0.03), 0, 0.5, -0.05),
      tube(
        [
          [0, -0.1, -0.35],
          [0, -0.1, -0.9],
          [0.8, -0.35, -1.2],
          [1.5, -0.4, -0.5],
          [1.7, -0.4, 0.2],
        ],
        0.05,
        M.neon,
      ),
      at(turn(rod(0.1, 0.34, M.gloss), PI / 2 - 0.1, 0, -0.25), 1.74, -0.4, 0.34),
    ),
    0,
    -0.45,
    0,
  );
export const dashcam = () =>
  turn(
    group(
      turn(rod(0.42, 2.0, M.gloss, 0.05), 0, 0, PI / 2),
      at(lensEye(0.36), 0, 0, 0.38),
      ...[-1, 1].map((s) =>
        at(
          turn(
            lathe(
              [
                [0.421, -0.02],
                [0.428, -0.02],
                [0.428, 0.02],
                [0.421, 0.02],
              ],
              M.neonMetal,
              { bevel: 0 },
            ),
            0,
            0,
            PI / 2,
          ),
          s * 0.72,
          0,
          0,
        ),
      ),
      at(box(0.7, 0.3, 0.3, M.black, 0.06), 0, 0.5, -0.05),
      at(turn(box(1.0, 0.06, 0.8, M.black, 0.03), -0.45, 0, 0), 0, 0.7, -0.1),
      at(
        size(group(turn(rod(0.42, 1.2, M.gloss, 0.05), 0, 0, PI / 2), at(lensEye(0.34), 0, 0, 0.38)), 0.6),
        1.5,
        -0.17,
        0.75,
      ),
    ),
    0,
    -0.35,
    0,
  );

// ---------- Wheels ----------
export function wheel({ tyre = true, finish = M.gunmetal, spokes = 5, spread = 0.17 } = {}) {
  const arm = (offset) =>
    cut(
      (s) => {
        s.moveTo(-0.1, 0.2);
        s.quadraticCurveTo(-0.035, 0.7, -0.075, 1.24);
        s.lineTo(0.075, 1.24);
        s.quadraticCurveTo(0.035, 0.7, 0.1, 0.2);
      },
      0.13,
      finish,
      { bevel: 0.035 },
    ).rotateZ(offset);
  const lip = turn(
    lathe(
      [
        [1.2, -0.5],
        [1.3, -0.5],
        [1.3, -0.44],
        [1.2, -0.38],
        [1.17, 0.1],
        [1.22, 0.24],
        [1.31, 0.28],
        [1.33, 0.33],
        [1.29, 0.36],
        [1.24, 0.33],
        [1.13, 0.16],
        [1.1, -0.1],
        [1.12, -0.46],
      ],
      M.chrome,
    ),
    PI / 2,
  );
  const rubber = turn(
    lathe(
      [
        [1.3, -0.46],
        [1.42, -0.52],
        [1.6, -0.52],
        [1.72, -0.42],
        [1.75, -0.3],
        [1.755, 0.3],
        [1.72, 0.42],
        [1.6, 0.5],
        [1.42, 0.48],
        [1.32, 0.34],
      ],
      M.rubber,
      { bevel: 0.05 },
    ),
    PI / 2,
  );
  const tread = around(72, (a) =>
    [-0.2, 0.2].map((z, k) =>
      turn(
        at(box(0.04, 0.1, 0.34, M.rubber, 0.01), cos(a + k * 0.04) * 1.745, sin(a + k * 0.04) * 1.745, z),
        0,
        0,
        a + 0.0,
      ),
    ),
  ).flat();
  return group(
    lip,
    tyre && rubber,
    ...(tyre ? tread : []),
    ...around(spokes, (a) =>
      (spread ? [-spread, spread] : [0]).map((o) => {
        const g = arm(0);
        g.rotation.set(-0.07, 0, 0);
        return turn(at(group(g), 0, 0, 0.16), 0, 0, a + o);
      }),
    ).flat(),
    at(disc(0.3, 0.2, finish, 0.03), 0, 0, 0.17),
    at(disc(0.13, 0.04, M.gloss, 0.01), 0, 0, 0.29),
    ...ringOf(5, 0.21, 0.29, () => at(turn(nut(0.035, 0.05, M.chrome), PI / 2), 0, 0), 0.3),
    at(size(brakeDisc({ holes: true }), 0.86, 0.86, 0.7), 0, 0, -0.22),
    at(turn(size(caliper(), 0.86, 0.86, 0.6), 0, 0, 0.62), 0, 0, -0.2),
  );
}
export const wheels = (finish = 'gunmetal', spokes = 5, spread = 0.17) =>
  group(turn(wheel({ finish: M[finish], spokes, spread }), 0, 0.5, 0.1));
export const wheelPair = () =>
  group(turn(wheel(), 0, 0.42, 0.1), at(turn(wheel(), 0, 0.2, 0.5), 2.3, 0, -1.9));
/** Parts for one car, set out on the floor. */
export const spread = () =>
  group(
    stand(turn(wheel(), 0, 0.42, 0.1), -1.6, -1.1),
    stand(turn(discAndCaliper(), 0, 0.35, 0), 1.0, -0.6),
    stand(
      size(
        turn(can(M.gloss, M.gloss, label('5W-30', 'FULLY SYNTHETIC', 'ENGINE OIL  4 L')), 0, 0.1, 0),
        0.95,
      ),
      2.9,
      -0.9,
    ),
    stand(turn(plug(), 0, 0.4, PI / 2 + 0.06), 0.4, 1.0),
    stand(size(filterCan(M.gloss, M.chrome), 0.62), 2.1, 0.55),
  );
export const shelf = () =>
  group(
    turn(can(M.gloss, M.neon, label('5W-30', 'FULLY SYNTHETIC', 'ENGINE OIL  4 L')), 0, 0, 0),
    at(turn(can(M.gloss, M.neon, label('20W-50', 'MINERAL', 'ENGINE OIL  4 L')), 0, 0, 0), 1.75, 0, 0),
    at(size(filterCan(M.gloss, M.chrome), 0.95), 3.2, -0.12, 0),
    at(size(filterCan(M.gloss, M.neonMetal), 0.95), 4.45, -0.12, 0),
  );

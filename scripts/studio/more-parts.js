// More parts for the studio, so every shelf of the shop has several different pictures. Same house rule as
// parts.js: black, graphite and chrome, with one neon component. Arguments are plain text and numbers.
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
  size,
  smooth,
  sweep,
  thread,
  tube,
  turn,
} from './kit.js';
import { caliper, cvBoot, joint, lensEye, roundLoop, slash, stand, words } from './parts.js';
import * as THREE from 'three';

const { cos, sin, PI } = Math;
const INK = '#f2f4f5';
const MUTED = '#9ba3ab';
const NEON = '#90f20d';
const DARK = '#0c0e10';

/** A hollow ring round the y axis. */
const ring = (inner, outer, low, high, material, bevel = 0.012) =>
  lathe(
    [
      [inner, low],
      [outer, low],
      [outer, high],
      [inner, high],
      [inner, low],
    ],
    material,
    { bevel },
  );
/** The same ring round the z axis, facing the camera. */
const hoop = (inner, outer, depth, material, bevel) =>
  turn(ring(inner, outer, -depth / 2, depth / 2, material, bevel), PI / 2);
const bolt = (radius = 0.07) => turn(nut(radius, 0.06, M.chrome), PI / 2);
/** A long part with the outline `shape`, bowed upwards by `bow` and towards the camera by `belly`. */
const bar = (shape, length, material, { bow = 0, belly = 0, taper = 0, plump = false } = {}) =>
  sweep(
    shape,
    (t) => {
      const s = t * 2 - 1;
      const k = plump ? Math.max(0.03, 1 - Math.abs(s) ** 5) ** 0.42 : 1 - taper * Math.abs(s) ** 5;
      return {
        p: V3(s * length, bow * (1 - s * s), belly * (1 - s * s)),
        x: V3(0, 0, k),
        y: V3(0, k, 0),
      };
    },
    90,
    material,
  );
const headline = (g, text, x, y, width, points, colour = INK, align = 'left') => {
  let letters = points;
  do {
    letters -= 4;
    g.font = `italic 900 ${letters}px Saira`;
  } while (g.measureText(text).width > width);
  words(g, text, x, y, `italic 900 ${letters}px Saira`, colour, align);
};
const dashes = (g, x, y, length, height) => {
  slash(g, x, y, length * 0.68, height, NEON);
  slash(g, x + length * 0.74, y, length * 0.14, height, NEON);
  slash(g, x + length * 0.93, y, length * 0.05, height, NEON);
};

// ---------- Filters ----------
export const fuelFilter = () => {
  const end = (s) =>
    group(
      at(turn(rod(0.52, 0.12, M.chrome, 0.03), 0, 0, PI / 2), s * 0.82, 0),
      at(turn(rod(0.13, 0.5, M.chrome), 0, 0, PI / 2), s * 1.1, 0),
      at(turn(rod(0.17, 0.07, M.chrome), 0, 0, PI / 2), s * 1.28, 0),
    );
  return turn(
    group(
      turn(rod(0.5, 1.6, M.gunmetal, 0.04), 0, 0, PI / 2),
      ...[-0.42, 0.42].map((x) => at(turn(ring(0.5, 0.515, -0.05, 0.05, M.neonMetal), 0, 0, PI / 2), x)),
      end(-1),
      end(1),
      at(box(0.5, 0.2, 0.16, M.black, 0.03), 0, -0.55, 0),
    ),
    0,
    0.45,
    0.12,
  );
};
export const coneFilter = () =>
  turn(
    group(
      lathe(
        [
          [0.0001, 0.86],
          [0.5, 0.86],
          [0.86, -0.7],
          [0.0001, -0.7],
        ],
        M.charcoal,
      ),
      ...around(56, (a) => {
        const fold = at(turn(box(0.05, 1.6, 0.1, M.paper, 0.012), 0, 0, 0.224), 0.71, 0.08);
        return turn(group(fold), 0, a, 0);
      }),
      ...[0.35, -0.2].map((y) => ring(0.6, 0.79 - y * 0.23, y, y + 0.02, M.steel)),
      lathe(
        [
          [0.0001, 1.02],
          [0.42, 1.02],
          [0.56, 0.96],
          [0.6, 0.8],
          [0.0001, 0.8],
        ],
        M.chrome,
      ),
      ring(0.45, 0.95, -0.92, -0.68, M.neon, 0.05),
      ring(0.42, 0.52, -1.35, -0.92, M.rubber),
      ring(0.52, 0.55, -1.2, -1.08, M.chrome),
    ),
    0.25,
    0,
    -0.35,
  );

// ---------- Brakes, suspension, transmission ----------
export const calipers = () =>
  group(stand(turn(caliper(), 0, 0.5, 0.2)), stand(turn(caliper(M.gunmetal), 0, -0.5, 0.2), 1.05, -0.7));
export const springs = () =>
  group(
    stand(coil(0.55, 1.9, 6, 0.085, M.neonMetal), -0.7, 0),
    stand(coil(0.55, 1.9, 6, 0.085, M.gunmetal), 0.75, -0.45),
  );
export const ballJoints = () => {
  const one = () =>
    group(
      ring(0.0001, 0.34, -0.34, 0.02, M.cast),
      cut(roundRect(1.3, 0.62, 0.2), 0.12, M.steel, {
        holes: [circle(0.08, -0.48), circle(0.08, 0.48)],
      })
        .rotateX(PI / 2)
        .translateZ(0.1),
      joint(),
    );
  return group(stand(turn(one(), 0, 0.3, 0), -0.65, 0.15), stand(turn(one(), 0, -0.5, 0), 0.9, -0.5));
};
export const releaseBearing = () =>
  group(
    stand(
      turn(
        group(
          hoop(0.72, 0.98, 0.34, M.turned, 0.03),
          hoop(0.38, 0.6, 0.42, M.steel, 0.03),
          hoop(0.6, 0.72, 0.2, M.gloss),
          ...ringOf(14, 0.66, 0.11, () => ball(0.055, M.chrome)),
          at(hoop(0.3, 0.42, 0.7, M.neonMetal), 0, 0, -0.2),
        ),
        -0.1,
        0.4,
        0,
      ),
    ),
    stand(
      turn(group(ring(0.4, 0.98, -0.15, 0.15, M.turned), ring(0.3, 0.42, -0.3, 0.3, M.chrome))),
      1.5,
      0.35,
    ),
  );
export const flywheel = () =>
  turn(
    group(
      cut(gearOutline(96, 1.36, 1.44), 0.16, M.steel, { holes: [circle(1.2)], bevel: 0.008 }),
      cut(circle(1.24), 0.22, faceMaterial(1.24), {
        holes: [circle(0.26), ...around(8, (a) => circle(0.06, cos(a) * 0.44, sin(a) * 0.44))],
        segments: 96,
      }),
      at(hoop(0.56, 0.6, 0.02, M.neonMetal), 0, 0, 0.115),
      ...ringOf(6, 1.05, 0.13, () => bolt(0.065)),
    ),
    0,
    0.45,
    0,
  );
export const axle = () => {
  const end = () => group(size(cvBoot(), 0.42).rotateZ(0.5));
  return turn(
    group(
      turn(rod(0.09, 3.2, M.gunmetal), 0, 0, PI / 2),
      at(turn(end(), 0, 0, PI / 2 - 0.0), 1.15, 0, 0),
      at(turn(end(), 0, 0, -PI / 2), -1.15, 0, 0),
      ...[-1, 1].map((s) =>
        group(
          at(turn(rod(0.44, 0.5, M.cast, 0.05), 0, 0, PI / 2), s * 1.78, 0, 0),
          at(turn(rod(0.17, 0.7, M.chrome), 0, 0, PI / 2), s * 2.3, 0, 0),
          at(turn(thread(0.13, 0.3, M.steel), 0, 0, PI / 2), s * 2.7, 0, 0),
        ),
      ),
    ),
    0,
    0.5,
    0.08,
  );
};

// ---------- Electrical, cooling, fuel ----------
export const alternator = () =>
  turn(
    group(
      hoop(0.55, 1.0, 0.36, M.cast, 0.05),
      at(hoop(0.4, 1.0, 0.34, M.cast, 0.05), 0, 0, -0.62),
      at(hoop(0.8, 0.94, 0.3, M.dark), 0, 0, -0.3),
      at(disc(0.8, 0.1, M.gloss), 0, 0, -0.1),
      ...ringOf(16, 0.76, 0.17, (a) => turn(box(0.26, 0.05, 0.06, M.steel, 0.01), 0, 0, a)),
      ...ringOf(18, 0.68, -0.28, () => turn(box(0.09, 0.09, 0.32, M.copper, 0.02))),
      at(disc(0.42, 0.1, M.steel), 0, 0, 0.24),
      ...[0, 1, 2, 3].map((i) =>
        at(hoop(0.2, 0.44 - (i % 2) * 0.07, 0.07, M.neonMetal), 0, 0, 0.36 + i * 0.07),
      ),
      at(bolt(0.15), 0, 0, 0.66),
      ...[0.5, 2.4, 4.3].map((a) =>
        at(cut(circle(0.19), 0.4, M.cast, { holes: [circle(0.08)] }), cos(a) * 1.12, sin(a) * 1.12, -0.1),
      ),
    ),
    0,
    0.6,
    0,
  );
export const fuses = () => {
  const fuse = (body) =>
    group(
      box(0.62, 0.42, 0.18, body, 0.05),
      at(box(0.44, 0.12, 0.2, body, 0.03), 0, 0.2, 0),
      ...[-0.19, 0.19].map((x) => at(box(0.17, 0.5, 0.05, M.chrome, 0.012), x, -0.4, 0)),
    );
  const relay = group(
    box(0.8, 0.86, 0.8, M.gloss, 0.05),
    at(box(0.84, 0.1, 0.84, M.dark, 0.03), 0, -0.42, 0),
    ...[
      [-0.2, 0.15],
      [0.2, 0.15],
      [0, -0.2],
    ].map(([x, z]) => at(box(0.15, 0.3, 0.05, M.brass, 0.01), x, -0.58, z)),
    at(
      plate(
        0.62,
        0.5,
        printed(620, 500, (g, w, h) => {
          g.fillStyle = DARK;
          g.fillRect(0, 0, w, h);
          headline(g, '12V 40A', 40, 250, 520, 170);
          dashes(g, 30, 320, 500, 40);
        }),
      ),
      0,
      0.02,
      0.402,
    ),
  );
  return group(
    stand(turn(relay, 0, 0.35, 0), -0.7, -0.3),
    ...[M.neon, M.black, M.glass, M.dark].map((body, i) =>
      stand(
        turn(fuse(body), i === 0 ? 0 : -1.2, 0.2 + i * 0.3, 0),
        0.35 + (i % 2) * 0.85,
        -0.5 + Math.floor(i / 2) * 0.95,
      ),
    ),
  );
};
export const horns = () => {
  const one = () =>
    group(
      hoop(0.0001, 0.8, 0.2, M.gloss, 0.05),
      at(hoop(0.62, 0.86, 0.12, M.chrome, 0.03), 0, 0, 0.08),
      ...Array.from({ length: 5 }, (_, i) =>
        at(hoop(0.12 + i * 0.1, 0.17 + i * 0.1, 0.05, M.dark), 0, 0, 0.13),
      ),
      at(disc(0.13, 0.12, M.neonMetal, 0.03), 0, 0, 0.14),
      at(disc(0.36, 0.4, M.black), 0, 0, -0.24),
      at(box(0.2, 0.7, 0.07, M.steel, 0.02), 0, -0.85, -0.3),
    );
  return group(stand(turn(one(), 0, 0.4, 0), -0.65, 0.15), stand(turn(one(), 0, 0.4, 0), 1.1, -0.55));
};
export const radiatorFan = () =>
  turn(
    group(
      cut(roundRect(2.6, 2.5, 0.16), 0.3, M.black, { holes: [circle(1.12)], bevel: 0.04, segments: 90 }),
      hoop(1.1, 1.16, 0.42, M.gloss),
      ...around(7, (a) =>
        turn(
          group(
            at(
              turn(
                cut(
                  (s) => {
                    s.moveTo(-0.13, -0.42);
                    s.quadraticCurveTo(-0.32, 0.1, -0.2, 0.44);
                    s.lineTo(0.3, 0.4);
                    s.quadraticCurveTo(0.12, 0, 0.17, -0.42);
                  },
                  0.05,
                  M.dark,
                  { bevel: 0.015 },
                ),
                0,
                0.55,
                0,
              ),
              0,
              0.64,
              0,
            ),
          ),
          0,
          0,
          a,
        ),
      ),
      at(disc(0.34, 0.3, M.neon, 0.06), 0, 0, 0.05),
      at(disc(0.12, 0.05, M.chrome), 0, 0, 0.22),
      ...[
        [-1.15, 1.1],
        [1.15, 1.1],
        [-1.15, -1.1],
        [1.15, -1.1],
      ].map(([x, y]) => at(bolt(), x, y, 0.17)),
    ),
    0,
    0.5,
    0,
  );
export const thermostat = () => {
  const one = () =>
    group(
      ring(0.4, 0.95, -0.03, 0.03, M.brass),
      ring(0.84, 1.0, -0.06, 0.06, M.neon, 0.03),
      at(size(ball(0.52, M.brass), 1, 0.32, 1), 0, 0.02),
      ...around(3, (a) =>
        turn(group(at(turn(box(0.07, 0.75, 0.16, M.steel, 0.02), 0, 0, 0.6), 0.42, 0.33)), 0, a, 0),
      ),
      at(rod(0.17, 0.16, M.chrome), 0, 0.68),
      at(coil(0.34, 0.75, 4, 0.03, M.chrome), 0, -0.42),
      at(rod(0.16, 0.9, M.copper), 0, -0.5),
    );
  return group(stand(one(), -0.6, -0.25), stand(turn(one(), PI / 2 - 0.25, 0, -0.5), 1.35, 0.35));
};
export const hoses = () => {
  const hose = (points, r) =>
    group(
      tube(points, r, M.rubber),
      ...[
        [points[0], points[1]],
        [points.at(-1), points.at(-2)],
      ].map(([end, next]) => {
        const along = V3(...next)
          .sub(V3(...end))
          .normalize();
        const clamp = ring(r * 0.98, r * 1.12, -0.07, 0.07, M.neonMetal);
        clamp.quaternion.setFromUnitVectors(V3(0, 1, 0), along);
        clamp.position.copy(V3(...end).add(along.multiplyScalar(0.2)));
        return clamp;
      }),
    );
  return group(
    stand(
      hose(
        [
          [-1.3, 0, 0],
          [-0.7, 0.05, 0],
          [-0.2, 0.4, 0],
          [0.1, 1.1, 0],
          [0.6, 1.5, 0],
          [1.2, 1.5, 0],
        ],
        0.26,
      ),
      0,
      -0.5,
    ),
    stand(
      hose(
        [
          [-1.2, 0, 0.3],
          [-0.4, 0, 0.35],
          [0.4, 0, 0],
          [1.3, 0, 0.1],
        ],
        0.21,
      ),
      0.35,
      0.6,
    ),
  );
};
export const injectors = () => {
  const one = () =>
    group(
      ring(0.0001, 0.12, -1.0, -0.6, M.chrome),
      ring(0.1, 0.17, -0.72, -0.62, M.neon, 0.03),
      ring(0.0001, 0.2, -0.6, -0.1, M.steel),
      ring(0.0001, 0.27, -0.1, 0.5, M.gloss, 0.03),
      ring(0.0001, 0.16, 0.5, 0.86, M.chrome),
      ring(0.13, 0.21, 0.74, 0.86, M.neon, 0.03),
      at(turn(box(0.3, 0.5, 0.26, M.gloss, 0.05), 0, 0, -0.7), 0.35, 0.36),
      at(turn(box(0.2, 0.06, 0.16, M.dark, 0.01), 0, 0, -0.7), 0.53, 0.52),
    );
  return group(
    ...[0, 1, 2].map((i) => stand(turn(one(), 0, 0.3, 0), -0.95 + i * 0.85, -i * 0.3)),
    stand(turn(one(), 0.2, 0.7, PI / 2), 0.2, 0.95),
  );
};
export const muffler = () => {
  const pipe = (points, r) => tube(points, r, M.chrome);
  return turn(
    group(
      size(turn(rod(0.6, 2.2, M.steel, 0.07), 0, 0, PI / 2), 1, 0.72, 1),
      ...[-0.95, 0.95].map((x) =>
        at(size(turn(ring(0.6, 0.63, -0.06, 0.06, M.neonMetal), 0, 0, PI / 2), 1, 0.72, 1), x),
      ),
      pipe(
        [
          [-1.05, 0.05, 0],
          [-1.5, 0.05, 0],
          [-1.9, 0.25, 0],
          [-2.4, 0.3, 0],
        ],
        0.15,
      ),
      ...[-0.24, 0.24].map((z) =>
        at(turn(ring(0.16, 0.2, -0.45, 0.45, M.chrome), 0, 0, PI / 2), 1.45, -0.03, z),
      ),
    ),
    0,
    -0.5,
    0,
  );
};

// ---------- Body ----------
export const headlamp = () => {
  const outline = [
    [-1.5, -0.42],
    [0.9, -0.62],
    [1.5, -0.3],
    [1.62, 0.18],
    [0.7, 0.5],
    [-0.8, 0.44],
    [-1.62, 0.1],
  ];
  const eye = (r) =>
    group(
      hoop(r * 0.86, r, 0.2, M.chrome),
      size(
        ball(
          r * 0.82,
          new THREE.MeshPhysicalMaterial({ color: '#cfdbe4', roughness: 0.03, metalness: 0.5, clearcoat: 1 }),
        ),
        1,
        1,
        0.4,
      ),
    );
  return turn(
    group(
      cut(polygon(outline), 0.7, M.gloss, { bevel: 0.08 }).translateZ(-0.4),
      at(cut(polygon(outline.map(([x, y]) => [x * 0.92, y * 0.84])), 0.05, M.dark), 0, 0, 0),
      at(eye(0.33), -0.45, 0, 0.12),
      at(eye(0.33), 0.42, -0.03, 0.12),
      tube(
        [
          [-1.38, 0.1, 0.1],
          [-1.05, -0.3, 0.12],
          [0.2, -0.42, 0.12],
          [0.95, -0.48, 0.12],
          [1.32, -0.22, 0.1],
          [1.42, 0.1, 0.08],
        ],
        0.035,
        M.light,
        { tension: 0.25 },
      ),
      at(cut(polygon(outline.map(([x, y]) => [x * 0.99, y * 0.97])), 0.04, M.glass), 0, 0, 0.36),
    ),
    0,
    0.42,
    0,
  );
};
export const grille = (frame = 'gloss', accent = 'neonMetal') =>
  turn(
    group(
      cut(roundRect(3.3, 1.25, 0.34), 0.22, M[frame], { holes: [roundRect(3.0, 0.98, 0.24)], bevel: 0.05 }),
      ...Array.from({ length: 6 }, (_, i) =>
        at(box(3.02 - Math.abs(i - 2.5) * 0.06, 0.05, 0.16, M.black, 0.02), 0, -0.41 + i * 0.165),
      ),
      ...Array.from({ length: 13 }, (_, i) =>
        at(box(0.035, 0.98, 0.1, M.dark, 0.01), -1.44 + i * 0.24, 0, -0.04),
      ),
      at(box(2.9, 0.035, 0.05, M[accent], 0.012), 0, -0.08, 0.1),
    ),
    -0.1,
    0.42,
    0,
  );
export const doorHandles = (finish = 'gloss') => {
  const one = () =>
    group(
      cut(roundRect(2.0, 0.52, 0.24), 0.08, M.black),
      bar(roundLoop(0.07, 0.14), 0.86, M[finish], { belly: 0.24 }),
      at(disc(0.09, 0.05, M.chrome), 0.86, 0, 0.06),
      at(box(1.1, 0.025, 0.03, M.neonMetal, 0.01), -0.05, -0.17, 0.05),
    );
  return group(
    stand(turn(one(), -0.15, 0.3, 0.06), -0.25, -0.5),
    stand(turn(one(), -0.7, 0.3, 0.06), 0.2, 0.5),
  );
};
export const lugNuts = () => {
  const one = (metal) =>
    group(
      nut(0.3, 0.34, metal),
      at(ring(0.12, 0.36, -0.03, 0.03, metal), 0, -0.2),
      at(ring(0.0001, 0.25, 0, 0.42, metal, 0.05), 0, 0.14),
    );
  return group(
    ...[
      [-0.9, -0.5],
      [0, -0.7],
      [0.9, -0.5],
      [-0.45, 0.25],
    ].map(([x, z], i) => stand(turn(one(M.chrome), 0, i * 0.4, 0), x, z)),
    stand(turn(one(M.neonMetal), 0, 0.3, PI / 2 - 0.35), 0.6, 0.4),
  );
};
export const studs = () =>
  group(
    ...[0, 1, 2].map((i) =>
      stand(
        group(
          rod(0.16, 1.0, M.turned),
          at(thread(0.16, 0.7, M.steel), 0, 0.8),
          at(ring(0.0001, 0.32, 0, 0.1, M.turned), 0, -0.55),
        ),
        -0.8 + i * 0.62,
        -i * 0.25,
      ),
    ),
    stand(
      turn(
        group(
          rod(0.16, 1.0, M.turned),
          at(thread(0.16, 0.7, M.steel), 0, 0.8),
          at(nut(0.3, 0.26, M.neonMetal), 0, 0.7),
        ),
        0,
        0.5,
        PI / 2,
      ),
      0,
      0.8,
    ),
  );

// ---------- Lighting ----------
const reflector = (r) =>
  group(
    hoop(r * 0.86, r, 0.1, M.chrome),
    disc(r * 0.86, 0.04, M.white),
    at(hoop(r * 0.3, r * 0.4, 0.06, M.chrome), 0, 0, 0.03),
  );
export const projector = () => {
  const one = () =>
    group(
      cut(roundRect(1.9, 1.5, 0.3), 0.12, M.chrome, { holes: [circle(0.62)], bevel: 0.04 }),
      at(hoop(0.6, 0.7, 0.2, M.light), 0, 0, 0.06),
      size(
        ball(
          0.58,
          new THREE.MeshPhysicalMaterial({
            color: '#d5e0e8',
            roughness: 0.02,
            metalness: 0.45,
            clearcoat: 1,
            envMapIntensity: 1.6,
          }),
        ),
        1,
        1,
        0.55,
      ).translateZ(0.1),
      at(disc(0.66, 0.7, M.dark, 0.05), 0, 0, -0.4),
      at(disc(0.4, 0.5, M.gloss), 0, 0, -0.9),
    );
  return group(stand(turn(one(), 0, 0.4, 0), -0.85, 0.2), stand(turn(one(), 0, 0.4, 0), 1.35, -0.75));
};
export const halogen = (tint = 'glass') => {
  const one = () =>
    group(
      lathe(
        [
          [0.0001, 1.3],
          [0.18, 1.24],
          [0.27, 1.05],
          [0.27, 0.2],
          [0.22, 0.1],
        ],
        M[tint],
        { bevel: 0.03 },
      ),
      at(rod(0.05, 0.5, M.white), 0, 0.66),
      ...[-0.1, 0.1].map((x) => at(rod(0.012, 0.9, M.chrome, 0), x, 0.5)),
      ring(0.1, 0.52, 0, 0.08, M.chrome),
      ring(0.0001, 0.3, -0.35, 0, M.steel),
      ring(0.0001, 0.34, -0.62, -0.35, M.neon, 0.03),
      ...[-0.14, 0, 0.14].map((x) => at(box(0.07, 0.3, 0.03, M.chrome, 0.008), x, -0.75)),
    );
  return group(stand(one(), -0.55), stand(turn(one(), 0, -0.4, -1.4), 0.6, 0.55));
};
export const lightBar = (rows = 1, count = 8) => {
  const w = count * 0.42 + 0.16;
  const h = rows * 0.42 + 0.16;
  return turn(
    group(
      box(w, h, 0.34, M.gloss, 0.06),
      ...Array.from({ length: rows * count }, (_, i) =>
        at(
          reflector(0.18),
          (i % count) * 0.42 - (w - 0.58) / 2,
          Math.floor(i / count) * 0.42 - (h - 0.58) / 2,
          0.18,
        ),
      ),
      ...Array.from({ length: Math.round(w * 6) }, (_, i) =>
        at(box(0.04, h * 0.9, 0.2, M.dark, 0.01), -w / 2 + 0.12 + i / 6, 0, -0.24),
      ),
      ...[-1, 1].map((s) =>
        group(
          at(box(0.07, h + 0.05, 0.44, M.neonMetal, 0.02), (s * w) / 2, 0, 0),
          at(box(0.3, 0.06, 0.4, M.steel, 0.02), s * w * 0.4, -h / 2 - 0.24, 0),
          at(box(0.06, 0.3, 0.3, M.steel, 0.02), s * w * 0.4, -h / 2 - 0.1, 0),
        ),
      ),
    ),
    0,
    0.42,
    0,
  );
};
export const pods = () => group(stand(lightBar(2, 2), -0.75, 0.2), stand(lightBar(2, 2), 0.95, -0.55));
export const footwell = () =>
  group(
    ...[0, 1, 2, 3].map((i) =>
      stand(
        turn(
          group(box(1.5, 0.1, 0.24, M.gloss, 0.03), at(box(1.36, 0.05, 0.14, M.light, 0.02), 0, 0.05, 0)),
          0.35,
          0.35,
          0,
        ),
        -0.5 + (i % 2) * 0.5,
        -0.9 + i * 0.6,
      ),
    ),
    tube(
      [
        [0.9, 0.05, -1.0],
        [1.6, 0.05, -0.6],
        [1.8, 0.05, 0.2],
        [1.7, 0.1, 0.8],
      ],
      0.035,
      M.rubber,
    ),
    at(turn(box(0.6, 0.24, 0.4, M.gloss, 0.05), 0, 0.3, 0), 1.7, 0.12, 0.95),
  );
export const domeLight = () =>
  group(
    stand(
      turn(
        group(
          box(1.9, 1.1, 0.16, M.gloss, 0.07),
          ...Array.from({ length: 28 }, (_, i) =>
            at(
              box(0.14, 0.14, 0.03, i % 7 === 3 ? M.light : M.white, 0.02),
              -0.72 + (i % 7) * 0.24,
              -0.36 + Math.floor(i / 7) * 0.24,
              0.085,
            ),
          ),
        ),
        -0.3,
        0.4,
        0,
      ),
      -0.3,
      -0.3,
    ),
    ...[0, 1].map((i) =>
      stand(
        turn(
          group(
            turn(rod(0.12, 0.8, M.white), 0, 0, PI / 2),
            ...[-1, 1].map((s) => at(size(ball(0.13, M.chrome), 1.4, 1, 1), s * 0.42)),
          ),
          0,
          0.4 + i,
          0,
        ),
        0.4 + i * 0.9,
        0.75 - i * 0.3,
      ),
    ),
  );
export const doorLamp = () => {
  const glow = new THREE.MeshBasicMaterial({
    map: printed(1024, 1024, (g, w) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, w);
      const haze = g.createRadialGradient(512, 512, 40, 512, 512, 500);
      haze.addColorStop(0, '#5f8f1c');
      haze.addColorStop(0.75, '#2b4609');
      haze.addColorStop(1, '#000');
      g.fillStyle = haze;
      g.fillRect(0, 0, w, w);
      headline(g, 'WELCOME', 512, 530, 760, 230, '#f4ffdf', 'center');
      dashes(g, 190, 610, 640, 56);
    }).map,
    blending: THREE.AdditiveBlending,
    transparent: true,
    toneMapped: false,
  });
  const one = () =>
    group(
      box(1.0, 0.34, 0.6, M.gloss, 0.09),
      at(ring(0.0001, 0.17, -0.08, 0, M.chrome), 0.15, -0.17, 0.02),
      at(box(0.3, 0.02, 0.05, M.light, 0.005), -0.25, 0.17, 0.1),
    );
  return group(
    stand(turn(one(), 0, 0.4, 0), -0.7, -0.7),
    stand(turn(one(), 0, 0.2, 0), 0.7, -0.9),
    at(turn(mesh(new THREE.CircleGeometry(1.1, 80), glow), -PI / 2), 0, 0.012, 0.55),
  );
};
export const drlBlocks = () => {
  const one = () =>
    group(
      box(2.3, 0.4, 0.26, M.gloss, 0.09),
      ...[0, 1, 2, 3, 4].map((i) =>
        group(
          at(box(0.36, 0.26, 0.04, M.chrome, 0.04), -0.84 + i * 0.42, 0, 0.13),
          at(box(0.27, 0.17, 0.05, M.light, 0.03), -0.84 + i * 0.42, 0, 0.14),
        ),
      ),
    );
  return group(stand(turn(one(), 0, 0.35, 0.05), -0.1, -0.5), stand(turn(one(), 0, 0.35, 0.05), 0.35, 0.5));
};
export const drlFlex = () =>
  group(
    ...[0, 1].map((k) =>
      tube(
        Array.from({ length: 40 }, (_, i) => {
          const t = i / 39;
          return [
            -1.6 + t * 3.2 + k * 0.25,
            0.09 + 0.5 * sin(t * PI) ** 2 * (1 - k * 0.45),
            -0.45 + k * 0.85 + 0.28 * sin(t * TAU),
          ];
        }),
        0.07,
        M.light,
      ),
    ),
    ...[0, 1].map((k) =>
      at(turn(box(0.4, 0.2, 0.22, M.gloss, 0.04), 0, -0.4, 0), 1.75 + k * 0.25, 0.1, -0.45 + k * 0.85),
    ),
  );
export const drlRings = () => {
  const one = () =>
    group(
      hoop(0.8, 1.02, 0.14, M.gloss, 0.03),
      at(hoop(0.86, 0.96, 0.06, M.light), 0, 0, 0.08),
      at(box(0.22, 0.2, 0.14, M.gloss, 0.03), 0, -1.08),
    );
  return group(stand(turn(one(), 0, 0.4, 0), -0.65, 0.2), stand(turn(one(), 0, 0.4, 0), 1.0, -0.6));
};
export const drlCorner = () => {
  const one = (s) => {
    const line = [
      [s * -0.9, -0.7],
      [s * 0.5, -0.62],
      [s * 0.78, -0.4],
      [s * 0.95, 0.9],
    ];
    return group(
      tube(
        line.map(([x, y]) => [x, y, 0]),
        0.14,
        M.gloss,
        { tension: 0.15 },
      ),
      tube(
        line.map(([x, y]) => [x, y, 0.1]),
        0.065,
        M.light,
        { tension: 0.15 },
      ),
    );
  };
  return group(stand(turn(one(-1), 0, 0.3, 0), -1.15), stand(turn(one(1), 0, 0.3, 0), 1.15, -0.5));
};

// ---------- Inside the car ----------
export const neckPillows = () => {
  const one = () =>
    group(
      bar(roundLoop(0.3, 0.42), 0.95, M.leather, { plump: true, belly: -0.12 }),
      ...[-0.34, 0.34].map((x) => at(box(0.05, 0.72, 0.64, M.neon, 0.02), x, 0, -0.08)),
      at(box(1.5, 0.12, 0.05, M.rubber, 0.02), 0, 0.05, -0.42),
    );
  return group(stand(turn(one(), -0.1, 0.35, 0), -0.4, 0.3), stand(turn(one(), -0.1, 0.35, 0), 0.9, -0.85));
};
export const seatCushion = () =>
  turn(
    group(
      box(1.9, 0.26, 1.9, M.leather, 0.13),
      ...[-0.55, 0, 0.55].map((x) => at(box(0.44, 0.12, 1.5, M.matt, 0.05), x, 0.13, 0)),
      ...[-0.28, 0.28].map((x) => at(box(0.03, 0.1, 1.55, M.neon, 0.01), x, 0.15, 0)),
      at(turn(box(1.9, 1.9, 0.24, M.leather, 0.12), -0.22), 0, 0.98, -1.05),
      ...[-0.55, 0, 0.55].map((x) => at(turn(box(0.44, 1.5, 0.12, M.matt, 0.05), -0.22), x, 0.98, -0.92)),
      ...[-0.28, 0.28].map((x) => at(turn(box(0.03, 1.55, 0.1, M.neon, 0.01), -0.22), x, 0.98, -0.9)),
    ),
    0,
    0.45,
    0,
  );
export const bootTray = () => {
  const edge = [
    [-1.5, -0.9],
    [1.5, -0.9],
    [1.5, 0.3],
    [1.25, 0.55],
    [1.25, 0.95],
    [-1.25, 0.95],
    [-1.25, 0.55],
    [-1.5, 0.3],
  ];
  return turn(
    group(
      cut(polygon(edge), 0.08, M.rubber),
      tube(
        edge.map(([x, y]) => [x, y, 0.12]),
        0.075,
        M.matt,
        { closed: true, tension: 0.08 },
      ),
      ...Array.from({ length: 9 }, (_, i) =>
        at(box(2.2, 0.05, 0.05, M.matt, 0.015), 0, -0.66 + i * 0.16, 0.055),
      ),
      at(box(0.8, 0.07, 0.07, M.neon, 0.02), -0.7, -0.76, 0.06),
    ),
    -0.75,
    0.35,
    0,
  );
};
export const rubberMat = () => {
  const mat = () =>
    group(
      cut(roundRect(1.7, 2.2, 0.22), 0.1, M.rubber),
      ...Array.from({ length: 11 }, (_, i) => {
        const y = -0.85 + i * 0.17;
        return group(
          at(turn(box(0.75, 0.05, 0.06, M.matt, 0.015), 0, 0, 0.35), -0.34, y, 0.06),
          at(turn(box(0.75, 0.05, 0.06, M.matt, 0.015), 0, 0, -0.35), 0.34, y, 0.06),
        );
      }),
      tube(
        [
          [-0.78, -1.02, 0.06],
          [0.78, -1.02, 0.06],
          [0.78, 1.02, 0.06],
          [-0.78, 1.02, 0.06],
        ],
        0.03,
        M.neon,
        { closed: true, tension: 0.1 },
      ),
    );
  return group(stand(turn(mat(), -0.5, 0.16, 0), -0.95, 0.1), stand(turn(mat(), -0.5, 0.16, 0), 1.05, -0.35));
};
export const phoneHolder = () =>
  turn(
    group(
      at(ring(0.0001, 0.62, 0, 0.14, M.gloss, 0.04), 0, 0),
      ring(0.6, 0.64, 0.04, 0.08, M.neonMetal),
      tube(
        [
          [0, 0.1, 0],
          [0, 0.7, -0.15],
          [0, 1.15, -0.1],
        ],
        0.1,
        M.gunmetal,
      ),
      at(ball(0.18, M.chrome), 0, 1.2, -0.08),
      at(
        turn(
          group(
            box(0.95, 1.9, 0.12, M.gloss, 0.05),
            at(
              plate(
                0.86,
                1.78,
                screenMaterial(860, 1780, (g, w, h) => {
                  g.fillStyle = '#07090a';
                  g.fillRect(0, 0, w, h);
                  words(g, '9:41', 430, 420, '800 230px Saira', INK, 'center');
                  dashes(g, 150, 520, 560, 40);
                  g.strokeStyle = NEON;
                  g.lineWidth = 34;
                  g.lineJoin = 'round';
                  g.beginPath();
                  g.moveTo(180, 1560);
                  g.lineTo(400, 1180);
                  g.lineTo(560, 1260);
                  g.lineTo(700, 860);
                  g.stroke();
                }),
              ),
              0,
              0,
              0.063,
            ),
            ...[-1, 1].map((s) => at(box(0.14, 0.7, 0.3, M.black, 0.04), s * 0.53, -0.1, 0.04)),
            at(box(0.6, 0.14, 0.3, M.black, 0.04), 0, -0.99, 0.04),
          ),
          -0.15,
        ),
        0,
        1.35,
        0.12,
      ),
    ),
    0,
    0.42,
    0,
  );
export const dashMat = () =>
  turn(
    group(
      sweep(
        smooth(
          [
            [-0.9, 0.1],
            [-0.3, 0.3],
            [0.5, 0.26],
            [0.86, -0.1],
            [0.8, -0.14],
            [0.45, 0.2],
            [-0.3, 0.24],
            [-0.9, 0.04],
          ],
          70,
        ),
        (t) => {
          const s = t * 2 - 1;
          return {
            p: V3(s * 2.1, 0.14 * (1 - s ** 4), 0.35 * (1 - s * s)),
            x: V3(0, 0, 1),
            y: V3(0, 1 - 0.3 * s ** 6, 0),
          };
        },
        90,
        M.leather,
      ),
      tube(
        Array.from({ length: 40 }, (_, i) => {
          const s = (i / 39) * 2 - 1;
          return [s * 2.08, 0.14 * (1 - s ** 4) - 0.11, 0.35 * (1 - s * s) + 0.85];
        }),
        0.03,
        M.neon,
      ),
    ),
    0.2,
    0.35,
    0,
  );
const dial = (title, reach, unit) =>
  screenMaterial(800, 800, (g) => {
    g.fillStyle = '#07090a';
    g.fillRect(0, 0, 800, 800);
    for (let i = 0; i <= 20; i += 1) {
      const a = PI * 0.75 + (i / 20) * PI * 1.5;
      g.strokeStyle = i / 20 <= reach ? NEON : '#5d6167';
      g.lineWidth = i % 5 ? 8 : 18;
      g.beginPath();
      g.moveTo(400 + cos(a) * 340, 400 + sin(a) * 340);
      g.lineTo(400 + cos(a) * (i % 5 ? 300 : 270), 400 + sin(a) * (i % 5 ? 300 : 270));
      g.stroke();
    }
    const a = PI * 0.75 + reach * PI * 1.5;
    g.strokeStyle = INK;
    g.lineWidth = 16;
    g.beginPath();
    g.moveTo(400, 400);
    g.lineTo(400 + cos(a) * 270, 400 + sin(a) * 270);
    g.stroke();
    g.fillStyle = INK;
    g.beginPath();
    g.arc(400, 400, 34, 0, TAU);
    g.fill();
    words(g, title, 400, 560, 'italic 900 84px Saira', INK, 'center');
    words(g, unit, 400, 640, '600 52px Saira', MUTED, 'center');
  });
export const gauges = () => {
  const one = (...face) =>
    group(
      disc(0.62, 0.6, M.gloss, 0.05).translateY(0),
      at(hoop(0.55, 0.65, 0.12, M.chrome, 0.03), 0, 0, 0.3),
      at(mesh(new THREE.CircleGeometry(0.56, 80), dial(...face)), 0, 0, 0.32),
    );
  return turn(
    group(
      ...[
        ['OIL', 0.45, 'BAR'],
        ['TEMP', 0.55, '°C'],
        ['VOLT', 0.65, 'V'],
      ].map((face, i) => at(turn(one(...face), 0, -0.12 * (i - 1), 0), (i - 1) * 1.4, 0, 0)),
      at(box(4.1, 0.2, 0.7, M.carbon, 0.06), 0, -0.72, -0.05),
    ),
    -0.08,
    0.36,
    0,
  );
};
export const ventClips = () => {
  const one = (core) =>
    group(
      hoop(0.36, 0.56, 0.2, M.gloss, 0.05),
      at(hoop(0.5, 0.57, 0.08, M.chrome), 0, 0, 0.08),
      disc(0.36, 0.12, core, 0.04),
      ...[-0.18, 0, 0.18].map((x) => at(box(0.05, 0.6, 0.05, M.gloss, 0.015), x, 0, 0.08)),
      at(box(0.16, 0.12, 0.5, M.dark, 0.03), 0, 0, -0.3),
    );
  return group(
    stand(turn(one(M.neon), 0, 0.35, 0), -0.5, 0.2),
    stand(turn(one(M.charcoal), 0, 0.35, 0), 0.8, -0.45),
  );
};
export const freshTin = () =>
  group(
    stand(
      group(
        ring(0.0001, 0.72, 0, 0.62, M.gloss, 0.04),
        ring(0.7, 0.76, 0.56, 0.66, M.chrome),
        lathe(
          [
            [0.0001, 0.78],
            [0.62, 0.74],
            [0.7, 0.62],
            [0.0001, 0.6],
          ],
          M.neon,
        ),
        ...around(9, (a) => at(turn(rod(0.07, 0.05, M.gloss), 0, 0, 0), cos(a) * 0.42, 0.765, sin(a) * 0.42)),
        at(rod(0.12, 0.05, M.gloss), 0, 0.79),
      ),
    ),
    stand(
      turn(
        group(ring(0.0001, 0.78, -0.05, 0.05, M.chrome), ring(0.6, 0.66, 0.05, 0.07, M.gloss)),
        PI / 2 - 0.35,
        0,
        -0.3,
      ),
      1.05,
      -0.35,
    ),
  );
export const hangingCard = () => {
  const face = printed(700, 1000, (g, w, h) => {
    g.fillStyle = DARK;
    g.fillRect(0, 0, w, h);
    headline(g, 'FRESH', 60, 520, 560, 260);
    dashes(g, 40, 590, 580, 56);
    words(g, 'CAR PERFUME', 66, 750, '700 66px Saira', MUTED);
  });
  const card = () =>
    group(
      cut(roundRect(1.05, 1.5, 0.14), 0.05, M.gloss, { holes: [circle(0.06, 0, 0.62)], bevel: 0.012 }),
      at(plate(0.95, 1.15, face), 0, -0.12, 0.027),
      tube(
        [
          [0, 0.62, 0.03],
          [-0.22, 1.0, 0.02],
          [-0.12, 1.42, 0],
          [0.12, 1.42, 0],
          [0.22, 1.0, -0.02],
          [0, 0.62, -0.03],
        ],
        0.022,
        M.neon,
      ),
    );
  return group(
    stand(turn(card(), -0.1, 0.45, 0.06), -0.35, 0.2),
    stand(turn(card(), -0.1, 0.2, -0.05), 0.75, -0.55),
  );
};

// ---------- Outside the car ----------
export const sideSkirts = (finish = 'gloss') => {
  const one = () =>
    group(
      bar(
        smooth(
          [
            [-0.2, 0.3],
            [0.1, 0.26],
            [0.2, 0.0],
            [0.5, -0.24],
            [0.5, -0.32],
            [0.0, -0.3],
            [-0.2, -0.1],
          ],
          60,
        ),
        2.3,
        M[finish],
        { taper: 0.3 },
      ),
      bar(
        roundLoop(0.02, 0.025).map(([a, b]) => [a + 0.51, b - 0.28]),
        2.15,
        M.neonMetal,
      ),
    );
  return group(stand(turn(one(), 0.35, 0.42, 0), 0, -0.55), stand(turn(one(), 0.35, 0.42, 0), 0.3, 0.7));
};
export const diffuser = () =>
  turn(
    group(
      bar(
        smooth(
          [
            [-0.7, 0.34],
            [-0.3, 0.2],
            [0.3, -0.2],
            [0.6, -0.3],
            [0.56, -0.36],
            [0.2, -0.28],
            [-0.4, 0.1],
            [-0.72, 0.24],
          ],
          60,
        ),
        2.0,
        M.black,
        { belly: 0.2, taper: 0.25 },
      ),
      ...[-1.2, -0.72, -0.24, 0.24, 0.72, 1.2].map((x, i) =>
        at(
          turn(
            cut(
              (s) => {
                s.moveTo(-0.62, 0.2);
                s.lineTo(0.7, -0.34);
                s.lineTo(0.64, -0.62);
                s.lineTo(-0.2, -0.3);
              },
              0.06,
              i === 0 || i === 5 ? M.neonMetal : M.gloss,
              { bevel: 0.015 },
            ),
            0,
            -PI / 2,
            0,
          ),
          x,
          0.02,
          0.14,
        ),
      ),
    ),
    -0.35,
    0.38,
    0,
  );
export const archFlares = () => {
  const one = () =>
    group(
      sweep(
        smooth(
          [
            [0, 0.18],
            [0.26, 0.1],
            [0.34, -0.12],
            [0.24, -0.16],
            [0.0, 0.0],
          ],
          40,
        ),
        (t) => {
          const a = PI * (1.04 - t * 1.08);
          return { p: V3(cos(a) * 1.25, sin(a) * 1.25, 0), x: V3(0, 0, 1), y: V3(cos(a), sin(a), 0) };
        },
        80,
        M.matt,
      ),
      ...around(7, (_, i) => {
        const a = PI * (0.95 - i * 0.15);
        return at(turn(nut(0.055, 0.05, M.neonMetal), PI / 2), cos(a) * 1.31, sin(a) * 1.31, 0.24);
      }),
    );
  return group(stand(turn(one(), 0, 0.4, 0), -0.6, 0.3), stand(turn(one(), 0, 0.4, 0), 1.0, -0.8));
};
export const ducktail = (finish = 'gloss') =>
  turn(
    group(
      bar(
        smooth(
          [
            [-0.62, -0.04],
            [-0.2, 0.05],
            [0.2, 0.2],
            [0.42, 0.42],
            [0.46, 0.38],
            [0.4, 0.05],
            [0.26, -0.16],
            [-0.2, -0.08],
          ],
          60,
        ),
        2.1,
        M[finish],
        { bow: 0.22, belly: 0.55, taper: 0.6 },
      ),
      bar(
        roundLoop(0.015, 0.02).map(([a, b]) => [a + 0.455, b + 0.42]),
        1.35,
        M.neonMetal,
        { bow: 0.09, belly: 0.225 },
      ),
    ),
    0.42,
    0.36,
    0,
  );
export const roofSpoiler = (finish = 'gloss') =>
  turn(
    group(
      bar(
        smooth(
          [
            [-0.85, 0.06],
            [-0.1, 0.18],
            [0.5, 0.12],
            [0.78, -0.02],
            [0.7, -0.1],
            [0.3, -0.12],
            [-0.3, -0.04],
          ],
          60,
        ),
        1.9,
        M[finish],
        { bow: 0.24, belly: 0.4, taper: 0.45 },
      ),
      at(box(1.3, 0.055, 0.06, M.light, 0.02), 0, 0.17, 1.16),
      ...[-1, 1].map((s) =>
        at(turn(box(0.08, 0.34, 0.9, M.gloss, 0.03), 0, s * 0.18, 0), s * 1.72, -0.12, 0.05),
      ),
    ),
    0.5,
    0.38,
    0,
  );
export const lipStrip = () =>
  group(
    tube(
      Array.from({ length: 160 }, (_, i) => {
        const t = i / 159;
        const a = t * TAU * 2.6;
        const r = 1.0 - t * 0.35;
        return [cos(a) * r, 0.16, sin(a) * r];
      }),
      0.075,
      M.rubber,
      { segments: 500 },
    ),
    at(ring(0.0001, 0.42, 0, 0.32, M.gloss, 0.03), 0, 0),
    ring(0.415, 0.43, 0.12, 0.2, M.neonMetal),
    tube(
      [
        [1.0, 0.16, 0.0],
        [1.1, 0.14, 0.6],
        [1.7, 0.1, 0.9],
        [2.2, 0.1, 0.8],
      ],
      0.075,
      M.rubber,
    ),
  );
export const chromeStrips = (finish = 'chrome') => {
  const flat = roundLoop(0.035, 0.11);
  return group(
    ...[2.2, 2.0, 1.7].map((l, i) =>
      stand(
        turn(bar(flat, l, M[finish], { bow: 0.34, taper: 0.5 }), -0.35, 0.18, 0),
        i * 0.1,
        -0.9 + i * 0.7,
      ),
    ),
    stand(
      turn(bar(roundLoop(0.03, 0.05), 1.5, M.neonMetal, { bow: 0.26, taper: 0.4 }), -0.5, 0.18, 0),
      0.25,
      1.1,
    ),
  );
};
export const mirrorCaps = (finish = 'chrome') => {
  const one = (s) =>
    group(
      size(
        mesh(new THREE.SphereGeometry(1, 80, 50, 0, TAU, 0, PI / 2), M[finish]).rotateX(PI / 2),
        1.1,
        0.66,
        0.62,
      ),
      size(group(hoop(0.93, 1.0, 0.06, M.black)), 1.1, 0.66, 1),
      tube(
        Array.from({ length: 20 }, (_, i) => {
          const a = (s > 0 ? 0 : PI) - s * (0.75 - (i / 19) * 0.9);
          return [cos(a) * 1.0, sin(a) * 0.6, 0.24];
        }),
        0.028,
        M.neonMetal,
      ),
    );
  return group(stand(turn(one(-1), 0, 0.35, 0), -0.7, 0.2), stand(turn(one(1), 0, 0.35, 0), 1.25, -0.75));
};
export const bumperGuards = () => {
  const one = () =>
    group(
      bar(roundLoop(0.09, 0.2), 0.95, M.chrome, { belly: 0.18, taper: 0.4 }),
      at(box(1.2, 0.06, 0.05, M.neonMetal, 0.015), 0, 0, 0.27),
    );
  return group(
    stand(turn(one(), -0.1, 0.35, 0), -0.6, -0.4),
    stand(turn(one(), -0.1, 0.35, 0), 1.2, -0.95),
    stand(turn(one(), -0.6, 0.35, 0), 0.0, 0.55),
  );
};
export const mirrorVisors = () => {
  const one = (s) =>
    group(
      sweep(
        [
          [-0.3, -0.02],
          [0.34, 0.0],
          [0.34, 0.035],
          [-0.3, 0.02],
        ],
        (t) => {
          const a = PI * (0.98 - t * 0.8);
          return {
            p: V3(s * cos(a) * 1.05, sin(a) * 0.72, 0),
            x: V3(0, 0, 1 - 0.5 * Math.abs(t - 0.5)),
            y: V3(s * cos(a), sin(a), 0),
          };
        },
        70,
        M.gloss,
      ),
      tube(
        Array.from({ length: 40 }, (_, i) => {
          const t = i / 39;
          const a = PI * (0.98 - t * 0.8);
          return [s * cos(a) * 1.06, sin(a) * 0.73, 0.34 * (1 - 0.5 * Math.abs(t - 0.5))];
        }),
        0.022,
        M.neonMetal,
      ),
    );
  return group(stand(turn(one(1), 0.25, 0.4, 0), -0.75, 0.2), stand(turn(one(-1), 0.25, 0.4, 0), 1.0, -0.6));
};
export const tintRolls = () => {
  const film = new THREE.MeshPhysicalMaterial({
    color: '#16202a',
    roughness: 0.04,
    clearcoat: 1,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    envMapIntensity: 1.8,
  });
  const roll = (r, l, end) =>
    group(
      turn(rod(r, l, M.gloss, 0.01), 0, 0, PI / 2),
      turn(rod(r * 0.6, l + 0.06, end, 0.01), 0, 0, PI / 2),
    );
  return turn(
    group(
      at(roll(0.3, 2.6, M.neonMetal), 0, 0.3, -0.3),
      at(roll(0.24, 2.4, M.paper), 0.2, 0.24, -0.95),
      sweep(
        [
          [-1.28, 0],
          [1.28, 0],
        ],
        (t) => ({ p: V3(0, 0.03 + 0.5 * sin(t * PI) * t, -0.1 + t * 2.0), x: V3(1, 0, 0), y: V3(0, 1, 0) }),
        60,
        film,
        { closed: false },
      ),
    ),
    0,
    0.45,
    0,
  );
};
export const wrapTools = () =>
  group(
    stand(
      turn(
        group(
          cut(roundRect(1.3, 0.95, 0.08), 0.09, M.neon),
          at(box(1.32, 0.16, 0.14, M.charcoal, 0.03), 0, -0.45),
        ),
        -0.35,
        0.4,
        0.05,
      ),
      -0.7,
      -0.2,
    ),
    stand(
      turn(
        group(
          box(0.3, 1.7, 0.16, M.gloss, 0.06),
          at(
            cut(
              polygon([
                [-0.1, 0],
                [0.1, 0],
                [0.1, 0.3],
                [-0.1, 0.5],
              ]),
              0.03,
              M.chrome,
              { bevel: 0.005 },
            ),
            0,
            0.82,
          ),
          at(box(0.12, 0.4, 0.2, M.dark, 0.03), 0, 0.3, 0),
        ),
        -PI / 2 + 0.03,
        0,
        -0.8,
      ),
      0.75,
      0.55,
    ),
    stand(
      turn(
        group(ring(0.4, 0.62, -0.12, 0.12, M.gloss), ring(0.3, 0.41, -0.12, 0.12, M.paper)),
        PI / 2 - 0.2,
        0,
        -0.4,
      ),
      0.8,
      -0.65,
    ),
  );
/** Cut vinyl on its backing sheet. */
export const decals = (kind = 'stripes') => {
  const sheet = (which) =>
    printed(
      1500,
      1000,
      (g, w, h) => {
        g.fillStyle = '#23262a';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#33373c';
        g.lineWidth = 2;
        for (let i = 0; i <= 15; i += 1) {
          g.beginPath();
          g.moveTo(i * 100, 0);
          g.lineTo(i * 100, h);
          g.moveTo(0, i * 100);
          g.lineTo(w, i * 100);
          g.stroke();
        }
        if (which === 'stripes') {
          for (const [y, height, colour] of [
            [180, 150, NEON],
            [390, 70, INK],
            [520, 220, NEON],
            [800, 40, INK],
          ]) {
            slash(g, 90, y, 860, height, colour);
            slash(g, 1010, y, 170, height, colour);
            slash(g, 1230, y, 60, height, colour);
          }
        } else if (which === 'number') {
          g.fillStyle = INK;
          g.beginPath();
          g.arc(750, 500, 410, 0, TAU);
          g.fill();
          headline(g, '07', 740, 690, 620, 620, DARK, 'center');
          slash(g, 40, 780, 260, 70, NEON);
          slash(g, 1180, 780, 200, 70, NEON);
        } else if (which === 'banner') {
          g.fillStyle = '#0a0b0c';
          g.fillRect(60, 250, 1380, 500);
          headline(g, 'DRIVEN', 750, 610, 1200, 420, INK, 'center');
          dashes(g, 130, 660, 1200, 44);
        } else if (which === 'peaks') {
          for (const [shift, colour] of [
            [0, NEON],
            [150, INK],
          ]) {
            g.strokeStyle = colour;
            g.lineWidth = 64;
            g.lineJoin = 'miter';
            g.beginPath();
            g.moveTo(80, 620 + shift);
            for (const [x, y] of [
              [420, 260],
              [610, 470],
              [860, 170],
              [1130, 520],
              [1420, 380],
            ])
              g.lineTo(x, y + shift);
            g.stroke();
          }
        } else {
          for (let i = 0; i < 8; i += 1) {
            const [x, y] = [70 + (i % 2) * 720, 90 + Math.floor(i / 2) * 220];
            for (let k = 0; k < 6; k += 1) slash(g, x + k * 100, y, 56, 150, k % 2 ? INK : NEON);
          }
        }
      },
      { roughness: 0.28, clearcoat: 0.7 },
    );
  const card = (which) =>
    group(box(2.7, 1.8, 0.03, M.gloss, 0.01), at(plate(2.62, 1.74, sheet(which)), 0, 0, 0.017));
  const other = kind === 'stripes' ? 'peaks' : 'stripes';
  return group(
    stand(turn(card(kind), -0.2, 0.35, 0), 0, 0.2),
    stand(turn(card(other), -0.15, 0.1, 0.04), 0.9, -1.1),
  );
};

// ---------- Electronics ----------
const tiles = (w, h, big) =>
  screenMaterial(w, h, (g) => {
    g.fillStyle = '#07090a';
    g.fillRect(0, 0, w, h);
    const m = w * 0.07;
    words(g, '9:41', m, m + w * 0.13, `800 ${w * 0.15}px Saira`, INK);
    dashes(g, m, m + w * 0.18, w * 0.4, w * 0.022);
    const cell = (w - m * 2 - w * 0.08) / 3;
    const top = big ? h - m - cell * 2 - w * 0.04 : h - m - cell;
    if (big) {
      g.strokeStyle = '#23282d';
      g.lineWidth = w * 0.016;
      const y0 = m + w * 0.28;
      for (let i = 0; i < 5; i += 1) {
        g.beginPath();
        g.moveTo(0, y0 + (i * (top - y0)) / 5 + 40);
        g.lineTo(w, y0 + (((i * 2) % 5) * (top - y0)) / 5 + 20);
        g.stroke();
      }
      g.strokeStyle = NEON;
      g.lineWidth = w * 0.024;
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(w * 0.2, top - w * 0.05);
      g.lineTo(w * 0.42, y0 + (top - y0) * 0.55);
      g.lineTo(w * 0.62, y0 + (top - y0) * 0.6);
      g.lineTo(w * 0.8, y0 + w * 0.05);
      g.stroke();
    }
    for (let i = 0; i < (big ? 6 : 3); i += 1) {
      const x = m + (i % 3) * (cell + w * 0.04);
      const y = top + Math.floor(i / 3) * (cell + w * 0.04);
      g.fillStyle = i === 0 ? NEON : '#1a1d21';
      g.beginPath();
      g.roundRect(x, y, cell, cell, w * 0.03);
      g.fill();
      g.strokeStyle = i === 0 ? DARK : INK;
      g.lineWidth = w * 0.012;
      g.beginPath();
      if (i % 3 === 0) g.arc(x + cell / 2, y + cell / 2, cell * 0.2, 0, TAU);
      else if (i % 3 === 1) g.rect(x + cell * 0.3, y + cell * 0.34, cell * 0.4, cell * 0.32);
      else
        for (let k = 0; k < 3; k += 1) {
          g.moveTo(x + cell * (0.35 + k * 0.15), y + cell * (0.3 + k * 0.08));
          g.lineTo(x + cell * (0.35 + k * 0.15), y + cell * 0.7);
        }
      g.stroke();
    }
  });
export const tallScreen = () =>
  turn(
    group(
      box(1.9, 2.7, 0.12, M.gloss, 0.055),
      at(plate(1.74, 2.44, tiles(1000, 1400, true)), 0, 0.05, 0.062),
      at(box(1.4, 1.7, 0.5, M.dark, 0.03), 0, -0.1, -0.3),
      at(box(0.4, 0.03, 0.02, M.neonMetal, 0.008), 0, -1.27, 0.064),
    ),
    -0.1,
    0.42,
    0,
  );
export const knobScreen = () =>
  turn(
    group(
      box(2.9, 1.6, 0.16, M.gloss, 0.06),
      at(plate(2.05, 1.3, tiles(1300, 824, false)), 0, 0, 0.082),
      ...[-1, 1].map((s) =>
        group(
          at(disc(0.17, 0.2, M.chrome, 0.03), s * 1.24, 0.42, 0.15),
          at(hoop(0.18, 0.205, 0.05, M.neonMetal), s * 1.24, 0.42, 0.09),
          ...[0.02, -0.24, -0.5].map((y) => at(box(0.24, 0.13, 0.05, M.dark, 0.02), s * 1.24, y, 0.09)),
        ),
      ),
      at(box(2.4, 1.3, 0.9, M.steel, 0.03), 0, 0, -0.52),
    ),
    -0.12,
    0.42,
    0,
  );
export const stereo = () =>
  turn(
    group(
      box(3.0, 0.86, 0.18, M.gloss, 0.05),
      at(
        plate(
          1.5,
          0.42,
          screenMaterial(1500, 420, (g) => {
            g.fillStyle = '#07100a';
            g.fillRect(0, 0, 1500, 420);
            words(g, 'FM 91.0', 70, 270, 'italic 900 230px Saira', NEON);
            for (let i = 0; i < 9; i += 1) {
              g.fillStyle = NEON;
              const bar2 = 60 + ((i * 97) % 220);
              g.fillRect(1060 + i * 42, 350 - bar2, 26, bar2);
            }
          }),
        ),
        0.25,
        0.13,
        0.092,
      ),
      at(disc(0.3, 0.22, M.chrome, 0.04), -1.05, 0, 0.17),
      at(hoop(0.31, 0.34, 0.05, M.neonMetal), -1.05, 0, 0.1),
      ...Array.from({ length: 6 }, (_, i) =>
        at(box(0.22, 0.13, 0.05, M.dark, 0.02), -0.37 + i * 0.26, -0.25, 0.1),
      ),
      at(box(0.24, 0.5, 0.05, M.dark, 0.02), 1.27, 0, 0.1),
      at(box(2.7, 0.76, 1.6, M.steel, 0.03), 0, 0, -0.88),
    ),
    -0.1,
    0.45,
    0,
  );
const eyeCam = () =>
  group(
    ring(0.0001, 0.34, -0.4, 0.2, M.gloss, 0.04),
    at(turn(lensEye(0.3), -PI / 2), 0, 0.22, 0),
    ring(0.335, 0.355, -0.05, 0.02, M.neonMetal),
  );
export const roundCamera = () =>
  group(
    stand(
      turn(group(turn(eyeCam(), PI / 2), at(box(0.7, 0.06, 0.4, M.steel, 0.02), 0, 0.36, -0.1)), 0, 0.3, 0),
      -0.6,
      0.2,
    ),
    stand(
      turn(group(turn(eyeCam(), PI / 2), at(box(0.7, 0.06, 0.4, M.steel, 0.02), 0, 0.36, -0.1)), 0, 0.5, 0),
      0.75,
      -0.4,
    ),
    tube(
      [
        [-0.75, 0.3, -0.2],
        [-0.9, 0.1, -0.9],
        [0, 0.05, -1.3],
        [1.3, 0.05, -1.1],
        [1.7, 0.05, -0.2],
        [1.5, 0.05, 0.5],
      ],
      0.04,
      M.rubber,
    ),
  );
export const roundView = () => {
  const cam = () => turn(size(eyeCam(), 0.8), PI / 2);
  return group(
    stand(
      turn(
        group(
          box(1.7, 0.36, 1.1, M.gloss, 0.05),
          at(box(1.0, 0.02, 0.06, M.light, 0.005), 0, 0.18, 0.2),
          ...[-0.55, -0.18, 0.18, 0.55].map((x) => at(box(0.22, 0.16, 0.06, M.chrome, 0.02), x, 0, 0.56)),
        ),
        0,
        0.3,
        0,
      ),
      0,
      -0.6,
    ),
    ...[0, 1, 2, 3].map((i) => stand(turn(cam(), 0, 0.3, 0), -1.1 + i * 0.75, 0.75 - i * 0.12)),
  );
};
export const mirrorScreen = (rear = true) => {
  const outline = roundRect(3.4, 0.95, 0.34);
  const view = screenMaterial(1600, 440, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 440);
    sky.addColorStop(0, '#0d1216');
    sky.addColorStop(0.5, '#2a343b');
    sky.addColorStop(0.52, '#15191c');
    sky.addColorStop(1, '#0a0c0e');
    g.fillStyle = sky;
    g.fillRect(0, 0, 1600, 440);
    for (const [x, colour] of [
      [420, NEON],
      [1180, NEON],
    ]) {
      g.strokeStyle = colour;
      g.lineWidth = 16;
      g.beginPath();
      g.moveTo(800 + (x - 800) * 0.25, 235);
      g.lineTo(x, 440);
      g.stroke();
    }
    words(g, 'REC', 1400, 90, '800 60px Saira', INK);
    words(g, '9:41', 80, 90, '800 60px Saira', INK);
  });
  return turn(
    group(
      cut(outline, 0.2, M.gloss, { bevel: 0.05 }),
      at(plate(2.95, 0.8, view), 0, 0, 0.102),
      at(box(0.3, 0.5, 0.2, M.black, 0.05), 0, 0.5, -0.2),
      at(lensEye(0.16), 1.0, 0.62, -0.02),
      rear &&
        at(
          turn(
            size(group(box(0.9, 0.7, 0.6, M.gloss, 0.12), at(lensEye(0.26), 0, 0, 0.32)), 0.62),
            0,
            -0.1,
            0,
          ),
          1.35,
          -0.75,
          0.75,
        ),
    ),
    -0.06,
    0.36,
    0,
  );
};
export const boxDashcam = () =>
  turn(
    group(
      box(1.7, 1.0, 0.5, M.gloss, 0.12),
      at(lensEye(0.36), -0.32, 0, 0.28),
      at(hoop(0.37, 0.4, 0.04, M.neonMetal), -0.32, 0, 0.26),
      ...[-0.18, -0.06, 0.06, 0.18].map((y) => at(box(0.42, 0.04, 0.03, M.dark, 0.01), 0.5, y, 0.25)),
      at(rod(0.12, 0.3, M.chrome), 0, 0.62),
      at(turn(ring(0.0001, 0.5, 0, 0.14, M.black, 0.04), -0.3), 0, 0.78, -0.05),
    ),
    0,
    -0.36,
    0,
  );
const speaker = (r, cone = M.black) =>
  group(
    hoop(r * 0.86, r, 0.12, M.gloss, 0.03),
    turn(
      lathe(
        [
          [r * 0.88, 0.06],
          [r * 0.8, 0.12],
          [r * 0.72, 0.06],
          [r * 0.3, -0.2],
          [0.0001, -0.2],
        ],
        cone,
        { bevel: 0.02 },
      ),
      PI / 2,
    ),
    at(hoop(r * 0.73, r * 0.76, 0.03, M.neonMetal), 0, 0, 0.07),
    at(size(ball(r * 0.24, M.chrome), 1, 1, 0.6), 0, 0, -0.12),
    ...ringOf(4, r * 0.94, 0.07, () => disc(0.035, 0.03, M.chrome, 0.005), PI / 4),
    at(disc(r * 0.5, 0.5, M.dark, 0.05), 0, 0, -0.45),
  );
export const speakers = () =>
  group(
    stand(turn(speaker(0.95), 0, 0.42, 0), -0.6, 0.2),
    stand(turn(speaker(0.95), 0, 0.42, 0), 1.25, -0.6),
  );
export const subwoofer = () =>
  turn(
    group(
      cut(
        polygon([
          [-0.75, -1.05],
          [0.65, -1.05],
          [0.4, 1.05],
          [-0.75, 1.05],
        ]),
        2.7,
        M.charcoal,
        { bevel: 0.04 },
      ).rotateY(-PI / 2),
      at(turn(speaker(0.86, M.carbon), -0.118), 0, 0, 0.56),
      ...[-1, 1].flatMap((x) =>
        [-1, 1].map((y) => at(box(0.26, 0.26, 0.3, M.chrome, 0.05), x * 1.3, y * 1.0, 0.52 - y * 0.1)),
      ),
    ),
    0,
    0.4,
    0,
  );
export const amplifier = () =>
  turn(
    group(
      box(2.7, 0.5, 1.8, M.gunmetal, 0.05),
      ...Array.from({ length: 15 }, (_, i) =>
        at(box(2.6, 0.12, 0.05, M.dark, 0.015), 0, 0.28, -0.8 + i * 0.114),
      ),
      at(box(1.3, 0.16, 0.8, M.gloss, 0.03), 0, 0.29, 0),
      at(
        turn(
          plate(
            1.1,
            0.5,
            printed(1100, 500, (g, w, h) => {
              g.fillStyle = DARK;
              g.fillRect(0, 0, w, h);
              headline(g, '4 CHANNEL', 60, 270, 940, 210);
              dashes(g, 50, 330, 900, 50);
            }),
          ),
          -PI / 2,
        ),
        0,
        0.373,
        0,
      ),
      ...Array.from({ length: 8 }, (_, i) =>
        at(box(0.18, 0.2, 0.08, i < 2 ? M.neonMetal : M.brass, 0.02), -1.0 + i * 0.24, -0.02, 0.9),
      ),
      ...[0, 1, 2].map((i) => at(disc(0.07, 0.06, M.chrome), 0.98 + i * 0.14, 0, 0.92)),
    ),
    0,
    0.45,
    0,
  );
export const tweeters = () => {
  const one = () =>
    group(
      turn(speaker(0.5), -0.5),
      at(
        cut(
          polygon([
            [-0.7, -0.5],
            [0.7, -0.5],
            [0.45, 0.35],
            [-0.45, 0.35],
          ]),
          0.3,
          M.gloss,
          { bevel: 0.06 },
        ),
        0,
        -0.2,
        -0.32,
      ),
    );
  return group(
    stand(turn(one(), 0, 0.4, 0), -0.6, 0.2),
    stand(turn(one(), 0, 0.4, 0), 0.95, -0.45),
    stand(
      turn(
        group(box(0.8, 0.3, 0.6, M.gloss, 0.04), at(box(0.5, 0.02, 0.05, M.light, 0.005), 0, 0.15, 0.1)),
        0,
        0.2,
        0,
      ),
      0.8,
      0.75,
    ),
  );
};

// ---------- Car care ----------
export const polishPads = () => {
  const pad = (material, r = 0.8) =>
    group(
      ring(0.0001, r, 0, 0.34, material, 0.09),
      ...Array.from({ length: 3 }, (_, i) =>
        ring(r * (0.25 + i * 0.2), r * (0.3 + i * 0.2), 0.33, 0.352, M.charcoal),
      ),
      ring(0.0001, r * 0.94, -0.06, 0, M.dark),
    );
  return group(
    stand(pad(M.charcoal), -0.5, -0.3),
    at(stand(pad(M.charcoal, 0.76), -0.45, -0.28), -0.45, 0.47, -0.28),
    stand(turn(pad(M.neon), PI / 2 - 0.3, 0, -0.35), 1.15, 0.3),
  );
};
export const towels = () => {
  const cloth = new THREE.MeshPhysicalMaterial({
    color: '#2f3338',
    roughness: 1,
    sheen: 1,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color('#9ba3ab'),
  });
  const green = new THREE.MeshPhysicalMaterial({
    color: '#6cc008',
    roughness: 1,
    sheen: 0.6,
    sheenColor: new THREE.Color('#d8ff7a'),
  });
  const folded = (material) =>
    group(...[0, 1, 2].map((i) => at(box(1.9 - i * 0.02, 0.13, 1.3, material, 0.062), 0, i * 0.12)));
  return turn(
    group(
      folded(cloth),
      at(turn(folded(green), 0, 0.05, 0), 0.02, 0.38),
      at(turn(folded(cloth), 0, -0.05, 0), 0, 0.76),
      at(turn(rod(0.26, 1.5, green, 0.08), PI / 2, 0, 0.2), 1.45, 0.1, 0.1),
    ),
    0,
    0.45,
    0,
  );
};
export const washKit = () =>
  group(
    stand(
      group(
        lathe(
          [
            [0.0001, -0.8],
            [0.68, -0.8],
            [0.86, 0.72],
            [0.92, 0.76],
            [0.92, 0.84],
            [0.82, 0.84],
            [0.66, -0.7],
          ],
          M.gloss,
        ),
        ring(0.76, 0.815, 0.05, 0.16, M.neonMetal),
        tube(
          Array.from({ length: 24 }, (_, i) => [
            cos((i / 23) * PI) * 0.9,
            0.7 + sin((i / 23) * PI) * 0.75,
            sin((i / 23) * PI) * -0.45,
          ]),
          0.03,
          M.chrome,
        ),
      ),
      -0.35,
      -0.3,
    ),
    stand(
      turn(
        group(
          ...Array.from({ length: 150 }, (_, i) => {
            const y = 1 - (i / 149) * 2;
            const r = Math.sqrt(1 - y * y);
            const a = i * 2.4;
            return at(
              turn(size(ball(0.11, M.neon), 1, 1.5, 1), a, a * 0.7, 0),
              cos(a) * r * 0.62,
              y * 0.3,
              sin(a) * r * 0.45,
            );
          }),
          size(ball(0.6, M.charcoal), 1, 0.5, 0.72),
        ),
        0,
        0.3,
        0,
      ),
      1.0,
      0.65,
    ),
  );
export const ceramicKit = () => {
  const face = (title, small) =>
    printed(700, 900, (g, w, h) => {
      g.fillStyle = DARK;
      g.fillRect(0, 0, w, h);
      headline(g, title, 60, 420, 580, 230);
      dashes(g, 44, 490, 560, 50);
      words(g, small, 64, 640, '700 58px Saira', MUTED);
    });
  return group(
    stand(
      turn(
        group(
          box(1.25, 1.7, 0.6, M.gloss, 0.03),
          at(plate(1.12, 1.5, face('CERAMIC', 'COATING KIT')), 0, 0, 0.302),
        ),
        0,
        0.35,
        0,
      ),
      -0.45,
      -0.35,
    ),
    stand(
      group(
        ring(0.0001, 0.3, -0.5, 0.3, M.glass),
        ring(0.0001, 0.26, -0.46, 0.1, M.neon),
        ring(0.0001, 0.17, 0.3, 0.62, M.gloss),
      ),
      0.75,
      0.15,
    ),
    stand(turn(box(0.7, 0.24, 0.42, M.charcoal, 0.05), 0, -0.3, 0), 0.35, 0.85),
  );
};
/** A car under a fitted cover: the car's height along its length, rounded off at the sides. */
export const carCover = () => {
  const cloth = new THREE.MeshPhysicalMaterial({
    color: '#2a2e33',
    roughness: 0.55,
    sheen: 0.7,
    sheenColor: new THREE.Color('#aeb6bd'),
    side: THREE.DoubleSide,
  });
  const roof = new THREE.CatmullRomCurve3(
    [
      [-2.2, 0.55],
      [-2.12, 0.78],
      [-1.5, 0.9],
      [-0.95, 0.98],
      [-0.4, 1.36],
      [0.3, 1.43],
      [0.95, 1.33],
      [1.55, 1.03],
      [2.05, 0.96],
      [2.2, 0.6],
    ].map(([x, y]) => V3(x, y, 0)),
  );
  const steps = 220;
  const around2 = 90;
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const p = roof.getPoint(i / steps);
    const end = Math.min(1, (2.24 - Math.abs(p.x)) / 0.5);
    const half = 0.92 * (0.72 + 0.28 * Math.sqrt(Math.max(0, end)));
    const cabin = Math.max(0, p.y - 0.95) * 0.5;
    for (let k = 0; k <= around2; k += 1) {
      const a = (k / around2) * PI;
      const up = sin(a) ** 0.42;
      const fold = (1 - up) * 0.035 * sin(p.x * 17 + 3 * sin(p.x * 3));
      const wide = half * (1 + (1 - up) * 0.05) - cabin * up + fold;
      points.push(V3(p.x, 0.06 + (p.y - 0.06) * up, Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.5 * wide));
    }
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const index = [];
  const row = around2 + 1;
  for (let i = 0; i < steps; i += 1)
    for (let k = 0; k < around2; k += 1) {
      const a = i * row + k;
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  for (const i of [0, steps])
    for (let k = 1; k < around2; k += 1) index.push(i * row, i * row + k, i * row + k + 1);
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const hem = (side) =>
    tube(
      Array.from({ length: 45 }, (_, i) => {
        const p = points[Math.round((i / 44) * steps) * row + (side > 0 ? 0 : around2)];
        return [p.x, 0.07, p.z + side * 0.015];
      }),
      0.028,
      M.neon,
    );
  return turn(group(mesh(geometry, cloth), hem(1), hem(-1)), 0, 0.5, 0);
};
export const coverBag = () =>
  turn(
    group(
      bar(
        roundLoop(0.62, 0.58),
        1.15,
        new THREE.MeshPhysicalMaterial({
          color: '#24282c',
          roughness: 0.7,
          sheen: 0.6,
          sheenColor: new THREE.Color('#9ba3ab'),
        }),
        { plump: true },
      ),
      ...[-0.55, 0.55].map((x) => at(turn(ring(0.6, 0.65, -0.05, 0.05, M.neon), 0, 0, PI / 2), x)),
      tube(
        [
          [-0.55, 0.62, 0.1],
          [-0.35, 1.0, 0.1],
          [0.35, 1.0, 0.1],
          [0.55, 0.62, 0.1],
        ],
        0.05,
        M.rubber,
      ),
      at(
        plate(
          0.86,
          0.42,
          printed(860, 420, (g, w, h) => {
            g.fillStyle = DARK;
            g.fillRect(0, 0, w, h);
            headline(g, 'COVER', 50, 230, 760, 220);
            dashes(g, 40, 290, 720, 44);
          }),
        ),
        0,
        0,
        0.7,
      ),
    ),
    0,
    0.4,
    0,
  );
export const sunshade = () => {
  const foil = new THREE.MeshPhysicalMaterial({ color: '#cfd3d8', metalness: 1, roughness: 0.3 });
  const folds = Array.from({ length: 11 }, (_, i) => [-2.0 + i * 0.4, (i % 2) * 0.22]);
  return turn(
    group(
      ...folds.slice(0, -1).map(([x, z], i) => {
        const [x1, z1] = folds[i + 1];
        const angle = Math.atan2(z1 - z, x1 - x);
        const tall = 1.55 - Math.abs(i - 4.5) * 0.05;
        return at(
          turn(box(0.455, tall, 0.035, foil, 0.012), 0, -angle, 0),
          (x + x1) / 2,
          tall / 2,
          (z + z1) / 2,
        );
      }),
      ...[0, 10].map((i) => at(box(0.05, 1.33, 0.07, M.neon, 0.015), folds[i][0], 0.67, folds[i][1])),
    ),
    0,
    0.35,
    0,
  );
};
export const wheelCovers = () => {
  const one = () =>
    group(
      turn(
        lathe(
          [
            [0.0001, 0.3],
            [0.9, 0.3],
            [1.08, 0.2],
            [1.12, 0],
            [1.08, -0.3],
            [0.9, -0.34],
          ],
          M.leather,
          { bevel: 0.05 },
        ),
        PI / 2,
      ),
      at(hoop(0.86, 0.9, 0.03, M.neon), 0, 0, 0.3),
      at(
        mesh(
          new THREE.CircleGeometry(0.62, 80),
          printed(900, 900, (g) => {
            g.fillStyle = '#17191b';
            g.fillRect(0, 0, 900, 900);
            headline(g, 'SPARE', 450, 470, 700, 240, INK, 'center');
            dashes(g, 150, 530, 580, 50);
          }),
        ),
        0,
        0,
        0.306,
      ),
    );
  return stand(turn(one(), 0, 0.45, 0));
};

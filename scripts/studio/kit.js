// Shapes, materials and textures shared by the parts in parts.js. Runs in the browser page that
// scripts/studio-pictures.mjs opens. Every part is black, graphite or chrome with ONE neon component.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const TAU = Math.PI * 2;
const V2 = (x, y) => new THREE.Vector2(x, y);
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- Textures ----------
function canvas(width, height, draw) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  draw(element.getContext('2d'), width, height);
  return element;
}
function texture(element, { colour = false, repeat } = {}) {
  const map = new THREE.CanvasTexture(element);
  map.anisotropy = 16;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  if (repeat) map.repeat.set(...repeat);
  if (colour) map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
let seed = 7;
export const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const reseed = (value) => (seed = value);

const speckle = (amount, base = 128, scale = 1) =>
  canvas(512, 512, (g, w, h) => {
    const image = g.createImageData(w, h);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = base + (random() - 0.5) * amount;
      image.data.set([v, v, v, 255], i);
    }
    g.putImageData(image, 0, 0);
    if (scale > 1) g.drawImage(g.canvas, 0, 0, w / scale, h / scale, 0, 0, w, h);
  });
/** Fine lines across v: on a lathe-made shape these are the marks a turning tool leaves. */
const turnedLines = canvas(8, 1024, (g, w, h) => {
  for (let y = 0; y < h; y += 1) {
    const v = 128 + (random() - 0.5) * 90;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(0, y, w, 1);
  }
});
/** The same marks as rings, for flat faces. */
const ringLines = canvas(2048, 2048, (g, w) => {
  g.fillStyle = '#808080';
  g.fillRect(0, 0, w, w);
  for (let r = 1; r < w / 2; r += 1.5) {
    const v = 128 + (random() - 0.5) * 110;
    g.strokeStyle = `rgb(${v},${v},${v})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(w / 2, w / 2, r, 0, TAU);
    g.stroke();
  }
});
const weave = canvas(64, 64, (g) => {
  const cell = (x, y, lift) => {
    const fill = lift ? g.createLinearGradient(x, y, x + 16, y) : g.createLinearGradient(x, y, x, y + 16);
    fill.addColorStop(0, '#0b0c0d');
    fill.addColorStop(0.5, lift ? '#3a3d42' : '#23262a');
    fill.addColorStop(1, '#0b0c0d');
    g.fillStyle = fill;
    g.fillRect(x, y, 16, 16);
  };
  for (let y = 0; y < 4; y += 1) for (let x = 0; x < 4; x += 1) cell(x * 16, y * 16, (x + y) % 4 < 2);
});
const rustSpots = (colour) =>
  canvas(1024, 1024, (g, w, h) => {
    g.fillStyle = colour ? '#4a403a' : '#d8d8d8';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i += 1) {
      const tone = colour
        ? ['#2b2320', '#6b4630', '#7d5236', '#3a322d', '#5b5450', '#1f1b19'][Math.floor(random() * 6)]
        : `rgb(${(random() * 255) | 0},0,0)`.replace(',0,0', `,${150},${150}`);
      g.globalAlpha = 0.05 + random() * 0.3;
      g.fillStyle = tone;
      g.beginPath();
      g.arc(random() * w, random() * h, 2 + random() ** 3 * 60, 0, TAU);
      g.fill();
    }
  });
const grain = texture(speckle(70), { repeat: [3, 3] });
const leatherBump = texture(speckle(200, 128, 5), { repeat: [3, 3] });

// ---------- Materials ----------
const make = (options) => new THREE.MeshPhysicalMaterial(options);
export const M = {
  chrome: make({ color: '#e8eaee', metalness: 1, roughness: 0.09 }),
  steel: make({ color: '#b9bcc2', metalness: 1, roughness: 0.32, roughnessMap: grain }),
  turned: make({
    color: '#c9ccd2',
    metalness: 1,
    roughness: 0.26,
    bumpMap: texture(turnedLines),
    bumpScale: 0.35,
  }),
  face: make({ color: '#c6c9cf', metalness: 1, roughness: 0.27, bumpScale: 0.5 }),
  dark: make({ color: '#4b4f56', metalness: 1, roughness: 0.38, roughnessMap: grain }),
  cast: make({ color: '#5d6167', metalness: 0.85, roughness: 0.62, bumpMap: grain, bumpScale: 0.9 }),
  gunmetal: make({
    color: '#6a6f77',
    metalness: 1,
    roughness: 0.24,
    clearcoat: 0.6,
    clearcoatRoughness: 0.08,
  }),
  black: make({ color: '#131518', roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.22 }),
  gloss: make({ color: '#0a0b0c', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 }),
  matt: make({ color: '#1a1c1f', roughness: 0.62, bumpMap: grain, bumpScale: 0.3 }),
  rubber: make({ color: '#111214', roughness: 0.74, bumpMap: grain, bumpScale: 0.4 }),
  friction: make({ color: '#33363a', roughness: 0.95, bumpMap: grain, bumpScale: 2.5 }),
  leather: make({
    color: '#17191b',
    roughness: 0.5,
    bumpMap: leatherBump,
    bumpScale: 0.7,
    clearcoat: 0.12,
    clearcoatRoughness: 0.5,
  }),
  ceramic: make({ color: '#f1f2f3', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 }),
  paper: make({ color: '#d9d8d1', roughness: 0.9 }),
  charcoal: make({ color: '#2c2f33', roughness: 0.95 }),
  copper: make({ color: '#d58a55', metalness: 1, roughness: 0.25 }),
  brass: make({
    color: '#d9b45f',
    metalness: 1,
    roughness: 0.2,
    bumpMap: texture(turnedLines),
    bumpScale: 0.3,
  }),
  glass: make({
    color: '#ffffff',
    roughness: 0.02,
    metalness: 0,
    transparent: true,
    opacity: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0,
    envMapIntensity: 2.4,
  }),
  neon: make({ color: '#7fdc0a', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.08 }),
  neonMetal: make({
    color: '#8ee80e',
    metalness: 0.7,
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  }),
  light: new THREE.MeshBasicMaterial({ color: '#d8ff7a', toneMapped: false }),
  white: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
  carbon: make({
    map: texture(weave, { colour: true, repeat: [5, 5] }),
    roughness: 0.4,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
  }),
  rust: make({
    map: texture(rustSpots(true), { colour: true, repeat: [4, 3] }),
    roughness: 0.96,
    metalness: 0.15,
    bumpMap: texture(rustSpots(false), { repeat: [4, 3] }),
    bumpScale: 5,
  }),
};
/** Ring marks need the texture centred on the part: `size` is the face's radius. */
export function faceMaterial(size, options = {}) {
  const map = texture(ringLines);
  map.repeat.set(1 / (size * 2), 1 / (size * 2));
  map.offset.set(0.5, 0.5);
  return make({ color: '#c6c9cf', metalness: 1, roughness: 0.27, bumpMap: map, bumpScale: 0.45, ...options });
}
/** A printed label, screen or dial. */
export const printed = (width, height, draw, options = {}) =>
  make({
    map: texture(canvas(width, height, draw), { colour: true }),
    roughness: 0.35,
    clearcoat: 0.4,
    clearcoatRoughness: 0.2,
    ...options,
  });
export const screenMaterial = (width, height, draw) =>
  new THREE.MeshBasicMaterial({
    map: texture(canvas(width, height, draw), { colour: true }),
    toneMapped: false,
  });

// ---------- Placing ----------
export function group(...children) {
  const node = new THREE.Group();
  node.add(...children.flat().filter(Boolean));
  return node;
}
export const at = (node, x = 0, y = 0, z = 0) => (node.position.set(x, y, z), node);
export const turn = (node, x = 0, y = 0, z = 0) => (node.rotation.set(x, y, z), node);
export const size = (node, x, y = x, z = x) => (node.scale.set(x, y, z), node);
export const around = (count, build, offset = 0) =>
  Array.from({ length: count }, (_, index) => build((index / count) * TAU + offset, index));
/** Copies `build()` round the z axis, each at `radius`. */
export const ringOf = (count, radius, z, build, offset = 0) =>
  around(count, (angle) => at(build(angle), Math.cos(angle) * radius, Math.sin(angle) * radius, z), offset);
export const mesh = (geometry, material) => {
  const node = new THREE.Mesh(geometry, material);
  node.castShadow = !material.transparent && !material.isMeshBasicMaterial;
  node.receiveShadow = !material.isMeshBasicMaterial;
  return node;
};

// ---------- Shapes ----------
/** Cuts each corner with a small bevel, and keeps the faces beside it flat, as a machined edge looks. */
function bevelled(points, bevel) {
  if (!bevel) return points.map(([x, y]) => V2(x, y));
  const out = [];
  points.forEach(([x, y], index) => {
    const here = V2(x, y);
    const before = points[index - 1];
    const after = points[index + 1];
    if (!before || !after) return out.push(here);
    const near = (other, distance) => {
      const target = V2(...other);
      const length = here.distanceTo(target);
      return here.clone().lerp(target, Math.min(distance / length, 0.45));
    };
    out.push(near(before, bevel * 2), near(before, bevel), near(after, bevel), near(after, bevel * 2));
  });
  return out;
}
/** Turned round the y axis from [radius, height] pairs. */
export const lathe = (points, material, { bevel = 0.012, segments = 128, start = 0, length = TAU } = {}) => {
  // The surface has to face outwards whichever way the outline was written down.
  const area = points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + (x * ny - nx * y);
  }, 0);
  const first = points[0];
  const last = points.at(-1);
  // An open outline is closed along the axis, a closed one along itself.
  const isLoop = Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-6;
  const outwards = isLoop ? area > 0 : area + axisArea(first, last) > 0;
  const ordered = outwards ? points : [...points].reverse();
  const outline = bevelled(ordered, bevel);
  const geometry = new THREE.LatheGeometry(outline, segments, start, length);
  // Three gives every point the same share of the texture; share it by distance, so nothing is stretched.
  const along = [0];
  for (let i = 1; i < outline.length; i += 1)
    along.push(along[i - 1] + outline[i].distanceTo(outline[i - 1]));
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setY(i, along[i % outline.length] / along.at(-1));
  return mesh(geometry, material);
};
/** What changes in the area when the outline runs home by way of the axis instead of straight. */
const axisArea = ([ax, ay], [bx, by]) => {
  const straight = bx * ay - ax * by;
  const byAxis = bx * by - ax * ay;
  return byAxis - straight;
};
export const rod = (radius, height, material, bevel = 0.012) =>
  lathe(
    [
      [0.0001, -height / 2],
      [radius, -height / 2],
      [radius, height / 2],
      [0.0001, height / 2],
    ],
    material,
    { bevel },
  );
/** A rod along z, facing the camera. */
export const disc = (radius, depth, material, bevel) =>
  turn(rod(radius, depth, material, bevel), Math.PI / 2);
export const box = (w, h, d, material, radius = 0.04) =>
  mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)), material);
export const ball = (radius, material) => mesh(new THREE.SphereGeometry(radius, 64, 40), material);
export const plate = (w, h, material) => mesh(new THREE.PlaneGeometry(w, h), material);

/** `draw(shape)` in the xy plane, `depth` thick, centred on z. */
export function cut(draw, depth, material, { bevel = 0.02, holes = [], segments = 48 } = {}) {
  const shape = new THREE.Shape();
  draw(shape);
  for (const hole of holes) {
    const path = new THREE.Path();
    hole(path);
    shape.holes.push(path);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: segments,
  });
  geometry.translate(0, 0, -depth / 2 + bevel);
  return mesh(geometry, material);
}
export const circle =
  (radius, x = 0, y = 0) =>
  (path) =>
    path.absarc(x, y, radius, 0, TAU, false);
export const polygon = (points) => (path) => {
  path.moveTo(...points[0]);
  for (const point of points.slice(1)) path.lineTo(...point);
  path.closePath();
};
export const roundRect =
  (w, h, r, x = 0, y = 0) =>
  (path) => {
    const [l, b] = [x - w / 2, y - h / 2];
    path.moveTo(l + r, b);
    path.lineTo(l + w - r, b);
    path.absarc(l + w - r, b + r, r, -Math.PI / 2, 0, false);
    path.lineTo(l + w, b + h - r);
    path.absarc(l + w - r, b + h - r, r, 0, Math.PI / 2, false);
    path.lineTo(l + r, b + h);
    path.absarc(l + r, b + h - r, r, Math.PI / 2, Math.PI, false);
    path.lineTo(l, b + r);
    path.absarc(l + r, b + r, r, Math.PI, Math.PI * 1.5, false);
  };
/** A piece of a ring, from angle a to b. */
export const sector = (inner, outer, a, b) => (path) => {
  path.absarc(0, 0, outer, a, b, false);
  path.absarc(0, 0, inner, b, a, true);
  path.closePath();
};
export const hexagon = (radius) =>
  polygon(around(6, (angle) => [Math.cos(angle) * radius, Math.sin(angle) * radius]));
export const nut = (radius, height, material) =>
  turn(cut(hexagon(radius), height, material, { bevel: radius * 0.09 }), -Math.PI / 2);
export const gearOutline = (teeth, inner, outer) => (path) => {
  const step = TAU / teeth;
  for (let i = 0; i < teeth; i += 1) {
    for (const [part, radius] of [
      [0, inner],
      [0.26, inner],
      [0.38, outer],
      [0.62, outer],
      [0.74, inner],
    ]) {
      const angle = (i + part) * step;
      const point = [Math.cos(angle) * radius, Math.sin(angle) * radius];
      if (i === 0 && part === 0) path.moveTo(...point);
      else path.lineTo(...point);
    }
  }
  path.closePath();
};
export const tube = (points, radius, material, { closed = false, tension = 0.5, segments = 240 } = {}) =>
  mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        points.map((p) => V3(...p)),
        closed,
        'catmullrom',
        tension,
      ),
      segments,
      radius,
      20,
      closed,
    ),
    material,
  );
export const coil = (radius, height, turns, wire, material, taper = 0) =>
  tube(
    Array.from({ length: turns * 24 + 1 }, (_, i) => {
      const t = i / (turns * 24);
      const r = radius * (1 - taper * t);
      // The end coils lie flat, as on a real spring.
      const flat = Math.min(1, Math.max(0, (t * turns - 0.7) / (turns - 1.4)));
      return [Math.cos(t * turns * TAU) * r, (flat - 0.5) * height, Math.sin(t * turns * TAU) * r];
    }),
    wire,
    material,
    { segments: turns * 72 },
  );
export function thread(radius, height, material, pitch = 0.035) {
  const points = [];
  const count = Math.round(height / pitch);
  for (let i = 0; i <= count * 2; i += 1)
    points.push([radius * (i % 2 ? 1 : 0.9), -height / 2 + (i / (count * 2)) * height]);
  return lathe(points, material, { bevel: 0, segments: 96 });
}
/** Moves an outline [[x, y]…] along `path(t)`, which gives {p, x, y}: a position and the outline's two axes. */
export function sweep(outline, path, steps, material, { closed = true, caps = true } = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const ring = outline.length;
  for (let s = 0; s <= steps; s += 1) {
    const { p, x, y } = path(s / steps);
    outline.forEach(([a, b], i) => {
      positions.push(p.x + x.x * a + y.x * b, p.y + x.y * a + y.y * b, p.z + x.z * a + y.z * b);
      uvs.push(s / steps, i / ring);
    });
  }
  const last = closed ? ring : ring - 1;
  for (let s = 0; s < steps; s += 1)
    for (let i = 0; i < last; i += 1) {
      const [a, b] = [s * ring + i, s * ring + ((i + 1) % ring)];
      indices.push(a, b, a + ring, b, b + ring, a + ring);
    }
  if (closed && caps)
    for (const s of [0, steps]) {
      const faces = THREE.ShapeUtils.triangulateShape(
        outline.map(([a, b]) => V2(a, b)),
        [],
      );
      for (const [a, b, c] of faces) indices.push(s * ring + a, s * ring + b, s * ring + c);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const both = material.clone();
  both.side = THREE.DoubleSide;
  return mesh(geometry, both);
}
/** A smooth closed outline through a few points, for sweep(). */
export const smooth = (points, count = 64) =>
  new THREE.SplineCurve([...points, points[0]].map(([x, y]) => V2(x, y)))
    .getPoints(count)
    .slice(0, -1)
    .map(({ x, y }) => [x, y]);

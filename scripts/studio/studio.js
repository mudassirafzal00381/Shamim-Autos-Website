// A small photo studio: softboxes, a dark glossy floor and a camera. Each picture is the average of many
// frames with the lamp, the sky light and the lens moved a little, which gives soft shadows and smooth edges.
import * as THREE from 'three';
import * as mainParts from './parts.js';
import * as moreParts from './more-parts.js';
import { reseed, random } from './kit.js';

const parts = { ...mainParts, ...moreParts };

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.getContext().getExtension('EXT_float_blend');
document.body.append(renderer.domElement);

function room() {
  const scene = new THREE.Scene();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(14, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.075, 0.077, 0.08), side: THREE.BackSide }),
  );
  scene.add(shell);
  const lamp = (w, h, [x, y, z], strength, colour = '#ffffff') => {
    const node = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(colour).multiplyScalar(strength),
        side: THREE.DoubleSide,
      }),
    );
    node.position.set(x, y, z);
    node.lookAt(0, 0, 0);
    scene.add(node);
  };
  lamp(7, 4.5, [-1, 7, 1.5], 8);
  lamp(2.6, 9, [-7, 2, 3], 9);
  lamp(1.4, 8, [7, 2.5, 1.5], 7);
  lamp(8, 1, [0, 3, -8], 3.2);
  lamp(0.8, 5, [5.5, -0.5, -5.5], 5, '#90f20d');
  lamp(9, 6, [3, 4, 9], 1.1);
  lamp(3, 2, [-3, 1.5, 9], 1.6);
  return scene;
}
const pmrem = new THREE.PMREMGenerator(renderer);
const environment = pmrem.fromScene(room(), 0.012).texture;

function backdrop(width, height, slash, dark) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  const [cx, cy] = [width * (slash?.x ?? 0.5), height * 0.46];
  const fill = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.72);
  fill.addColorStop(0, dark ? '#141618' : '#24272a');
  fill.addColorStop(0.55, dark ? '#0a0b0d' : '#141618');
  fill.addColorStop(1, dark ? '#050607' : '#0b0c0e');
  g.fillStyle = fill;
  g.fillRect(0, 0, width, height);
  if (slash) {
    g.filter = `blur(${height * 0.012}px)`;
    for (const [shift, w, alpha] of [
      [0, 0.05, 0.5],
      [0.1, 0.014, 0.42],
      [-0.07, 0.008, 0.3],
    ]) {
      const x = width * slash.x + shift * height;
      const lean = height * 0.32;
      const bar = g.createLinearGradient(0, 0, 0, height * 0.75);
      bar.addColorStop(0, '#90f20d');
      bar.addColorStop(1, 'rgb(75 223 1 / 0)');
      g.globalAlpha = alpha * (slash.strength ?? 1);
      g.fillStyle = bar;
      g.beginPath();
      g.moveTo(x + lean, -20);
      g.lineTo(x + lean + w * height, -20);
      g.lineTo(x + w * height - lean, height * 0.75);
      g.lineTo(x - lean, height * 0.75);
      g.fill();
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
const fade = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const g = canvas.getContext('2d');
  const fill = g.createRadialGradient(256, 256, 40, 256, 256, 256);
  fill.addColorStop(0, '#fff');
  fill.addColorStop(0.25, '#ccc');
  fill.addColorStop(0.55, '#444');
  fill.addColorStop(1, '#000');
  g.fillStyle = fill;
  g.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(canvas);
})();

/**
 * shot: { part, args, width, height, az, el, fill, x, y, look, samples, slash, dark, bloom, rolls }
 * az/el: where the camera stands, in degrees. fill: how much of the frame the part takes.
 * x/y: where its middle sits in the frame, -1 to 1. zoom + look: a close-up of one spot on the part.
 */
window.shoot = async (shot) => {
  await document.fonts.load('italic 900 40px Saira');
  await document.fonts.load('700 40px Saira');
  reseed(11);
  const { width, height, samples = 48 } = shot;
  renderer.setPixelRatio(1);
  renderer.setSize(width, height);
  const scene = new THREE.Scene();
  scene.background = backdrop(width, height, shot.slash, shot.dark);
  scene.environment = environment;
  scene.environmentIntensity = 1;
  scene.environmentRotation.y = THREE.MathUtils.degToRad(24 - (shot.az ?? 0));

  const model = parts[shot.part](...(shot.args ?? []));
  const subject = typeof model === 'function' ? model() : model;
  const holder = new THREE.Group();
  holder.add(subject);
  holder.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(subject, true);
  const middle = box.getCenter(new THREE.Vector3());
  const radius = box.getSize(new THREE.Vector3()).length() / 2;
  subject.position.sub(new THREE.Vector3(middle.x, box.min.y, middle.z));
  holder.scale.setScalar(1 / radius);
  scene.add(holder);

  const mirror = holder.clone(true);
  mirror.scale.y *= -1;
  mirror.traverse((node) => {
    node.castShadow = false;
  });
  mirror.position.y = -0.002;
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 96),
    new THREE.MeshStandardMaterial({
      color: '#07080a',
      roughness: 0.55,
      transparent: true,
      opacity: 0.9,
      alphaMap: fade,
      envMapIntensity: 0.22,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.renderOrder = -1;
  if (!shot.noFloor) scene.add(mirror, floor);

  const shadowed = (intensity) => {
    const light = new THREE.DirectionalLight('#ffffff', intensity);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    Object.assign(light.shadow.camera, {
      left: -1.7,
      right: 1.7,
      top: 1.7,
      bottom: -1.7,
      near: 0.5,
      far: 12,
    });
    light.shadow.bias = -0.0006;
    light.shadow.normalBias = 0.006;
    light.target.position.set(0, 0.35, 0);
    scene.add(light, light.target);
    return light;
  };
  const key = shadowed(2.1);
  const sky = shadowed(1.5);
  const rim = new THREE.PointLight('#90f20d', 5, 0, 2);
  rim.intensity = 3;
  const side = THREE.MathUtils.degToRad((shot.az ?? 0) - 24);
  // The lamps go round with the camera, so the green edge stays behind the part.
  const facing = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), side);
  rim.position.copy(facing(1.9, 0.6, -1.7));
  scene.add(rim);

  // Frame the part: move the camera back until every corner is inside.
  scene.updateMatrixWorld(true);
  const camera = new THREE.PerspectiveCamera(shot.fov ?? 22, width / height, 0.1, 60);
  const [az, el] = [THREE.MathUtils.degToRad(shot.az ?? 0), THREE.MathUtils.degToRad(shot.el ?? 14)];
  const size = new THREE.Box3().setFromObject(holder, true);
  const target = size.getCenter(new THREE.Vector3());
  const towards = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const points = [];
  holder.traverse((node) => {
    if (!node.isMesh) return;
    const at = node.geometry.attributes.position;
    const step = Math.max(1, Math.floor(at.count / 160));
    for (let i = 0; i < at.count; i += step)
      points.push(new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(node.matrixWorld));
  });
  const place = (distance) => {
    camera.position.copy(target).addScaledVector(towards, distance);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    const bounds = new THREE.Box2();
    for (const point of points) {
      const p = point.clone().project(camera);
      bounds.expandByPoint(new THREE.Vector2(p.x, p.y));
    }
    return bounds;
  };
  let [near, far] = [1, 40];
  const fill = shot.fill ?? 0.72;
  let bounds;
  for (let i = 0; i < 26; i += 1) {
    const distance = (near + far) / 2;
    bounds = place(distance);
    const span = bounds.getSize(new THREE.Vector2());
    if (Math.max(span.x / (shot.fillX ?? fill), span.y / fill) / 2 > 1) near = distance;
    else far = distance;
  }
  const centre = bounds.getCenter(new THREE.Vector2());
  const zoom = shot.zoom ?? 1;
  const look = shot.look ?? [0, 0];
  const span = bounds.getSize(new THREE.Vector2());
  // The spot to show, in the frame's own units, then where it should sit.
  const spot = [centre.x + (look[0] * span.x) / 2, centre.y + (look[1] * span.y) / 2];
  const offset = [
    ((spot[0] * zoom - (shot.x ?? 0)) * width) / 2,
    (-(spot[1] * zoom - (shot.y ?? 0)) * height) / 2,
  ];
  const [fullW, fullH] = [width * zoom, height * zoom];
  const base = [(fullW - width) / 2 + offset[0], (fullH - height) / 2 + offset[1]];
  const home = camera.position.clone();
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);

  const frame = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 0 });
  const sum = new THREE.WebGLRenderTarget(width, height, { type: THREE.FloatType, depthBuffer: false });
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = (material) => {
    const s = new THREE.Scene();
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    q.frustumCulled = false;
    s.add(q);
    return s;
  };
  const adding = quad(
    new THREE.ShaderMaterial({
      uniforms: { map: { value: frame.texture }, w: { value: 1 / samples } },
      vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'uniform sampler2D map; uniform float w; varying vec2 u; void main(){ vec3 c=min(texture2D(map,u).rgb, vec3(6.)); gl_FragColor=vec4(c*w, w);}',
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      depthTest: false,
      depthWrite: false,
    }),
  );
  renderer.setRenderTarget(sum);
  renderer.setClearColor('#000000', 0);
  renderer.clear();
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = true;

  for (let i = 0; i < samples; i += 1) {
    const spread = () => random() * 2 - 1;
    key.position
      .copy(facing(-2.4 + spread() * 0.9, 4 + spread() * 0.5, 2.6 + spread() * 0.9))
      .add(key.target.position);
    const a = random() * Math.PI * 2;
    const r = Math.sqrt((i + random()) / samples) * 0.97;
    sky.position
      .set(Math.cos(a) * r, Math.sqrt(1 - r * r) + 0.05, Math.sin(a) * r)
      .normalize()
      .multiplyScalar(5)
      .add(sky.target.position);
    const lens = (shot.lens ?? 0.012) * Math.sqrt(random());
    const b = random() * Math.PI * 2;
    camera.position
      .copy(home)
      .addScaledVector(right, Math.cos(b) * lens)
      .addScaledVector(up, Math.sin(b) * lens);
    const focus = target.clone().addScaledVector(towards, shot.focus ?? 0.35);
    // Keep the frame still at the focus distance.
    camera.position.copy(home);
    camera.lookAt(target);
    camera.position.addScaledVector(right, Math.cos(b) * lens).addScaledVector(up, Math.sin(b) * lens);
    const depth = home.distanceTo(focus);
    const pixels = (height * zoom) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * depth);
    camera.setViewOffset(
      fullW,
      fullH,
      base[0] - Math.cos(b) * lens * pixels + random() - 0.5,
      base[1] + Math.sin(b) * lens * pixels + random() - 0.5,
      width,
      height,
    );
    mirror.rotation.set(spread() * 0.02, 0, spread() * 0.02);
    renderer.autoClear = true;
    renderer.setRenderTarget(frame);
    renderer.render(scene, camera);
    renderer.setRenderTarget(sum);
    renderer.autoClear = false;
    renderer.render(adding, flat);
  }

  const finish = quad(
    new THREE.ShaderMaterial({
      uniforms: { map: { value: sum.texture }, exposure: { value: shot.exposure ?? 1.05 } },
      vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D map; uniform float exposure; varying vec2 u;
    vec3 neutral(vec3 c){ float s=0.76; float d=0.15;  float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float dd=1.-s; float np=1.-dd*dd/(p+dd-s); c*=np/p; float g=1.-1./(d*(p-np)+1.); return mix(c,vec3(np),g); }
    void main(){ vec3 c=neutral(texture2D(map,u).rgb*exposure); c=mix(c*12.92, 1.055*pow(max(c,0.),vec3(1./2.4))-.055, step(.0031308,c)); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5; gl_FragColor=vec4(c+n/160.,1.);}`,
    }),
  );
  renderer.setRenderTarget(null);
  renderer.autoClear = true;
  renderer.render(finish, flat);

  // A little glow round anything that shines.
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const g = out.getContext('2d');
  g.drawImage(renderer.domElement, 0, 0);
  const bloom = shot.bloom ?? 0;
  if (bloom) {
    const hot = document.createElement('canvas');
    hot.width = width;
    hot.height = height;
    const h = hot.getContext('2d');
    h.filter = 'brightness(0.62) contrast(5)';
    h.drawImage(renderer.domElement, 0, 0);
    g.globalCompositeOperation = 'screen';
    for (const [blur, alpha] of [
      [0.006, 0.5],
      [0.024, 0.45],
      [0.07, 0.4],
    ]) {
      g.filter = `blur(${Math.max(width, height) * blur}px)`;
      g.globalAlpha = alpha * bloom;
      g.drawImage(hot, 0, 0);
    }
  }
  frame.dispose();
  sum.dispose();
  scene.traverse((node) => node.geometry?.dispose());
  return out.toDataURL('image/png');
};
window.studioReady = true;

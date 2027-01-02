import { initProps3D } from './props3d.js?v=51';
// 真 3D 卡通粗描边全量渲染引擎 v11（8 车型 + 37 配件 + 30 涂装 + 13 拉花 + 驱动动效 + 3D 图标 + 60fps 共享离屏 WebGL）
import * as THREE from 'three';
import { GLTFLoader } from './assets-3d/vendor/GLTFLoader.js';

const V = '?v=43';
const BASE = './assets-3d/';
const CAR_KEYS = ['fang', 'sedan', 'beast', 'tyrant', 'pickup', 'truck', 'bus', 'van'];
const PART_KEYS = [
  'dozer', 'cannon', 'spike', 'saw', 'plow', 'ram', 'drill', 'shockRam', 'pierce', 'quakeRam',
  'lightArmor', 'heavyArmor', 'cage', 'reactive', 'spikeArmor', 'shieldGen', 'magShell', 'carbon', 'blastArmor',
  'stdEngine', 'turbo', 'rageEngine', 'nitro', 'electric', 'twinDash', 'regenEngine', 'v8', 'lastStand',
  'offTire', 'wide', 'chains', 'tracks', 'boostTire', 'driftTire', 'slick', 'anchorTire',
];

const BATTLE_CAR_MUL = 0.74;
const CAR_VIS_SCALE = { fang: 1.12, sedan: 1.10, beast: 1.16, tyrant: 1.24, pickup: 1.20, truck: 1.32, bus: 1.36, van: 1.16 };

// ---------- Shared Single WebGL Renderer (Mobile-Optimized) ----------
const offCanvas = document.createElement('canvas');
offCanvas.width = 256;
offCanvas.height = 256;
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas: offCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(256, 256, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
} catch (e) {
  console.warn('[car3d] WebGL unavailable, falling back to 2D:', e);
}

const scene = new THREE.Scene();
const FRUSTUM = 6.2;
const camera = new THREE.OrthographicCamera(-FRUSTUM / 2, FRUSTUM / 2, FRUSTUM / 2, -FRUSTUM / 2, 0.1, 60);
const ISO_PITCH = 0.54;
const ISO_DIST = 18;
function setIsoCamera(frustum = FRUSTUM, pitch = ISO_PITCH, yaw = Math.PI * 0.25, targetY = 0.62) {
  camera.left = -frustum / 2;
  camera.right = frustum / 2;
  camera.top = frustum / 2;
  camera.bottom = -frustum / 2;
  camera.updateProjectionMatrix();
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  camera.position.set(ISO_DIST * cp * Math.sin(yaw), targetY + ISO_DIST * sp, ISO_DIST * cp * Math.cos(yaw));
  camera.lookAt(0, targetY, 0);
}
setIsoCamera();

scene.add(new THREE.HemisphereLight(0xffffff, 0x7b8698, 0.88));
const keyLight = new THREE.DirectionalLight(0xfffdf5, 1.35);
keyLight.position.set(8, 15, 10);
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
fillLight.position.set(-10, 7, -8);
scene.add(fillLight);

const TOON_GRAD = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([132, 132, 132, 255, 208, 208, 208, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

function buildSmoothOutline(srcMesh, thickness = 0.044, color = 0x18181b) {
  const geo = srcMesh.geometry.clone();
  const posAttr = geo.attributes.position;
  const count = posAttr.count;
  const smooth = new Float32Array(count * 3);
  const map = new Map();
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3();
  const keyOf = (i) => ((posAttr.getX(i) * 400) | 0) + ',' + ((posAttr.getY(i) * 400) | 0) + ',' + ((posAttr.getZ(i) * 400) | 0);
  const idx = geo.index;
  const triCount = idx ? idx.count / 3 : count / 3;
  for (let t = 0; t < triCount; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    vA.fromBufferAttribute(posAttr, i0);
    vB.fromBufferAttribute(posAttr, i1);
    vC.fromBufferAttribute(posAttr, i2);
    e1.subVectors(vB, vA);
    e2.subVectors(vC, vA);
    fn.crossVectors(e1, e2);
    for (const vi of [i0, i1, i2]) {
      const k = keyOf(vi);
      let acc = map.get(k);
      if (!acc) { acc = [0, 0, 0]; map.set(k, acc); }
      acc[0] += fn.x; acc[1] += fn.y; acc[2] += fn.z;
    }
  }
  for (let i = 0; i < count; i++) {
    const acc = map.get(keyOf(i)) || [0, 1, 0];
    const len = Math.hypot(acc[0], acc[1], acc[2]) || 1;
    smooth[i * 3] = acc[0] / len;
    smooth[i * 3 + 1] = acc[1] / len;
    smooth[i * 3 + 2] = acc[2] / len;
  }
  geo.setAttribute('aSmoothNormal', new THREE.BufferAttribute(smooth, 3));
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uThickness: { value: thickness } },
    vertexShader: 'attribute vec3 aSmoothNormal; uniform float uThickness; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + aSmoothNormal * uThickness, 1.0); }',
    fragmentShader: 'uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 1.0); }',
  });
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = -1;
  return m;
}

const LINE_MAT_STRONG = new THREE.LineBasicMaterial({ color: 0x18181b, transparent: true, opacity: 0.72 });
const LINE_MAT_SOFT = new THREE.LineBasicMaterial({ color: 0x18181b, transparent: true, opacity: 0.36 });

function stylizeToon(root, outlineT = 0.044, creaseDeg = 34) {
  const mats = {};
  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  for (const m of meshes) {
    const src = m.material;
    const mn = (src && src.name) || '';
    const col = src && src.color ? src.color.clone() : new THREE.Color(0x888888);
    let tm;
    if (mn === 'Glass') {
      tm = new THREE.MeshToonMaterial({ color: 0x263446, gradientMap: TOON_GRAD });
    } else if (mn === 'Headlight' || mn === 'Taillight' || mn === 'ReverseLight' || mn.startsWith('Glow')) {
      tm = new THREE.MeshToonMaterial({
        color: col,
        emissive: src.emissive ? src.emissive.clone() : col.clone().multiplyScalar(0.35),
        gradientMap: TOON_GRAD,
      });
    } else {
      tm = new THREE.MeshToonMaterial({ color: col, map: (src && src.map) || null, gradientMap: TOON_GRAD });
    }
    tm.name = mn;
    m.material = tm;
    if (mn) mats[mn] = tm;

    const t = (mn === 'Headlight' || mn === 'Taillight' || mn === 'ReverseLight') ? 0.016
            : (mn === 'TireRubber' || mn === 'RimSilver') ? 0.032 : outlineT;
    m.add(buildSmoothOutline(m, t, 0x18181b));

    if (mn !== 'TireRubber' && mn !== 'Headlight' && mn !== 'Taillight' && mn !== 'ReverseLight') {
      const edges = new THREE.EdgesGeometry(m.geometry, mn === 'BodyPaint' ? 40 : creaseDeg);
      m.add(new THREE.LineSegments(edges, mn === 'BodyPaint' ? LINE_MAT_SOFT : LINE_MAT_STRONG));
    }
  }
  return mats;
}


const PAINT_ZONE = {
  fang:{low:0.46,belt:0.70,hood:1.05,roof:1.18},
  sedan:{low:0.48,belt:0.76,hood:1.00,roof:1.28},
  beast:{low:0.62,belt:0.92,hood:1.15,roof:1.52},
  tyrant:{low:0.66,belt:0.98,hood:1.20,roof:1.58},
  pickup:{low:0.58,belt:0.88,hood:1.10,roof:1.42},
  truck:{low:0.70,belt:1.12,hood:1.40,roof:1.95},
  bus:{low:0.62,belt:1.02,hood:1.50,roof:1.78},
  van:{low:0.52,belt:0.84,hood:1.15,roof:1.48},
};
function paintFinish(colId){
  const C=(typeof COLORS!=='undefined'&&COLORS[colId])||null;
  if(colId==='chrome'||(C&&C.dyn==='chrome')) return 3;
  if(C&&C.dyn==='iri') return 2;
  if(C&&(C.dyn==='neon'||C.dyn==='lava')) return 4;
  if(colId==='white'||colId==='sakura') return 2;
  if(colId==='black'||colId==='army'||colId==='gray'||(C&&C.pat==='carbon')) return 0;
  if(colId==='green'||colId==='pink'||colId==='yellow'||colId==='orange') return 4;
  return 1;
}
function installPaintZones(mat, k){
  if(!mat || mat.userData.zones) return;
  const Z=PAINT_ZONE[k]||PAINT_ZONE.fang;
  mat.userData.zones=1;
  mat.userData.uFinish={value:1};
  mat.onBeforeCompile=(shader)=>{
    shader.uniforms.uLow={value:Z.low};
    shader.uniforms.uBelt={value:Z.belt};
    shader.uniforms.uHood={value:Z.hood};
    shader.uniforms.uRoof={value:Z.roof};
    shader.uniforms.uFinish=mat.userData.uFinish;
    shader.vertexShader='varying vec3 vLocalP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocalP = transformed;');
    shader.fragmentShader='varying vec3 vLocalP;\nuniform float uLow;\nuniform float uBelt;\nuniform float uHood;\nuniform float uRoof;\nuniform float uFinish;\n'+shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'+
      'float lower = 1.0 - smoothstep(uLow-0.03, uLow+0.05, vLocalP.y);\n'+
      'diffuseColor.rgb *= mix(1.0, 0.52, lower);\n'+
      'float belt = 1.0 - smoothstep(0.035, 0.09, abs(vLocalP.y - uBelt));\n'+
      'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.55 + vec3(0.08), belt * 0.55);\n'+
      'float hood = smoothstep(uHood, uHood+0.25, vLocalP.z) * smoothstep(uLow, uBelt+0.15, vLocalP.y);\n'+
      'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.08, 1.04, 0.96), hood * 0.35);\n'+
      'float roof = smoothstep(uRoof-0.08, uRoof+0.06, vLocalP.y);\n'+
      'diffuseColor.rgb = mix(diffuseColor.rgb, min(vec3(1.0), diffuseColor.rgb * 0.55 + vec3(0.42)), roof * 0.72);\n'
    );
    shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>',
      'float rim = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.0);\n'+
      'if(uFinish < 0.5){ float lum = dot(gl_FragColor.rgb, vec3(0.30, 0.59, 0.11)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(lum), 0.18) * 0.92; }\n'+
      'else if(uFinish < 1.5){ float spec = smoothstep(0.35, 0.72, rim) * (1.0 - smoothstep(0.78, 1.0, rim)); gl_FragColor.rgb += vec3(0.34) * spec + vec3(0.16) * rim; }\n'+
      'else if(uFinish < 2.5){ float pearl = 0.5 + 0.5 * sin(vLocalP.y * 3.2 + vLocalP.z * 1.4); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(1.05, 0.96, 1.08) + vec3(0.06, 0.03, 0.08), pearl * 0.45); gl_FragColor.rgb += vec3(0.22, 0.18, 0.28) * rim; }\n'+
      'else if(uFinish < 3.5){ float hz = fract(vLocalP.y * 2.6 + vLocalP.z * 0.35); float darkB = smoothstep(0.02, 0.10, hz) * (1.0 - smoothstep(0.30, 0.40, hz)); float liteB = smoothstep(0.48, 0.56, hz) * (1.0 - smoothstep(0.66, 0.74, hz)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.16, 0.19, 0.25), darkB * 0.72); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), liteB * 0.85); float band = smoothstep(0.12, 0.42, rim) * (1.0 - smoothstep(0.48, 0.82, rim)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), band * 0.45); }\n'+
      'else { gl_FragColor.rgb = min(vec3(1.0), gl_FragColor.rgb * 1.18 + vec3(0.06, 0.05, 0.0)); gl_FragColor.rgb += diffuseColor.rgb * 0.10; }\n'+
      '#include <dithering_fragment>'
    );
  };
  mat.needsUpdate=true;
}

const PAINT_TEX_CACHE = new Map();
const SOLID_HEX = {
  gray: '#8d949e', red: '#e03c3c', blue: '#2e86de', green: '#5cd448', yellow: '#f7c92a',
  black: '#2d313a', white: '#ebece8', pink: '#f0207f', orange: '#ff7a1a', army: '#5d8f3f',
  teal: '#2ec4c4', grape: '#7b4fd6', sakura: '#ffb3c7', navy: '#244276',
};

function drawWrapOverlay(ctx, S, livId) {
  if (!livId) return;
  const L = (typeof LIVS !== 'undefined' && LIVS[livId]) || null;
  const src = (L && L.src) || livId;
  const col = (L && L.c) || (src === 'roof' ? '#242730' : '#f8fafc');
  ctx.save();
  if (src === 'stripe') {
    ctx.fillStyle = col;
    ctx.fillRect(S * 0.435, 0, S * 0.052, S);
    ctx.fillRect(S * 0.513, 0, S * 0.052, S);
    ctx.fillStyle = 'rgba(24,24,27,0.55)';
    ctx.fillRect(S * 0.430, 0, S * 0.005, S);
    ctx.fillRect(S * 0.565, 0, S * 0.005, S);
  } else if (src === 'band') {
    ctx.fillStyle = col;
    ctx.fillRect(0, S * 0.14, S * 0.16, S * 0.72);
    ctx.fillRect(S * 0.84, S * 0.14, S * 0.16, S * 0.72);
    ctx.fillStyle = 'rgba(24,24,27,0.6)';
    ctx.fillRect(S * 0.155, S * 0.14, S * 0.012, S * 0.72);
    ctx.fillRect(S * 0.833, S * 0.14, S * 0.012, S * 0.72);
  } else if (src === 'number') {
    const drawBadge = (cx, cy, r) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = Math.max(2, r * 0.16);
      ctx.strokeStyle = col === '#f8fafc' ? '#18181b' : col;
      ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.font = '900 ' + Math.round(r * 1.15) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('7', cx, cy + 1);
    };
    drawBadge(S * 0.50, S * 0.76, S * 0.095);
    drawBadge(S * 0.08, S * 0.50, S * 0.075);
    drawBadge(S * 0.92, S * 0.50, S * 0.075);
  } else if (src === 'roof') {
    ctx.fillStyle = col;
    ctx.fillRect(S * 0.26, S * 0.34, S * 0.48, S * 0.34);
    ctx.strokeStyle = 'rgba(24,24,27,0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(S * 0.26, S * 0.34, S * 0.48, S * 0.34);
  }
  ctx.restore();
}

function getPaintTexture(colId, livId, dynPhase = 0) {
  const C = (typeof COLORS !== 'undefined' && COLORS[colId]) || null;
  const isDyn = !!(C && C.dyn);
  const ph = isDyn ? (dynPhase % 8) : 0;
  const key = colId + '|' + (livId || '') + '|' + ph;
  if (PAINT_TEX_CACHE.has(key)) return PAINT_TEX_CACHE.get(key);

  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const ctx = cv.getContext('2d');

  if (isDyn) {
    const f = ph / 8;
    const g = ctx.createLinearGradient(0, 0, S, S);
    if (C.dyn === 'iri') {
      g.addColorStop(0, 'hsl(' + ((f * 360) % 360) + ',85%,72%)');
      g.addColorStop(0.5, 'hsl(' + ((f * 360 + 120) % 360) + ',85%,68%)');
      g.addColorStop(1, 'hsl(' + ((f * 360 + 240) % 360) + ',85%,72%)');
    } else if (C.dyn === 'neon') {
      g.addColorStop(0, '#1e1b4b');
      g.addColorStop(0.45 + 0.1 * Math.sin(f * Math.PI * 2), '#ec4899');
      g.addColorStop(1, '#22d3ee');
    } else if (C.dyn === 'chrome') {
      g.addColorStop(0, '#cbd5e1');
      g.addColorStop(0.35 + 0.2 * Math.sin(f * Math.PI * 2), '#ffffff');
      g.addColorStop(0.7, '#3f4654');
      g.addColorStop(1, '#e2e8f0');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    } else if (C.dyn === 'lava') {
      g.addColorStop(0, '#450a0a');
      g.addColorStop(0.5 + 0.15 * Math.sin(f * Math.PI * 2), '#f97316');
      g.addColorStop(1, '#facc15');
    } else {
      g.addColorStop(0, '#0f172a');
      g.addColorStop(0.5, '#312e81');
      g.addColorStop(1, '#581c87');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    if (C.dyn === 'chrome') { for (let bi = 0; bi < 6; bi++) { ctx.fillStyle = bi % 2 ? 'rgba(255,255,255,0.6)' : 'rgba(15,18,26,0.55)'; ctx.fillRect(0, bi * S / 6, S, S / 12); } }
    if (C.dyn === 'galaxy') {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 42; i++) {
        ctx.fillRect((i * 73 + ph * 17) % S, (i * 137 + ph * 11) % S, (i % 3) + 1, (i % 3) + 1);
      }
    }
  } else if (C && C.pat && window.__v18 && window.__v18.tex) {
    ctx.drawImage(window.__v18.tex(colId), 0, 0, S, S);
  } else {
    ctx.fillStyle = SOLID_HEX[colId] || (C && C.c) || '#8d949e';
    ctx.fillRect(0, 0, S, S);
  }

  String(livId||'').split('+').forEach(id => { if (id) drawWrapOverlay(ctx, S, id); });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.needsUpdate = true;
  if (PAINT_TEX_CACHE.size > 160) {
    const first = PAINT_TEX_CACHE.keys().next().value;
    PAINT_TEX_CACHE.get(first).dispose();
    PAINT_TEX_CACHE.delete(first);
  }
  PAINT_TEX_CACHE.set(key, tex);
  return tex;
}

function makeShieldFX() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.68, 0.08, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.28;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.62, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
  );
  dome.scale.set(0.78, 0.68, 1.06);
  dome.position.y = 0.18;
  g.add(ring, dome);
  g.visible = false;
  return g;
}

function makeNitroFlamesFX() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 1.05, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.set(s * 0.38, -0.06, -0.82);
    const inner = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.64, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.set(s * 0.38, -0.06, -0.62);
    g.add(outer, inner);
  }
  g.visible = false;
  return g;
}

const loader = new GLTFLoader();
const loadGLB = (url) => new Promise((res, rej) => loader.load(url, res, undefined, rej));

const CARS_3D = {};
const PARTS_3D = {};
let SOCKETS_META = {};
let PARTS_META = {};
let READY = false;

const activeStage = new THREE.Group();
scene.add(activeStage);
const sharedShield = makeShieldFX();
activeStage.add(sharedShield);
const sharedNitro = makeNitroFlamesFX();

function mountPartInto(holder, partObj) {
  while (holder.children.length) holder.remove(holder.children[0]);
  if (partObj) holder.add(partObj);
}

const LIVE_PARTS = {};
const LIVE_SIDE_L = {};
const LIVE_SIDE_R = {};
const LIVE_WHEELS = {};
const LIVE_TRACKS = [];

async function boot3D() {
  if (!renderer) return;
  try {
    const [sMeta, pMeta] = await Promise.all([
      fetch(BASE + 'sockets.json' + V).then(r => r.json()),
      fetch(BASE + 'parts_meta.json' + V).then(r => r.json()),
    ]);
    SOCKETS_META = sMeta;
    PARTS_META = pMeta;

    await Promise.all(CAR_KEYS.map(async (k) => {
      const gltf = await loadGLB(BASE + 'cars/car_' + k + '.glb' + V);
      const root = gltf.scene;
      const mats = stylizeToon(root, 0.044, 34);
      if (mats.BodyPaint) installPaintZones(mats.BodyPaint, k);
      const meta = SOCKETS_META[k];
      const wheels = ['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'].map(n => root.getObjectByName(n));
      const steers = ['Steer_FL', 'Steer_FR'].map(n => root.getObjectByName(n));
      const sockets = {};
      for (const sn of ['Socket_Front', 'Socket_Roof', 'Socket_Hood', 'Socket_Rear', 'Socket_SideL', 'Socket_SideR']) {
        sockets[sn] = root.getObjectByName(sn) || new THREE.Group();
      }
      const wheelHolders = wheels.map((w) => {
        const h = new THREE.Group();
        h.position.copy(w.position);
        w.parent.add(h);
        return h;
      });
      const trackHolder = new THREE.Group();
      root.add(trackHolder);

      root.visible = false;
      activeStage.add(root);
      CARS_3D[k] = { root, mats, meta, wheels, steers, sockets, wheelHolders, trackHolder };
    }));

    for (let i = 0; i < PART_KEYS.length; i += 12) {
      await Promise.all(PART_KEYS.slice(i, i + 12).map(async (pid) => {
        const gltf = await loadGLB(BASE + 'parts/part_' + pid + '.glb' + V);
        const proto = gltf.scene;
        const meta = PARTS_META[pid] || { mount: 'front' };
        stylizeToon(proto, 0.036, 28);
        PARTS_3D[pid] = { proto, mount: meta.mount, meta };
        if (meta.mount === 'side') {
          LIVE_SIDE_L[pid] = proto;
          const rClone = proto.clone(true);
          rClone.scale.x = -1;
          LIVE_SIDE_R[pid] = rClone;
        } else if (meta.mount === 'wheel') {
          LIVE_WHEELS[pid] = [proto, proto.clone(true), proto.clone(true), proto.clone(true)];
        } else if (meta.mount === 'tracks') {
          LIVE_TRACKS[0] = proto;
          LIVE_TRACKS[1] = proto.clone(true);
        } else {
          LIVE_PARTS[pid] = proto;
        }
      }));
    }

    READY = true;
    window.__car3dReady = true;
    generatePartThumbnails();
    if (typeof menuCar === 'function') menuCar();
    if (typeof renderGarage === 'function' && typeof $ === 'function' && $('garage') && !$('garage').classList.contains('hide')) renderGarage();
  } catch (err) {
    console.error('[car3d] Boot error:', err);
  }
}

const PART_THUMBS = {};
function renderThumbFor(obj3d) {
  activeStage.visible = false;
  const box = new THREE.Box3().setFromObject(obj3d);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxD = Math.max(size.x, size.y, size.z, 0.4);
  const wrap = new THREE.Group();
  const clone = obj3d.clone(true);
  clone.position.sub(center);
  wrap.add(clone);
  wrap.rotation.y = Math.PI * 0.15;
  scene.add(wrap);

  renderer.setSize(96, 96, false);
  curRenderSize = 96;
  setIsoCamera(maxD * 1.48, 0.48, Math.PI * 0.25, 0);
  renderer.render(scene, camera);
  const url = offCanvas.toDataURL('image/png');
  scene.remove(wrap);
  activeStage.visible = true;
  return url;
}

function generatePartThumbnails() {
  if (!renderer) return;
  for (const pid of PART_KEYS) {
    if (PARTS_3D[pid]) PART_THUMBS[pid] = renderThumbFor(PARTS_3D[pid].proto);
  }
  if (CARS_3D.fang && CARS_3D.fang.wheels[0]) {
    PART_THUMBS.road = renderThumbFor(CARS_3D.fang.wheels[0]);
  }
  window.__car3dThumbs = PART_THUMBS;
  patchGarageIcons();
}

function applyThumb(icEl, pid) {
  if (!icEl || !pid || !PART_THUMBS[pid]) return;
  icEl.style.backgroundImage = 'url(' + PART_THUMBS[pid] + ')';
  icEl.style.backgroundSize = 'contain';
  icEl.style.backgroundPosition = 'center';
  icEl.style.backgroundRepeat = 'no-repeat';
  icEl.innerHTML = '';
}

function patchGarageIcons() {
  if (!Object.keys(PART_THUMBS).length) return;
  document.querySelectorAll('#garage [data-id], #garage [data-craft], #garage [data-fill]').forEach((el) => {
    const pid = el.dataset.id || el.dataset.craft || el.dataset.fill;
    const ic = el.querySelector('.ic i') || (el.closest('.crow') && el.closest('.crow').querySelector('.ic i'));
    applyThumb(ic, pid);
  });
  if (typeof save !== 'undefined' && typeof gKey !== 'undefined' && save.cars && save.cars[gKey]) {
    const eq = save.cars[gKey].equip || {};
    document.querySelectorAll('#garage .gsh[data-open]').forEach((btn) => {
      applyThumb(btn.querySelector('.ic i'), eq[btn.dataset.open]);
    });
    const cmpIc = document.querySelector('#garage .cmpbox .ic i');
    if (cmpIc && typeof gSel !== 'undefined' && gSel && gSel.id) applyThumb(cmpIc, gSel.id);
  }
}

if (typeof renderGarage === 'function') {
  const _origRG = renderGarage;
  renderGarage = function () {
    const ret = _origRG.apply(this, arguments);
    patchGarageIcons();
    return ret;
  };
}


// ---------- Showcase fit: projected 3D bounds (incl. parts / shield / nitro) for garage + menu ----------
let lastBounds = null; // normalized [x0,y0,x1,y1] in offscreen canvas
const _bv = new THREE.Vector3();
function visibleBounds(obj, box) {
  if (!obj.visible) return;
  const g = obj.geometry;
  if (g && (obj.isMesh || obj.isLine || obj.isLineSegments)) {
    if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox;
    for (let c = 0; c < 8; c++) {
      _bv.set(c & 1 ? bb.max.x : bb.min.x, c & 2 ? bb.max.y : bb.min.y, c & 4 ? bb.max.z : bb.min.z).applyMatrix4(obj.matrixWorld).project(camera);
      const x = _bv.x * 0.5 + 0.5, y = 0.5 - _bv.y * 0.5;
      if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y;
      if (x > box[2]) box[2] = x; if (y > box[3]) box[3] = y;
    }
  }
  for (const ch of obj.children) visibleBounds(ch, box);
}
function computeProjectedBounds() {
  activeStage.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  visibleBounds(activeStage, b);
  if (!isFinite(b[0])) return null;
  const m = 0.012; // outline thickness margin
  return [b[0] - m, b[1] - m, b[2] + m, b[3] + m];
}

let curRenderSize = 256;
let lastCarKey = null;

function renderCar3DToCanvas(opts) {
  const {
    k, colorKey = 'gray', livKey = '', heading = 0,
    eq = null, roll = 0, steer = 0, brake = false, rev = false,
    lean = 0, pitch = 0, boosting = false, timeSec = 0,
    size = 256, frustum = FRUSTUM, flash = 0,
  } = opts;

  const entry = CARS_3D[k];
  if (!entry || !renderer) return null;

  if (curRenderSize !== size) {
    renderer.setSize(size, size, false);
    curRenderSize = size;
  }

  if (lastCarKey && lastCarKey !== k && CARS_3D[lastCarKey]) {
    CARS_3D[lastCarKey].root.visible = false;
  }
  const root = entry.root;
  root.visible = true;
  lastCarKey = k;

  const bp = entry.mats.BodyPaint;
  if (bp) {
    if (flash > 0) {
      bp.map = null;
      bp.color.setHex(0xffffff);
      bp.emissive.setHex(0xffffff);
      bp.emissiveIntensity = Math.min(0.85, flash * 4);
    } else {
      const dynPhase = Math.floor(timeSec * 6) % 8;
      bp.map = getPaintTexture(colorKey, livKey, dynPhase);
      if (bp.userData.uFinish) bp.userData.uFinish.value = paintFinish(colorKey);
      bp.color.setHex(0xffffff);
      const C = (typeof COLORS !== 'undefined' && COLORS[colorKey]) || null;
      if (C && C.dyn) {
        bp.emissive.set(C.c || '#222222');
        bp.emissiveIntensity = 0.16;
      } else {
        bp.emissive.setHex(0x000000);
        bp.emissiveIntensity = 0;
      }
    }
    bp.needsUpdate = true;
  }

  if (entry.mats.Taillight) {
    entry.mats.Taillight.emissive.setRGB(brake || rev ? 1.0 : 0.30, brake || rev ? 0.12 : 0.03, brake || rev ? 0.10 : 0.03);
  }
  if (entry.mats.ReverseLight) {
    entry.mats.ReverseLight.emissive.setRGB(rev ? 1.0 : 0.08, rev ? 1.0 : 0.08, rev ? 1.0 : 0.10);
  }

  const sc = entry.meta.scales;
  for (const sn of ['Socket_Front', 'Socket_Roof', 'Socket_Hood', 'Socket_Rear', 'Socket_SideL', 'Socket_SideR']) {
    mountPartInto(entry.sockets[sn], null);
  }
  for (const h of entry.wheelHolders) mountPartInto(h, null);
  mountPartInto(entry.trackHolder, null);
  sharedShield.visible = false;
  sharedNitro.visible = false;
  if (sharedNitro.parent) sharedNitro.parent.remove(sharedNitro);

  let customTire = null;
  let useTracks = false;
  let hasShield = false;
  let hasNitro = false;

  if (eq && eq.length) {
    for (const pid of eq) {
      if (!pid || pid === 'road') continue;
      const pInfo = PARTS_3D[pid];
      if (!pInfo) continue;
      const m = pInfo.mount;
      if (m === 'front') {
        const obj = LIVE_PARTS[pid];
        obj.scale.setScalar(sc.front);
        mountPartInto(entry.sockets.Socket_Front, obj);
        if (pInfo.meta.spin === 'y') {
          const sp = obj.getObjectByName('SpinY');
          if (sp) sp.rotation.y = timeSec * 15.0;
        } else if (pInfo.meta.spin === 'z') {
          const sp = obj.getObjectByName('SpinZ');
          if (sp) sp.rotation.z = timeSec * 16.0;
        }
      } else if (m === 'roof') {
        const obj = LIVE_PARTS[pid];
        obj.scale.setScalar(sc.roof);
        mountPartInto(entry.sockets.Socket_Roof, obj);
        if (pInfo.meta.fx === 'shield') hasShield = true;
      } else if (m === 'hood') {
        const obj = LIVE_PARTS[pid];
        obj.scale.setScalar(sc.hood);
        mountPartInto(entry.sockets.Socket_Hood, obj);
      } else if (m === 'rear') {
        const obj = LIVE_PARTS[pid];
        obj.scale.setScalar(sc.rear);
        mountPartInto(entry.sockets.Socket_Rear, obj);
        if (pInfo.meta.fx === 'nitro' || pInfo.meta.fx === 'electric') hasNitro = true;
      } else if (m === 'side') {
        const oL = LIVE_SIDE_L[pid], oR = LIVE_SIDE_R[pid];
        oL.scale.set(sc.side, sc.side, sc.side);
        oR.scale.set(-sc.side, sc.side, sc.side);
        mountPartInto(entry.sockets.Socket_SideL, oL);
        mountPartInto(entry.sockets.Socket_SideR, oR);
      } else if (m === 'wheel') {
        customTire = pid;
      } else if (m === 'tracks') {
        useTracks = true;
      }
    }
  }

  for (let wi = 0; wi < 4; wi++) {
    const stockW = entry.wheels[wi];
    const holder = entry.wheelHolders[wi];
    if (useTracks) {
      stockW.visible = false;
    } else if (customTire && LIVE_WHEELS[customTire]) {
      stockW.visible = false;
      const cw = LIVE_WHEELS[customTire][wi];
      cw.scale.setScalar(sc.tire);
      cw.rotation.x = roll;
      mountPartInto(holder, cw);
    } else {
      stockW.visible = true;
      stockW.rotation.x = roll;
    }
  }
  if (useTracks && LIVE_TRACKS.length === 2) {
    const tx = entry.meta.wheel_x;
    LIVE_TRACKS[0].position.set(tx, 0, 0);
    LIVE_TRACKS[0].scale.set(1, 1, sc.track_len);
    LIVE_TRACKS[1].position.set(-tx, 0, 0);
    LIVE_TRACKS[1].scale.set(1, 1, sc.track_len);
    entry.trackHolder.add(LIVE_TRACKS[0], LIVE_TRACKS[1]);
  }

  for (const s of entry.steers) s.rotation.y = useTracks ? 0 : steer * 0.38;

  if (hasShield) {
    sharedShield.visible = true;
    sharedShield.rotation.y = timeSec * 1.1;
  }
  if (hasNitro && boosting) {
    sharedNitro.visible = true;
    sharedNitro.scale.set(sc.rear, sc.rear, sc.rear * (0.85 + 0.3 * Math.sin(timeSec * 36)));
    entry.sockets.Socket_Rear.add(sharedNitro);
  }

  root.rotation.set(pitch, heading, lean);

  setIsoCamera(frustum, ISO_PITCH, Math.PI * 0.25, 0.62);
  renderer.render(scene, camera);
  lastBounds = opts.measure ? computeProjectedBounds() : null;
  return offCanvas;
}



// Stable showcase fit: computed once per car/parts/canvas-size change by sampling a full yaw sweep.
const SHOW_FIT = {};
function computeShowcaseFit(opts, cv) {
  const steps = 32;
  const nitroMaxT = Math.PI / 72; // sin(t*36)=1 -> nitro flame at max length
  let L = 0, R = 0, U = 0, D = 0, px = 0.5, py = 0.5;
  for (let n = 0; n < steps; n++) {
    renderCar3DToCanvas({ ...opts, heading: (n / steps) * Math.PI * 2, steer: 0.3, timeSec: nitroMaxT, measure: true });
    const b = lastBounds;
    if (!b) continue;
    _bv.set(0, 0, 0).project(camera);
    px = _bv.x * 0.5 + 0.5; py = 0.5 - _bv.y * 0.5;
    L = Math.max(L, px - b[0]); R = Math.max(R, b[2] - px);
    U = Math.max(U, py - b[1]); D = Math.max(D, b[3] - py);
  }
  const S = Math.min(cv.width * 0.82 / Math.max(0.01, L + R), cv.height * 0.82 / Math.max(0.01, U + D));
  // Place ground-center pivot so the union extent over all angles is centered.
  return { S, ox: cv.width / 2 - (R - L) / 2 * S - px * S, oy: cv.height / 2 - (D - U) / 2 * S - py * S };
}

// ---------- Battle Angle-Quantized 2D Cache (Locks 50-60 FPS on iPhone Safari!) ----------
const BATTLE_CACHE = new Map();
const MAX_CACHE = 280;
function getBattleSprite(c, col, liv, rSize, tSec) {
  const isP = !!c.isP;
  const steps = isP ? 64 : 40; // v14: 64 buckets = 5.6 deg player, 40 = 9 deg AI
  const normH = ((c.h % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const bucket = Math.round((normH / (Math.PI * 2)) * steps) % steps;
  const qH = (bucket / steps) * Math.PI * 2;
  const eqStr = c.eq && c.eq.length ? c.eq.join(',') : '';
  const hasAnim = isP && (eqStr.includes('saw') || eqStr.includes('drill') || eqStr.includes('nitro') || eqStr.includes('twinDash') || eqStr.includes('shieldGen'));
  const animF = hasAnim ? (Math.floor(tSec * 12) % 4) : 0;
  const brk = c.brake ? 1 : 0, rv = c.rev ? 1 : 0, bst = ((c.dash || 0) > 0 || (c.boostT || 0) > 0) ? 1 : 0;
  const fl = (c.flash || 0) > 0 ? 1 : 0;
  const key = c.k + '|' + col + '|' + liv + '|' + eqStr + '|' + bucket + '|' + brk + rv + bst + fl + '|' + animF + '|' + rSize;
  const hit = BATTLE_CACHE.get(key);
  if (hit) return hit;

  const spd = Math.hypot(c.vx || 0, c.vz || 0);
  const lean = (c.alive && Math.abs(c.steer) > 0.15 && spd > 2) ? -c.steer * 0.05 : 0;
  const pitch = c.alive ? (c.brake ? 0.045 : (c.dash > 0 ? -0.05 : 0)) : 0;
  const canvas3d = renderCar3DToCanvas({
    k: c.k, colorKey: col, livKey: liv, heading: qH,
    eq: c.eq || null, roll: (c.roll || 0) * 1.4, steer: isP ? (c.steer || 0) : 0,
    brake: !!c.brake, rev: !!c.rev, lean, pitch,
    boosting: !!bst, timeSec: animF * 0.08, size: rSize, frustum: 6.4, flash: c.flash || 0,
  });
  if (!canvas3d) return null;
  const snap = document.createElement('canvas');
  snap.width = rSize; snap.height = rSize;
  snap.getContext('2d').drawImage(canvas3d, 0, 0);
  if (BATTLE_CACHE.size >= MAX_CACHE) {
    BATTLE_CACHE.delete(BATTLE_CACHE.keys().next().value);
  }
  BATTLE_CACHE.set(key, snap);
  return snap;
}

const AI_COLORS = ['red', 'blue', 'yellow', 'orange', 'green', 'teal', 'grape', 'pink'];

if (typeof drawFull === 'function') {
  const _prevDrawFull = drawFull;
  drawFull = function (c2d, k, cs, i, x, y, sc, rl) {
    if (READY && CARS_3D[k]) {
      let col = (cs && cs.paint && cs.paint.color) || 'gray';
      let liv = (typeof wrapShown==='function' ? wrapShown(cs) : ((cs && cs.paint && cs.paint.livery) || ''));
      const pv = window.__pv && window.__pv();
      if (pv && pv.k === k && cs === save.cars[k]) {
        if (pv.t === 'color') col = pv.id;
      }
      const eq = cs && cs.equip ? Object.values(cs.equip).filter(Boolean) : null;
      const heading = (i / 16) * Math.PI * 2;
      const tSec = performance.now() * 0.001;
      const vis = CAR_VIS_SCALE[k] || 1.12;
      const boost = sc > 1.2 ? vis * 1.10 : vis;
      const drawS = 288 * sc * boost * 0.76;
      const cv0 = c2d.canvas;
      const showcase = !!(cv0 && (cv0.id === 'gPrev' || cv0.id === 'mCarCv'));
      const rOpts = {
        k, colorKey: col, livKey: liv, heading, eq,
        roll: (rl || 0) * 1.2, steer: Math.sin(tSec * 1.2) * 0.3,
        boosting: true, timeSec: tSec, size: sc > 0.9 ? 320 : 192, frustum: 6.4,
      };
      let fitInfo = null;
      if (showcase) {
        const fk = k + '|' + (eq ? eq.slice().sort().join(',') : '') + '|' + cv0.width + 'x' + cv0.height;
        let f = SHOW_FIT[cv0.id];
        if (!f || f.key !== fk) { f = computeShowcaseFit(rOpts, cv0); f.key = fk; SHOW_FIT[cv0.id] = f; }
        fitInfo = f;
      }
      const canvas3d = renderCar3DToCanvas(rOpts);
      if (canvas3d) {
        if (fitInfo) {
          c2d.drawImage(canvas3d, fitInfo.ox, fitInfo.oy, fitInfo.S, fitInfo.S);
          cv0.dataset.fitS = fitInfo.S.toFixed(3);
        } else {
          c2d.drawImage(canvas3d, x - drawS * 0.5, y - drawS * 0.55 + 8 * sc, drawS, drawS);
        }
        return;
      }
    }
    return _prevDrawFull(c2d, k, cs, i, x, y, sc, rl);
  };
}

if (typeof drawCar === 'function') {
  const _prevDrawCar = drawCar;
  drawCar = function (c) {
    if (READY && CARS_3D[c.k]) {
      if (!c.isP && !c._sliceCol) {
        const idx = Math.max(0, cars.indexOf(c));
        c._sliceCol = AI_COLORS[idx % AI_COLORS.length];
      }
      const [sx, sy] = iso(c.x, c.z);
      const col = c.isP ? ((save.cars[c.k] && save.cars[c.k].paint && save.cars[c.k].paint.color) || 'gray') : c._sliceCol;
      const liv = c.isP ? ((typeof wrapKey==='function' ? wrapKey(save.cars[c.k] && save.cars[c.k].paint) : '') || '') : '';
      const vis = (CAR_VIS_SCALE[c.k] || 1.12) * BATTLE_CAR_MUL;
      const drawS = 288 * vis * 0.94;
      const spd = Math.hypot(c.vx || 0, c.vz || 0);
      const tSec = performance.now() * 0.001;
      const lowQ = (typeof QL !== 'undefined' && QL === 'low');
      const rSize = lowQ ? 168 : 224;

      ctx.save();
      ctx.translate(sx, sy + 2);
      ctx.scale(1, 0.5);
      ctx.rotate(-c.h + Math.PI * 0.25);
      const g = ctx.createRadialGradient(0, 0, 8 * vis, 0, 0, 74 * vis);
      g.addColorStop(0, 'rgba(18,22,28,0.44)');
      g.addColorStop(0.65, 'rgba(18,22,28,0.20)');
      g.addColorStop(1, 'rgba(18,22,28,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, 0, 48 * vis, 76 * vis, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const bx = sx + (c.sus ? c.sus.px : 0);
      const by = sy + (c.sus ? c.sus.py : 0) + (c.bump || 0) + (!c.alive ? Math.min(6, (c.deadT || 0) * 20) : 0);
      const canvas3d = getBattleSprite(c, col, liv, rSize, tSec);
      if (canvas3d) {
        ctx.save();
        if (!c.alive) ctx.filter = 'brightness(0.55) saturate(0.4)';
        ctx.drawImage(canvas3d, bx - drawS * 0.5, by - drawS * 0.62, drawS, drawS);
        ctx.restore();
        if (c.flash > 0) c.flash -= 1 / 60;
        return;
      }
    }
    return _prevDrawCar(c);
  };
}

let warmQ = null, warmFor = null;
function prewarmBattle() {
  if (!READY || typeof cars === 'undefined' || !cars.length) return;
  const P = cars.find(c => c.isP);
  if (!P) return;
  if (warmFor !== P) {
    warmFor = P;
    warmQ = [];
    const col = (save.cars[P.k] && save.cars[P.k].paint && save.cars[P.k].paint.color) || 'gray';
    const liv = (typeof wrapKey === 'function' ? wrapKey(save.cars[P.k] && save.cars[P.k].paint) : '') || '';
    const lowQ = (typeof QL !== 'undefined' && QL === 'low');
    const rP = lowQ ? 168 : 224;
    for (let b = 0; b < 64; b++) warmQ.push([P, col, liv, rP, (b / 64) * Math.PI * 2]);
    for (const c of cars) {
      if (c.isP || c.dummy) continue;
      if (!c._sliceCol) c._sliceCol = AI_COLORS[Math.max(0, cars.indexOf(c)) % AI_COLORS.length];
      const ac = c._sliceCol;
      for (let b = 0; b < 40; b += 2) warmQ.push([c, ac, '', rP, (b / 40) * Math.PI * 2]);
    }
  }
  const t0 = performance.now();
  while (warmQ && warmQ.length && performance.now() - t0 < 6) {
    const [c, col, liv, rSize, h] = warmQ.shift();
    const keep = c.h;
    c.h = h;
    try { getBattleSprite(c, col, liv, rSize, 0); } catch (e) {}
    c.h = keep;
  }
}

window.__CAR3D__ = {
  prewarm: () => prewarmBattle(),
  isReady: () => READY,
  renderPreview: (opts) => renderCar3DToCanvas(opts),
  getThumbs: () => PART_THUMBS,
  CAR_KEYS,
  PART_KEYS,
};

initProps3D({ THREE, renderer, TOON_GRAD, buildSmoothOutline, ISO_PITCH, ISO_DIST });
boot3D();

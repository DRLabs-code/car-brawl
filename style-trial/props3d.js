// v15 3D Toon Props Engine — shares car3d-engine.js WebGLRenderer, lighting, 3-tone cel gradient & #18181b outline
const WORLD_PX = 16 * Math.SQRT2; // 22.6274 px per world unit in game.js iso(x,z)

// Arena-harmonized palettes for props that adapt to arena floor tones
const ARENA_PAL = {
  desert:  { rock: 0xc9935a, rockDark: 0x9b6b3e, bush: 0x9fa356, cinder: 0xd6c4a4, barrier: 0xd96b27 },
  mudflat: { rock: 0x7b8072, rockDark: 0x585d52, bush: 0x677c43, cinder: 0xb9b09e, barrier: 0xd97724 },
  ice:     { rock: 0x9fb8cc, rockDark: 0x6d8aa3, bush: 0x5d8d7a, cinder: 0xcfe2f0, barrier: 0x3b82f6 },
  snow:    { rock: 0xa7bfd1, rockDark: 0x7592a8, bush: 0x4f7f6d, cinder: 0xd8e8f4, barrier: 0xef5a42 },
  factory: { rock: 0x77808c, rockDark: 0x505863, bush: 0x64748b, cinder: 0x949ea8, barrier: 0xf59e0b },
  junk:    { rock: 0x877c6e, rockDark: 0x60574c, bush: 0x7e8350, cinder: 0xa7a095, barrier: 0xc95b2b },
  alley:   { rock: 0x8c8a86, rockDark: 0x62605d, bush: 0x6e8554, cinder: 0xbdb9b0, barrier: 0xe06035 },
  highway: { rock: 0x868c94, rockDark: 0x5d636b, bush: 0x668e50, cinder: 0xc8cdd4, barrier: 0xf97316 },
  site:    { rock: 0x9b8e7b, rockDark: 0x706556, bush: 0x7f8e4d, cinder: 0xd2cdc2, barrier: 0xe8453c },
};

function palOf(mk) { return ARENA_PAL[mk] || ARENA_PAL.site; }

// Prop metadata: frustum (world units), targetY, render resolution, hitbox radius, symmetric flag
export const PROP_META = {
  barrel_red:    { frustum: 3.1, ty: 0.72, res: 144, sym: true },
  barrel_blue:   { frustum: 3.1, ty: 0.72, res: 144, sym: true },
  xbarrel:       { frustum: 3.2, ty: 0.75, res: 144, sym: true },
  crate:         { frustum: 4.1, ty: 0.85, res: 160, sym: false },
  crates_stack:  { frustum: 4.8, ty: 1.15, res: 176, sym: false },
  cinderblocks:  { frustum: 4.6, ty: 0.72, res: 168, sym: false },
  dumpster:      { frustum: 5.2, ty: 0.95, res: 184, sym: false },
  barricade:     { frustum: 4.8, ty: 0.78, res: 168, sym: false },
  cones:         { frustum: 3.8, ty: 0.55, res: 152, sym: false },
  tires:         { frustum: 4.6, ty: 0.80, res: 168, sym: true },
  scrap:         { frustum: 5.2, ty: 0.90, res: 184, sym: false },
  wreck:         { frustum: 6.2, ty: 0.85, res: 208, sym: false },
  rock:          { frustum: 4.9, ty: 0.85, res: 176, sym: false },
  cactus:        { frustum: 4.6, ty: 1.35, res: 168, sym: false },
  bush:          { frustum: 4.2, ty: 0.65, res: 160, sym: false },
  pine:          { frustum: 5.4, ty: 1.55, res: 192, sym: true },
  snowbank:      { frustum: 4.8, ty: 0.65, res: 168, sym: false },
  igloo:         { frustum: 5.2, ty: 0.95, res: 184, sym: false },
  steel_crate:   { frustum: 4.5, ty: 0.90, res: 168, sym: false },
  machine:       { frustum: 5.8, ty: 1.25, res: 208, sym: false },
  mixer:         { frustum: 7.4, ty: 1.45, res: 240, sym: false },
  excavator:     { frustum: 7.8, ty: 1.55, res: 240, sym: false },
  debris_crate:  { frustum: 4.2, ty: 0.18, res: 144, sym: false },
  debris_barrel: { frustum: 3.8, ty: 0.18, res: 144, sym: false },
};

export function initProps3D({ THREE, renderer, TOON_GRAD, buildSmoothOutline, ISO_PITCH, ISO_DIST }) {
  const pScene = new THREE.Scene();
  const pCam = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.1, 80);

  // Identical lighting rig to car3d-engine.js
  pScene.add(new THREE.HemisphereLight(0xffffff, 0x7b8698, 0.88));
  const kLight = new THREE.DirectionalLight(0xfffdf5, 1.35);
  kLight.position.set(8, 15, 10);
  pScene.add(kLight);
  const fLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
  fLight.position.set(-10, 7, -8);
  pScene.add(fLight);

  const matCache = new Map();
  function mat(hex, emissiveHex = 0x000000, emissiveInt = 0) {
    const k = hex + '|' + emissiveHex + '|' + emissiveInt;
    if (matCache.has(k)) return matCache.get(k);
    const m = new THREE.MeshToonMaterial({
      color: hex,
      gradientMap: TOON_GRAD,
      emissive: emissiveHex,
      emissiveIntensity: emissiveInt,
    });
    matCache.set(k, m);
    return m;
  }

  function add(g, geo, hex, pos = [0, 0, 0], rot = [0, 0, 0], outT = 0.055, em = 0, emI = 0, scl = null) {
    const mesh = new THREE.Mesh(geo, mat(hex, em, emI));
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    if (scl) mesh.scale.set(scl[0], scl[1], scl[2]);
    g.add(mesh);
    if (outT > 0) {
      const ol = buildSmoothOutline(mesh, outT, 0x18181b);
      ol.position.copy(mesh.position);
      ol.rotation.copy(mesh.rotation);
      ol.scale.copy(mesh.scale);
      g.add(ol);
    }
    return mesh;
  }

  function buildBarrel(bodyHex, bandHex, hazard) {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.62, 0.62, 1.56, 14), bodyHex, [0, 0.78, 0], [0, 0, 0], 0.055);
    // Top & bottom metal rims
    add(g, new THREE.CylinderGeometry(0.66, 0.66, 0.11, 14), 0x3f4652, [0, 1.52, 0], [0, 0, 0], 0.03);
    add(g, new THREE.CylinderGeometry(0.66, 0.66, 0.11, 14), 0x3f4652, [0, 0.06, 0], [0, 0, 0], 0.03);
    // Two mid bands
    add(g, new THREE.CylinderGeometry(0.645, 0.645, 0.22, 14), bandHex, [0, 1.06, 0], [0, 0, 0], 0.015);
    add(g, new THREE.CylinderGeometry(0.645, 0.645, 0.22, 14), bandHex, [0, 0.50, 0], [0, 0, 0], 0.015);
    // Lid cap
    add(g, new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), hazard ? 0xffd23f : 0x27272a, [0.22, 1.59, 0.12], [0, 0, 0], 0.02);
    if (hazard) {
      // Warning triangle badge on front/sides
      for (let a = 0; a < 4; a++) {
        const ang = a * Math.PI * 0.5 + Math.PI * 0.25;
        add(g, new THREE.ConeGeometry(0.24, 0.36, 3), 0xffd23f, [Math.sin(ang) * 0.64, 0.78, Math.cos(ang) * 0.64], [0, ang, 0], 0.02, 0xffa800, 0.18);
      }
    }
    return g;
  }

  function buildSingleCrate(scale = 1, woodHex = 0xd2924c, trimHex = 0x9b622c) {
    const g = new THREE.Group();
    const s = 1.68 * scale;
    // Recessed core
    add(g, new THREE.BoxGeometry(s * 0.90, s * 0.90, s * 0.90), woodHex, [0, s * 0.5, 0], [0, 0, 0], 0.055);
    // Top & bottom frames
    add(g, new THREE.BoxGeometry(s, s * 0.15, s), trimHex, [0, s * 0.925, 0], [0, 0, 0], 0.035);
    add(g, new THREE.BoxGeometry(s, s * 0.15, s), trimHex, [0, s * 0.075, 0], [0, 0, 0], 0.035);
    // 4 corner posts
    const o = s * 0.43;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      add(g, new THREE.BoxGeometry(s * 0.15, s, s * 0.15), trimHex, [sx * o, s * 0.5, sz * o], [0, 0, 0], 0.025);
    }
    // Diagonal brace planks on front & right faces
    add(g, new THREE.BoxGeometry(s * 1.02, s * 0.13, s * 0.08), trimHex, [0, s * 0.5, s * 0.44], [0, 0, Math.PI * 0.25], 0.02);
    add(g, new THREE.BoxGeometry(s * 0.08, s * 0.13, s * 1.02), trimHex, [s * 0.44, s * 0.5, 0], [Math.PI * 0.25, 0, 0], 0.02);
    return g;
  }

  function buildPropModel(type, mk) {
    const P = palOf(mk);
    const g = new THREE.Group();

    if (type === 'barrel_red') return buildBarrel(0xe8453c, 0xf8fafc, false);
    if (type === 'barrel_blue') return buildBarrel(0x2e86de, 0xf8fafc, false);
    if (type === 'xbarrel') return buildBarrel(0xdc2626, 0xffd23f, true);

    if (type === 'crate') return buildSingleCrate(1.0);

    if (type === 'crates_stack') {
      const c1 = buildSingleCrate(0.76, 0xd49652, 0x9b622c);
      c1.position.set(-0.56, 0, 0.22);
      const c2 = buildSingleCrate(0.76, 0xc98842, 0x8d5724);
      c2.position.set(0.58, 0, -0.18);
      c2.rotation.y = 0.12;
      const c3 = buildSingleCrate(0.72, 0xdda15e, 0xa26830);
      c3.position.set(0.02, 1.26, 0.02);
      c3.rotation.y = -0.22;
      g.add(c1, c2, c3);
      return g;
    }

    if (type === 'cinderblocks') {
      // Heavy concrete Jersey barrier + yellow/black hazard stripe
      add(g, new THREE.BoxGeometry(2.15, 0.42, 1.18), P.cinder, [0, 0.21, 0], [0, 0, 0], 0.055);
      add(g, new THREE.BoxGeometry(2.05, 0.68, 0.78), P.cinder, [0, 0.74, 0], [0, 0, 0], 0.055);
      add(g, new THREE.BoxGeometry(1.98, 0.26, 0.56), 0xded9cf, [0, 1.18, 0], [0, 0, 0], 0.045);
      // Hazard stripe blocks along top
      for (let i = -2; i <= 2; i++) {
        add(g, new THREE.BoxGeometry(0.32, 0.14, 0.62), i % 2 === 0 ? 0xffc300 : 0x23252c, [i * 0.36, 1.18, 0], [0, 0, 0], 0.015);
      }
      return g;
    }

    if (type === 'dumpster') {
      // Industrial metal dumpster
      add(g, new THREE.BoxGeometry(2.35, 1.28, 1.55), 0x3b6e6c, [0, 0.76, 0], [0, 0, 0], 0.06);
      // Dark base & casters
      add(g, new THREE.BoxGeometry(2.22, 0.18, 1.42), 0x272c35, [0, 0.12, 0], [0, 0, 0], 0.03);
      // Side reinforcement ribs
      for (const x of [-0.75, 0, 0.75]) {
        add(g, new THREE.BoxGeometry(0.14, 1.12, 1.64), 0x2c5654, [x, 0.78, 0], [0, 0, 0], 0.025);
      }
      // Top rim & dual dark plastic lids
      add(g, new THREE.BoxGeometry(2.48, 0.14, 1.68), 0x2b4d4c, [0, 1.44, 0], [0, 0, 0], 0.04);
      add(g, new THREE.BoxGeometry(1.12, 0.16, 1.52), 0x272a30, [-0.58, 1.56, 0], [0.14, 0, 0], 0.04);
      add(g, new THREE.BoxGeometry(1.12, 0.16, 1.52), 0x2f333a, [0.58, 1.58, 0.04], [-0.08, 0, 0], 0.04);
      return g;
    }

    if (type === 'barricade') {
      // A-frame metal legs
      for (const sx of [-0.88, 0.88]) {
        add(g, new THREE.BoxGeometry(0.16, 1.28, 0.16), 0x4b5563, [sx, 0.62, -0.32], [0.34, 0, 0], 0.035);
        add(g, new THREE.BoxGeometry(0.16, 1.28, 0.16), 0x4b5563, [sx, 0.62, 0.32], [-0.34, 0, 0], 0.035);
        add(g, new THREE.BoxGeometry(0.22, 0.14, 1.10), 0x27272a, [sx, 0.07, 0], [0, 0, 0], 0.03);
      }
      // Striped main plank + lower plank
      for (let i = -2; i <= 2; i++) {
        add(g, new THREE.BoxGeometry(0.42, 0.44, 0.18), i % 2 === 0 ? P.barrier : 0xf8fafc, [i * 0.42, 1.06, 0], [0, 0, 0], 0.03);
      }
      add(g, new THREE.BoxGeometry(2.04, 0.20, 0.14), 0xf8fafc, [0, 0.54, 0], [0, 0, 0], 0.03);
      // Warning amber beacons on top
      add(g, new THREE.CylinderGeometry(0.13, 0.15, 0.22, 10), 0xffb703, [-0.72, 1.38, 0], [0, 0, 0], 0.03, 0xff9500, 0.28);
      add(g, new THREE.CylinderGeometry(0.13, 0.15, 0.22, 10), 0xffb703, [0.72, 1.38, 0], [0, 0, 0], 0.03, 0xff9500, 0.28);
      return g;
    }

    if (type === 'cones') {
      const pts = [[0, 0, 0.12], [-0.62, 0, -0.35], [0.64, 0, -0.22]];
      pts.forEach(([x, y, z], i) => {
        const sc = i === 0 ? 1.05 : 0.88;
        add(g, new THREE.BoxGeometry(0.76 * sc, 0.12 * sc, 0.76 * sc), 0x272a30, [x, 0.06 * sc, z], [0, i * 0.4, 0], 0.03);
        add(g, new THREE.ConeGeometry(0.32 * sc, 1.12 * sc, 10), 0xff6b1a, [x, 0.66 * sc, z], [0, 0, 0], 0.045);
        add(g, new THREE.CylinderGeometry(0.15 * sc, 0.22 * sc, 0.24 * sc, 10), 0xf8fafc, [x, 0.72 * sc, z], [0, 0, 0], 0.015);
      });
      return g;
    }

    if (type === 'tires') {
      const pos = [[-0.62, 0.24, 0.30], [0.64, 0.24, 0.25], [0.02, 0.24, -0.58], [-0.10, 0.66, -0.02], [0.06, 1.06, 0.04]];
      pos.forEach(([x, y, z], i) => {
        add(g, new THREE.TorusGeometry(0.54, 0.22, 10, 16), i % 2 ? 0x353842 : 0x2b2e37, [x, y, z], [Math.PI * 0.5, 0, i * 0.2], 0.045);
      });
      return g;
    }

    if (type === 'scrap') {
      add(g, new THREE.BoxGeometry(2.15, 0.92, 1.65), 0x7c533c, [0, 0.46, 0], [0, 0.08, 0], 0.06);
      add(g, new THREE.BoxGeometry(1.55, 0.72, 1.25), 0x5c6b7a, [0.18, 1.15, -0.10], [0.08, -0.25, 0.12], 0.055);
      add(g, new THREE.BoxGeometry(1.15, 0.45, 0.95), 0xc0392b, [-0.45, 0.96, 0.28], [-0.18, 0.35, -0.10], 0.045);
      add(g, new THREE.CylinderGeometry(0.11, 0.11, 2.2, 8), 0x94a3b8, [0.1, 1.48, 0.15], [0.25, 0.3, 1.15], 0.035);
      return g;
    }

    if (type === 'wreck') {
      // Crushed junkyard car hull
      add(g, new THREE.BoxGeometry(3.15, 0.78, 1.68), 0x8b4a34, [0, 0.52, 0], [0.06, 0, -0.05], 0.065);
      add(g, new THREE.BoxGeometry(1.62, 0.66, 1.44), 0x6f3b2a, [-0.18, 1.12, 0], [0.08, 0, -0.10], 0.06);
      // Dark broken windows
      add(g, new THREE.BoxGeometry(1.66, 0.42, 1.22), 0x262d38, [-0.18, 1.16, 0], [0.08, 0, -0.10], 0.02);
      // Rusty hood & 3 surviving wheels
      add(g, new THREE.BoxGeometry(0.96, 0.16, 1.46), 0xb45309, [0.98, 0.94, 0], [0.04, 0, 0.14], 0.035);
      for (const [wx, wz] of [[-1.0, 0.84], [1.0, 0.84], [-1.0, -0.84]]) {
        add(g, new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12), 0x272a30, [wx, 0.36, wz], [Math.PI * 0.5, 0, 0], 0.04);
      }
      return g;
    }

    if (type === 'rock') {
      add(g, new THREE.DodecahedronGeometry(1.18, 0), P.rock, [0, 0.82, 0], [0.4, 0.6, 0.2], 0.065, 0, 0, [1.18, 0.82, 1.05]);
      add(g, new THREE.DodecahedronGeometry(0.76, 0), P.rockDark, [0.85, 0.48, 0.42], [0.2, 1.1, 0.3], 0.055, 0, 0, [1.1, 0.78, 1.0]);
      add(g, new THREE.DodecahedronGeometry(0.62, 0), P.rock, [-0.78, 0.38, -0.45], [0.7, 0.2, 0.5], 0.05, 0, 0, [1.0, 0.72, 1.15]);
      return g;
    }

    if (type === 'cactus') {
      // Main trunk
      add(g, new THREE.CapsuleGeometry(0.36, 1.85, 6, 10), 0x4ca64c, [0, 1.25, 0], [0, 0, 0], 0.055);
      // Left arm
      add(g, new THREE.CapsuleGeometry(0.24, 0.55, 5, 8), 0x3e8e41, [-0.52, 1.22, 0], [0, 0, Math.PI * 0.5], 0.045);
      add(g, new THREE.CapsuleGeometry(0.24, 0.72, 5, 8), 0x4ca64c, [-0.76, 1.62, 0], [0, 0, 0], 0.045);
      // Right arm
      add(g, new THREE.CapsuleGeometry(0.22, 0.50, 5, 8), 0x3e8e41, [0.48, 1.52, 0.08], [0, 0, Math.PI * 0.5], 0.045);
      add(g, new THREE.CapsuleGeometry(0.22, 0.62, 5, 8), 0x4ca64c, [0.72, 1.88, 0.08], [0, 0, 0], 0.045);
      // Pink desert flower on crown
      add(g, new THREE.DodecahedronGeometry(0.22, 0), 0xff6fa8, [0, 2.58, 0], [0, 0, 0], 0.03);
      return g;
    }

    if (type === 'bush') {
      const puffs = [[0, 0.58, 0, 0.78, P.bush], [-0.62, 0.42, 0.30, 0.56, 0x6f803c], [0.58, 0.44, -0.25, 0.58, P.bush], [0.12, 0.46, 0.55, 0.48, 0x8d9748]];
      for (const [x, y, z, r, c] of puffs) {
        add(g, new THREE.IcosahedronGeometry(r, 1), c, [x, y, z], [x, y, z], 0.05, 0, 0, [1.1, 0.85, 1.1]);
      }
      return g;
    }

    if (type === 'pine') {
      add(g, new THREE.CylinderGeometry(0.24, 0.32, 0.95, 8), 0x6e472b, [0, 0.46, 0], [0, 0, 0], 0.045);
      const tiers = [[1.28, 1.18, 1.32, 0x2d6a4f], [0.98, 1.05, 1.98, 0x3b8461], [0.68, 0.92, 2.58, 0x2d6a4f]];
      for (const [rad, h, y, col] of tiers) {
        add(g, new THREE.ConeGeometry(rad, h, 7), col, [0, y, 0], [0, y, 0], 0.055);
        // Snow cap on each tier
        add(g, new THREE.ConeGeometry(rad * 0.64, h * 0.56, 7), 0xf1f7fc, [0, y + h * 0.25, 0], [0, y, 0], 0.03);
      }
      return g;
    }

    if (type === 'snowbank') {
      add(g, new THREE.SphereGeometry(1.18, 12, 8), 0xeaf4fc, [0, 0.56, 0], [0, 0, 0], 0.06, 0, 0, [1.22, 0.62, 1.0]);
      add(g, new THREE.SphereGeometry(0.86, 10, 8), 0xd4e7f7, [0.76, 0.40, 0.34], [0, 0, 0], 0.05, 0, 0, [1.1, 0.58, 0.95]);
      add(g, new THREE.SphereGeometry(0.74, 10, 8), 0xf8fcff, [-0.62, 0.52, -0.26], [0, 0, 0], 0.045, 0, 0, [1.05, 0.65, 0.95]);
      return g;
    }

    if (type === 'igloo') {
      add(g, new THREE.SphereGeometry(1.38, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), 0xe6f2fb, [0, 0.0, 0], [0, 0, 0], 0.065, 0, 0, [1.05, 0.96, 1.05]);
      // Ice block seam ring
      add(g, new THREE.TorusGeometry(1.24, 0.06, 6, 14), 0xb8d4ea, [0, 0.58, 0], [Math.PI * 0.5, 0, 0], 0.015);
      // Entrance tunnel
      add(g, new THREE.CylinderGeometry(0.56, 0.60, 0.92, 10, 1, false, 0, Math.PI), 0xd7eaf8, [0, 0.02, 1.15], [0, Math.PI * 0.5, Math.PI * 0.5], 0.05);
      add(g, new THREE.BoxGeometry(0.66, 0.64, 0.14), 0x1e293b, [0, 0.32, 1.56], [0, 0, 0], 0.02);
      return g;
    }

    if (type === 'steel_crate') {
      add(g, new THREE.BoxGeometry(1.88, 1.56, 1.88), 0x526070, [0, 0.78, 0], [0, 0, 0], 0.06);
      // Yellow hazard corner bumpers
      for (const sx of [-0.88, 0.88]) for (const sz of [-0.88, 0.88]) {
        add(g, new THREE.BoxGeometry(0.28, 1.66, 0.28), 0xffc300, [sx, 0.83, sz], [0, 0, 0], 0.03);
      }
      // Ribbed top hatch
      add(g, new THREE.BoxGeometry(1.32, 0.16, 1.32), 0x3b4654, [0, 1.62, 0], [0, 0, 0], 0.035);
      return g;
    }

    if (type === 'machine') {
      // Yellow/black industrial base
      add(g, new THREE.BoxGeometry(2.55, 0.38, 2.05), 0xffc300, [0, 0.19, 0], [0, 0, 0], 0.06);
      // Main steel housing
      add(g, new THREE.BoxGeometry(2.20, 1.48, 1.65), 0x4b5563, [0, 1.10, 0], [0, 0, 0], 0.065);
      // Top turbine / press cap
      add(g, new THREE.CylinderGeometry(0.55, 0.62, 0.56, 12), 0x64748b, [-0.45, 2.08, 0], [0, 0, 0], 0.05);
      // Twin exhaust stacks
      add(g, new THREE.CylinderGeometry(0.18, 0.20, 0.95, 10), 0x334155, [0.68, 2.22, -0.35], [0, 0, 0], 0.04);
      add(g, new THREE.CylinderGeometry(0.18, 0.20, 0.78, 10), 0x334155, [0.68, 2.12, 0.32], [0, 0, 0], 0.04);
      // Glowing cyan indicator panel
      add(g, new THREE.BoxGeometry(0.68, 0.36, 0.12), 0x38bdf8, [-0.25, 1.18, 0.85], [0, 0, 0], 0.025, 0x0ea5e9, 0.35);
      return g;
    }

    if (type === 'mixer') {
      // Construction cement mixer landmark
      add(g, new THREE.BoxGeometry(3.4, 0.58, 1.85), 0x3f4652, [0, 0.58, 0], [0, 0, 0], 0.07);
      // Cab
      add(g, new THREE.BoxGeometry(1.15, 1.45, 1.72), 0xf59e0b, [1.18, 1.38, 0], [0, 0, 0], 0.065);
      add(g, new THREE.BoxGeometry(0.75, 0.55, 1.56), 0x38bdf8, [1.42, 1.62, 0], [0, 0, 0], 0.03);
      // Mixing drum
      const drum = add(g, new THREE.CylinderGeometry(0.82, 0.95, 2.15, 14), 0xf8fafc, [-0.48, 1.58, 0], [0, 0, Math.PI * 0.42], 0.065);
      add(g, new THREE.CylinderGeometry(0.88, 0.91, 0.42, 14), 0xf59e0b, [-0.48, 1.58, 0], [0, 0, Math.PI * 0.42], 0.02);
      for (const [wx, wz] of [[-1.1, 0.92], [1.0, 0.92], [-1.1, -0.92], [1.0, -0.92]]) {
        add(g, new THREE.CylinderGeometry(0.42, 0.42, 0.32, 12), 0x272a30, [wx, 0.42, wz], [Math.PI * 0.5, 0, 0], 0.045);
      }
      return g;
    }

    if (type === 'excavator') {
      // Tracked base
      for (const sz of [-0.88, 0.88]) {
        add(g, new THREE.BoxGeometry(2.65, 0.56, 0.58), 0x2d313a, [0, 0.30, sz], [0, 0, 0], 0.06);
      }
      // Yellow upper turret + cab
      add(g, new THREE.BoxGeometry(2.15, 1.05, 1.85), 0xffb703, [-0.15, 1.08, 0], [0, 0, 0], 0.07);
      add(g, new THREE.BoxGeometry(0.95, 0.88, 0.95), 0x38bdf8, [0.35, 1.88, 0.38], [0, 0, 0], 0.05);
      // Articulated boom + arm + bucket
      add(g, new THREE.BoxGeometry(1.95, 0.38, 0.36), 0xf59e0b, [1.22, 1.92, -0.25], [0, 0, 0.55], 0.055);
      add(g, new THREE.BoxGeometry(1.55, 0.32, 0.32), 0xf59e0b, [2.25, 1.72, -0.25], [0, 0, -0.82], 0.05);
      add(g, new THREE.BoxGeometry(0.68, 0.65, 0.72), 0x475569, [2.72, 0.95, -0.25], [0, 0, -0.35], 0.055);
      return g;
    }

    if (type === 'debris_crate') {
      // Smashed wooden planks flat on floor
      const planks = [[-0.55, 0.08, 0.32, 0.4], [0.48, 0.08, -0.25, -0.6], [0.08, 0.12, 0.05, 1.1], [-0.22, 0.07, -0.58, 0.9], [0.65, 0.07, 0.42, -0.2]];
      planks.forEach(([x, y, z, ry], i) => {
        add(g, new THREE.BoxGeometry(0.95, 0.12, 0.28), i % 2 ? 0xd2924c : 0x9b622c, [x, y, z], [0.05 * i, ry, 0.06], 0.03);
      });
      return g;
    }

    if (type === 'debris_barrel') {
      // Scorch mark + crumpled bent drum fragments
      add(g, new THREE.CylinderGeometry(1.15, 1.15, 0.04, 14), 0x262328, [0, 0.02, 0], [0, 0, 0], 0.02);
      add(g, new THREE.CylinderGeometry(0.55, 0.38, 0.46, 10), 0x8f2020, [-0.28, 0.22, 0.14], [1.15, 0.4, 0.3], 0.04);
      add(g, new THREE.BoxGeometry(0.58, 0.14, 0.42), 0x3f4652, [0.48, 0.10, -0.26], [0.1, 0.7, -0.2], 0.03);
      add(g, new THREE.BoxGeometry(0.36, 0.12, 0.34), 0xd4a017, [0.12, 0.12, 0.52], [-0.15, -0.5, 0.1], 0.025);
      return g;
    }

    return buildSingleCrate(0.9);
  }

  const SPRITE_CACHE = new Map();

  function getSprite(type, mk = 'site', angleIdx = 0) {
    const meta = PROP_META[type] || PROP_META.crate;
    const palKey = (type === 'rock' || type === 'bush' || type === 'cinderblocks' || type === 'barricade') ? (ARENA_PAL[mk] ? mk : 'site') : 'std';
    const ang = meta.sym ? 0 : (angleIdx & 3);
    const key = type + '|' + palKey + '|' + ang;
    if (SPRITE_CACHE.has(key)) return SPRITE_CACHE.get(key);

    const model = buildPropModel(type, palKey);
    model.rotation.y = ang * (Math.PI * 0.5);
    pScene.add(model);

    const F = meta.frustum, S = meta.res, ty = meta.ty;
    pCam.left = -F / 2; pCam.right = F / 2; pCam.top = F / 2; pCam.bottom = -F / 2;
    pCam.updateProjectionMatrix();
    const cp = Math.cos(ISO_PITCH), sp = Math.sin(ISO_PITCH), yaw = Math.PI * 0.25;
    pCam.position.set(ISO_DIST * cp * Math.sin(yaw), ty + ISO_DIST * sp, ISO_DIST * cp * Math.cos(yaw));
    pCam.lookAt(0, ty, 0);

    const prevW = renderer.domElement.width, prevH = renderer.domElement.height;
    renderer.setSize(S, S, false);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(pScene, pCam);

    const cv = document.createElement('canvas');
    cv.width = S; cv.height = S;
    cv.getContext('2d').drawImage(renderer.domElement, 0, 0, S, S);

    pScene.remove(model);
    model.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    if (prevW && prevH) renderer.setSize(prevW, prevH, false);

    // Exact screen-space anchor for world (0,0,0)
    const anchorY = 0.5 + (ty * Math.cos(ISO_PITCH)) / F;
    const entry = { cv, frustum: F, ty, anchorY, pxSize: F * WORLD_PX };
    SPRITE_CACHE.set(key, entry);
    return entry;
  }

  function resolvePropType(p, mk) {
    const t = p.type, sd = p.seed || 0;
    if (t === 'debris_crate' || t === 'debris_barrel') return t;
    if (t === 'xbarrel') return 'xbarrel';
    if (t === 'barrel') return sd < 0.55 ? 'barrel_red' : 'barrel_blue';
    if (t === 'crate') return 'crate';
    if (t === 'block') {
      if (mk === 'factory') return sd < 0.5 ? 'steel_crate' : 'machine';
      if (mk === 'ice' || mk === 'snow') return sd < 0.5 ? 'snowbank' : 'igloo';
      if (mk === 'alley') return sd < 0.45 ? 'dumpster' : sd < 0.78 ? 'crates_stack' : 'barricade';
      if (sd < 0.24) return 'crates_stack';
      if (sd < 0.46) return 'crate';
      if (sd < 0.68) return 'dumpster';
      if (sd < 0.86) return 'cinderblocks';
      return 'barricade';
    }
    if (t === 'cone') return (mk === 'highway' || sd < 0.5) ? 'cones' : 'barricade';
    if (t === 'tires') return 'tires';
    if (t === 'scrap') return sd < 0.55 ? 'wreck' : 'scrap';
    if (t === 'rock') return (mk === 'ice' || mk === 'snow') ? 'snowbank' : 'rock';
    if (t === 'cactus') return 'cactus';
    if (t === 'bush') return 'bush';
    if (t === 'pine') return 'pine';
    if (t === 'snow') return 'snowbank';
    return null;
  }

  function draw3DRail(p) {
    const a = iso(p.x0, p.z0), b = iso(p.x1, p.z1);
    const h = 22, barH = 12;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Ground contact shadow under rail segment
    ctx.strokeStyle = 'rgba(18,22,28,0.30)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(a[0] + 2, a[1] + 2); ctx.lineTo(b[0] + 2, b[1] + 2); ctx.stroke();

    // 3D cel-shaded rail beam (main fill + bottom dark band + top highlight + #18181b ink outline)
    const col = MAP.rail[p.i % 2];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1] - h); ctx.lineTo(b[0], b[1] - h);
    ctx.lineTo(b[0], b[1] - h + barH); ctx.lineTo(a[0], a[1] - h + barH);
    ctx.closePath();
    ctx.fill();
    // Cel lower shadow band
    ctx.fillStyle = 'rgba(15,18,26,0.28)';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1] - h + barH * 0.58); ctx.lineTo(b[0], b[1] - h + barH * 0.58);
    ctx.lineTo(b[0], b[1] - h + barH); ctx.lineTo(a[0], a[1] - h + barH);
    ctx.closePath();
    ctx.fill();
    // Cel top bevel highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(a[0], a[1] - h + 2.2); ctx.lineTo(b[0], b[1] - h + 2.2); ctx.stroke();
    // Ink outline
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1] - h); ctx.lineTo(b[0], b[1] - h);
    ctx.lineTo(b[0], b[1] - h + barH); ctx.lineTo(a[0], a[1] - h + barH);
    ctx.closePath();
    ctx.stroke();

    // 3D cel post at segment start
    ctx.fillStyle = '#64748b';
    ctx.fillRect(a[0] - 4.5, a[1] - h - 4, 9, h + 5);
    ctx.fillStyle = '#334155';
    ctx.fillRect(a[0] + 0.5, a[1] - h - 4, 4, h + 5);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(a[0] - 4.5, a[1] - h - 4, 9, h + 5);
    ctx.restore();
  }

  function drawByKey(c2d, key, sx, sy, s = 1, mk = 'site', angleIdx = 0, glow = false) {
    const sp = getSprite(key, mk, angleIdx);
    const drawS = sp.pxSize * s;
    const isDebris = key === 'debris_crate' || key === 'debris_barrel';

    if (!isDebris) {
      // Soft elliptical ground contact shadow consistent with car3d-engine.js
      const shRx = drawS * 0.24, shRy = shRx * 0.50;
      const g = c2d.createRadialGradient(sx + 2, sy + 2, shRx * 0.14, sx + 2, sy + 2, shRx);
      g.addColorStop(0, 'rgba(18,22,28,0.42)');
      g.addColorStop(0.65, 'rgba(18,22,28,0.20)');
      g.addColorStop(1, 'rgba(18,22,28,0)');
      c2d.fillStyle = g;
      c2d.beginPath(); c2d.ellipse(sx + 2, sy + 2, shRx, shRy, 0, 0, Math.PI * 2); c2d.fill();
    }

    if (glow) {
      const pulse = 0.24 + 0.12 * Math.sin((typeof time !== 'undefined' ? time : 0) * 7);
      const gr = drawS * 0.26;
      c2d.fillStyle = 'rgba(255,60,30,' + pulse + ')';
      c2d.beginPath(); c2d.ellipse(sx, sy, gr, gr * 0.5, 0, 0, Math.PI * 2); c2d.fill();
    }

    c2d.drawImage(sp.cv, sx - drawS * 0.5, sy - drawS * sp.anchorY, drawS, drawS);
  }

  // Hook drawProp globally so battle, baked deco, and panoramic thumbnails all use 3D toon props
  if (typeof window.drawProp === 'function') {
    const _prevDP = window.drawProp;
    window.drawProp = function (p) {
      if (p.type === 'rail') { draw3DRail(p); return; }
      const key = resolvePropType(p, typeof mapKey !== 'undefined' ? mapKey : 'site');
      if (key) {
        const [sx, sy] = iso(p.x, p.z);
        const s = p.s || 1;
        const ang = Math.floor((p.seed || 0) * 4) & 3;
        drawByKey(ctx, key, sx, sy, s, typeof mapKey !== 'undefined' ? mapKey : 'site', ang, p.type === 'xbarrel');
        return;
      }
      return _prevDP(p);
    };
  }

  // Expose API for landmarks (slice-art.js), QA sheets, and debugging
  window.__PROPS3D__ = {
    ready: true,
    TYPES: Object.keys(PROP_META),
    getSprite,
    drawByKey,
    resolvePropType,
  };

  // Refresh baked floor & clear panoramic map thumbnail cache so thumbnails use 3D props
  try {
    if (window.__clearPanoThumb) window.__clearPanoThumb();
    if (typeof buildFloor === 'function' && typeof floor !== 'undefined' && floor) buildFloor();
  } catch (e) {}
}

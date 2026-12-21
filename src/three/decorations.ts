import * as THREE from 'three';
import { AutoConnectMask, DECORATIONS } from '../game/decorations';
import { DecorType } from '../game/types';
import { addContactShadow, buildHayBale } from './models';
import { ProceduralTextureSet } from './textures';

export interface DecorRig {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  lampLight?: THREE.PointLight;
  lampGlassMat?: THREE.MeshStandardMaterial;
  waterRipple?: THREE.Mesh;
  updateConnections?: (mask: AutoConnectMask) => void;
  dispose: () => void;
}

export interface DecorGhostHandle {
  group: THREE.Group;
  setValid: (valid: boolean) => void;
  dispose: () => void;
}

export function buildDecorationModel(
  type: DecorType,
  textures: ProceduralTextureSet,
  forGhost = false,
): DecorRig {
  const group = new THREE.Group();
  let lampLight: THREE.PointLight | undefined;
  let lampGlassMat: THREE.MeshStandardMaterial | undefined;
  let waterRipple: THREE.Mesh | undefined;
  let updateConnections: ((mask: AutoConnectMask) => void) | undefined;

  if (type === 'cobble_path' || type === 'dirt_path') {
    const isDirt = type === 'dirt_path';
    const baseMat = new THREE.MeshStandardMaterial({
      color: isDirt ? 0xc29863 : 0x9c9689,
      map: isDirt ? textures.dirtPath : undefined,
      roughness: 0.96,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: isDirt ? 0xa37c4d : 0x7f796e,
      roughness: 0.95,
    });
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.055, 0.92), baseMat);
    core.position.y = 0.028;
    core.receiveShadow = true;
    group.add(core);

    // Directional connector arms toggled by neighbor mask (N=-Z, S=+Z, E=+X, W=-X)
    const armGeoNS = new THREE.BoxGeometry(0.88, 0.052, 0.24);
    const armGeoEW = new THREE.BoxGeometry(0.24, 0.052, 0.88);
    const armN = new THREE.Mesh(armGeoNS, baseMat);
    armN.position.set(0, 0.027, -0.44);
    armN.receiveShadow = true;
    const armS = new THREE.Mesh(armGeoNS, baseMat);
    armS.position.set(0, 0.027, 0.44);
    armS.receiveShadow = true;
    const armE = new THREE.Mesh(armGeoEW, baseMat);
    armE.position.set(0.44, 0.027, 0);
    armE.receiveShadow = true;
    const armW = new THREE.Mesh(armGeoEW, baseMat);
    armW.position.set(-0.44, 0.027, 0);
    armW.receiveShadow = true;
    armN.visible = armS.visible = armE.visible = armW.visible = false;
    group.add(armN, armS, armE, armW);

    if (!isDirt) {
      const stoneA = new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.88 });
      const stoneB = new THREE.MeshStandardMaterial({ color: 0x948e82, roughness: 0.9 });
      [
        [-0.22, -0.22, 0.34, 0.3],
        [0.2, -0.24, 0.3, 0.26],
        [-0.2, 0.22, 0.32, 0.32],
        [0.22, 0.2, 0.34, 0.3],
      ].forEach(([sx, sz, sw, sd], idx) => {
        const stone = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.04, sd), idx % 2 === 0 ? stoneA : stoneB);
        stone.position.set(sx, 0.055, sz);
        stone.receiveShadow = true;
        group.add(stone);
      });
    } else {
      // Subtle pebble accents on dirt path
      [
        [-0.22, -0.18],
        [0.2, 0.24],
        [0.26, -0.2],
      ].forEach(([px, pz]) => {
        const peb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06, 0), edgeMat);
        peb.scale.set(1.2, 0.45, 0.9);
        peb.position.set(px, 0.058, pz);
        group.add(peb);
      });
    }

    updateConnections = (mask) => {
      armN.visible = mask.n;
      armS.visible = mask.s;
      armE.visible = mask.e;
      armW.visible = mask.w;
    };
  } else if (type === 'wood_fence' || type === 'stone_wall') {
    const isStone = type === 'stone_wall';
    const mat = new THREE.MeshStandardMaterial({
      map: isStone ? undefined : textures.woodPlank,
      color: isStone ? 0x8d9297 : 0xc2935d,
      roughness: isStone ? 0.92 : 0.86,
      flatShading: isStone,
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: isStone ? 0xafb4b8 : 0x996b3d,
      roughness: 0.86,
    });

    // Center post/pillar
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(isStone ? 0.36 : 0.18, isStone ? 0.78 : 0.94, isStone ? 0.36 : 0.18),
      mat,
    );
    post.position.y = isStone ? 0.39 : 0.47;
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(isStone ? 0.42 : 0.24, 0.09, isStone ? 0.42 : 0.24),
      capMat,
    );
    cap.position.y = isStone ? 0.8 : 0.96;
    group.add(cap);

    const makeArm = (axis: 'n' | 's' | 'e' | 'w') => {
      const g = new THREE.Group();
      const len = 0.56;
      const ox = axis === 'e' ? len / 2 : axis === 'w' ? -len / 2 : 0;
      const oz = axis === 's' ? len / 2 : axis === 'n' ? -len / 2 : 0;
      const isZ = axis === 'n' || axis === 's';
      if (isStone) {
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(isZ ? 0.28 : len, 0.64, isZ ? len : 0.28),
          mat,
        );
        wall.position.set(ox, 0.32, oz);
        wall.castShadow = true;
        wall.receiveShadow = true;
        g.add(wall);
        const top = new THREE.Mesh(
          new THREE.BoxGeometry(isZ ? 0.34 : len, 0.08, isZ ? len : 0.34),
          capMat,
        );
        top.position.set(ox, 0.66, oz);
        g.add(top);
      } else {
        [0.32, 0.68].forEach((ry) => {
          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(isZ ? 0.09 : len, 0.11, isZ ? len : 0.09),
            mat,
          );
          rail.position.set(ox, ry, oz);
          rail.castShadow = true;
          g.add(rail);
        });
      }
      return g;
    };

    const armN = makeArm('n');
    const armS = makeArm('s');
    const armE = makeArm('e');
    const armW = makeArm('w');
    // Default standalone look shows E & W rails until mask updates
    armN.visible = false;
    armS.visible = false;
    armE.visible = true;
    armW.visible = true;
    group.add(armN, armS, armE, armW);

    updateConnections = (mask) => {
      const any = mask.n || mask.s || mask.e || mask.w;
      if (!any) {
        armN.visible = false;
        armS.visible = false;
        armE.visible = true;
        armW.visible = true;
      } else {
        armN.visible = mask.n;
        armS.visible = mask.s;
        armE.visible = mask.e;
        armW.visible = mask.w;
      }
    };
  } else if (type === 'flower_bed') {
    const woodMat = new THREE.MeshStandardMaterial({
      map: textures.woodPlank,
      color: 0xa67444,
      roughness: 0.88,
    });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.98 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x438a3b, roughness: 0.84 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.34, 1.18), woodMat);
    box.position.y = 0.17;
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);

    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.3, 0.98), soilMat);
    soil.position.y = 0.22;
    group.add(soil);

    const petalColors = [0xe85a70, 0xf2c94c, 0x9b6bd4, 0xf28d4b, 0xff7da8, 0xf6de5e];
    [
      [-0.48, -0.22],
      [0, -0.24],
      [0.48, -0.2],
      [-0.45, 0.22],
      [0.02, 0.22],
      [0.48, 0.24],
    ].forEach(([fx, fz], idx) => {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), leafMat);
      bush.position.set(fx, 0.42, fz);
      bush.castShadow = true;
      group.add(bush);

      const bloom = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.12, 0),
        new THREE.MeshStandardMaterial({ color: petalColors[idx % petalColors.length], roughness: 0.65 }),
      );
      bloom.position.set(fx, 0.56, fz);
      group.add(bloom);
    });
    if (!forGhost) addContactShadow(group, textures, 0.95, 0.72, 0.24);
  } else if (type === 'hay_bale') {
    const bale = buildHayBale();
    bale.position.y = 0;
    group.add(bale);
    if (!forGhost) addContactShadow(group, textures, 0.85, 0.75, 0.24);
  } else if (type === 'wood_bench') {
    const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0xa67342, roughness: 0.85 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x5d3d24, roughness: 0.88 });
    [-0.68, 0.68].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.52), darkMat);
      leg.position.set(lx, 0.23, 0);
      leg.castShadow = true;
      group.add(leg);
    });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 0.56), woodMat);
    seat.position.set(0, 0.48, 0);
    seat.castShadow = true;
    seat.receiveShadow = true;
    group.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.44, 0.09), woodMat);
    back.position.set(0, 0.76, -0.24);
    back.rotation.x = -0.14;
    back.castShadow = true;
    group.add(back);
    if (!forGhost) addContactShadow(group, textures, 0.9, 0.48, 0.22);
  } else if (type === 'scarecrow') {
    const postMat = new THREE.MeshStandardMaterial({ color: 0x78502e, roughness: 0.9 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xc9523e, roughness: 0.84 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xe6be54, roughness: 0.92, flatShading: true });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x997038, roughness: 0.88 });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.05, 6), postMat);
    pole.position.y = 1.02;
    pole.castShadow = true;
    group.add(pole);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.1, 0.08), postMat);
    cross.position.y = 1.46;
    cross.castShadow = true;
    group.add(cross);
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.28), shirtMat);
    shirt.position.y = 1.28;
    shirt.castShadow = true;
    group.add(shirt);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 7), strawMat);
    head.position.y = 1.84;
    head.castShadow = true;
    group.add(head);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 8), hatMat);
    brim.position.y = 2.02;
    group.add(brim);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 7), hatMat);
    crown.position.y = 2.2;
    crown.castShadow = true;
    group.add(crown);
    if (!forGhost) addContactShadow(group, textures, 0.56, 0.56, 0.24);
  } else if (type === 'picnic_table') {
    const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0xb57c48, roughness: 0.85 });
    const clothMat = new THREE.MeshStandardMaterial({ color: 0xd94848, roughness: 0.82 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.82 });

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.12, 1.05), woodMat);
    top.position.set(0, 0.78, 0);
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.135, 1.12), clothMat);
    cloth.position.set(0, 0.79, 0);
    group.add(cloth);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 1.14), whiteMat);
    stripe.position.set(0, 0.79, 0);
    group.add(stripe);

    [-0.68, 0.68].forEach((bz) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.1, 0.32), woodMat);
      bench.position.set(0, 0.44, bz);
      bench.castShadow = true;
      group.add(bench);
    });
    [-0.62, 0.62].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 1.48), woodMat);
      leg.position.set(lx, 0.38, 0);
      leg.castShadow = true;
      group.add(leg);
    });
    if (!forGhost) addContactShadow(group, textures, 1.15, 0.95, 0.28);
  } else if (type === 'street_lamp' || type === 'lantern_post') {
    const isWood = type === 'lantern_post';
    const postMat = new THREE.MeshStandardMaterial({
      color: isWood ? 0x7a502d : 0x353b40,
      roughness: isWood ? 0.85 : 0.42,
      metalness: isWood ? 0.05 : 0.78,
    });
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(isWood ? 0.18 : 0.24, isWood ? 0.24 : 0.34, 0.36, 8),
      postMat,
    );
    base.position.y = 0.18;
    base.castShadow = true;
    group.add(base);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(isWood ? 0.08 : 0.065, isWood ? 0.095 : 0.1, 2.55, 8),
      postMat,
    );
    pole.position.y = 1.55;
    pole.castShadow = true;
    group.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 0.09), postMat);
    arm.position.set(0.24, 2.75, 0);
    arm.castShadow = true;
    group.add(arm);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(isWood ? 0.26 : 0.28, 0.2, isWood ? 4 : 6),
      new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.45, metalness: 0.6 }),
    );
    cap.position.set(0.46, 2.66, 0);
    group.add(cap);

    lampGlassMat = new THREE.MeshStandardMaterial({
      color: isWood ? 0xffdfb0 : 0xfff0c2,
      emissive: isWood ? 0xff9b33 : 0xffb84d,
      emissiveIntensity: 0.28,
      roughness: 0.2,
    });
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(isWood ? 0.13 : 0.16, isWood ? 0.11 : 0.12, 0.34, 6),
      lampGlassMat,
    );
    glass.position.set(0.46, 2.44, 0);
    group.add(glass);

    if (!forGhost) {
      lampLight = new THREE.PointLight(isWood ? 0xffa64d : 0xffbe5e, 0, 14, 1.5);
      lampLight.position.set(0.46, 2.38, 0);
      group.add(lampLight);
      addContactShadow(group, textures, 0.55, 0.55, 0.25);
    }
  } else if (type === 'blossom_tree') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x73523b, roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.85, 7), trunkMat);
    trunk.position.y = 0.92;
    trunk.castShadow = true;
    group.add(trunk);

    const pinks = [0xf599b5, 0xfac2d3, 0xe87b9e];
    [
      [0, 2.35, 0, 1.05],
      [0.62, 2.05, 0.32, 0.72],
      [-0.62, 2.08, -0.22, 0.74],
      [0.14, 2.15, -0.62, 0.68],
      [-0.18, 2.75, 0.18, 0.64],
    ].forEach(([cx, cy, cz, r], i) => {
      const puff = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r, 1),
        new THREE.MeshStandardMaterial({ color: pinks[i % pinks.length], roughness: 0.8, flatShading: true }),
      );
      puff.position.set(cx, cy, cz);
      puff.scale.set(1.06, 0.88, 1.04);
      puff.castShadow = true;
      group.add(puff);
    });
    if (!forGhost) addContactShadow(group, textures, 1.35, 1.35, 0.3);
  } else if (type === 'flower_arch') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.76 });
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x458c3b, roughness: 0.82, flatShading: true });
    const roseMat = new THREE.MeshStandardMaterial({ color: 0xe35f8c, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5cc4c, roughness: 0.65 });

    [-1.02, 1.02].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.95, 0.16), woodMat);
      post.position.set(px, 0.97, 0);
      post.castShadow = true;
      group.add(post);
    });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.085, 6, 16, Math.PI), woodMat);
    arch.position.set(0, 1.92, 0);
    arch.castShadow = true;
    group.add(arch);

    for (let i = 0; i <= 8; i += 1) {
      const a = (i / 8) * Math.PI;
      const vx = Math.cos(a) * 1.02;
      const vy = 1.92 + Math.sin(a) * 1.02;
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), vineMat);
      leaf.position.set(vx, vy, (i % 2 === 0 ? 1 : -1) * 0.08);
      leaf.castShadow = true;
      group.add(leaf);
      const rose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), i % 3 === 0 ? goldMat : roseMat);
      rose.position.set(vx, vy + 0.08, (i % 2 === 0 ? 1 : -1) * 0.18);
      group.add(rose);
    }
    if (!forGhost) addContactShadow(group, textures, 1.25, 0.65, 0.24);
  } else if (type === 'fountain') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xbcb8ae, roughness: 0.86, flatShading: true });
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x4db8e3,
      roughness: 0.12,
      metalness: 0.18,
    });
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.32, 0.38, 12), stoneMat);
    rim.position.y = 0.19;
    rim.castShadow = true;
    rim.receiveShadow = true;
    group.add(rim);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.06, 12), waterMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.39;
    group.add(pool);

    waterRipple = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.42, 16),
      new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide }),
    );
    waterRipple.rotation.x = -Math.PI / 2;
    waterRipple.position.y = 0.405;
    group.add(waterRipple);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.1, 8), stoneMat);
    pillar.position.y = 0.72;
    pillar.castShadow = true;
    group.add(pillar);
    const topBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.28, 0.24, 10), stoneMat);
    topBasin.position.y = 1.26;
    topBasin.castShadow = true;
    group.add(topBasin);
    const spout = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 7),
      new THREE.MeshStandardMaterial({ color: 0xaee8ff, transparent: true, opacity: 0.85, roughness: 0.1 }),
    );
    spout.position.y = 1.54;
    group.add(spout);
    if (!forGhost) addContactShadow(group, textures, 1.45, 1.45, 0.32);
  } else if (type === 'gazebo') {
    const deckMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0xd9c2a2, roughness: 0.86 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.76 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x62825e, roughness: 0.8, flatShading: true });

    const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.78, 0.26, 8), deckMat);
    deck.position.y = 0.13;
    deck.castShadow = true;
    deck.receiveShadow = true;
    group.add(deck);

    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.05, 6), postMat);
      post.position.set(Math.cos(a) * 1.48, 1.15, Math.sin(a) * 1.48);
      post.castShadow = true;
      group.add(post);
      if (i % 4 !== 0) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.1, 0.08), postMat);
        const midA = a + Math.PI / 8;
        rail.position.set(Math.cos(midA) * 1.38, 0.72, Math.sin(midA) * 1.38);
        rail.rotation.y = -midA + Math.PI / 2;
        group.add(rail);
      }
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.15, 1.35, 8), roofMat);
    roof.position.y = 2.82;
    roof.castShadow = true;
    group.add(roof);
    const finial = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xe6be54, metalness: 0.65, roughness: 0.3 }),
    );
    finial.position.y = 3.55;
    group.add(finial);
    if (!forGhost) addContactShadow(group, textures, 1.95, 1.95, 0.34);
  } else if (type === 'wishing_well') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9c968b, roughness: 0.92 });
    const woodMat = new THREE.MeshStandardMaterial({
      map: textures.woodPlank,
      color: 0xa67342,
      roughness: 0.85,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: textures.roofShingle,
      color: 0x76503a,
      roughness: 0.86,
    });
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x4ca9d4,
      roughness: 0.14,
      metalness: 0.2,
    });

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.82, 12), stoneMat);
    ring.position.y = 0.41;
    ring.castShadow = true;
    ring.receiveShadow = true;
    group.add(ring);

    const water = new THREE.Mesh(new THREE.CircleGeometry(0.76, 12), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.72;
    group.add(water);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.13, 6, 12), stoneMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.82;
    rim.castShadow = true;
    group.add(rim);

    [-0.8, 0.8].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 0.16), woodMat);
      post.position.set(px, 1.45, 0);
      post.castShadow = true;
      group.add(post);
    });

    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.15), roofMat);
    roofLeft.position.set(0, 2.38, 0.42);
    roofLeft.rotation.x = 0.55;
    roofLeft.castShadow = true;
    group.add(roofLeft);

    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.15), roofMat);
    roofRight.position.set(0, 2.38, -0.42);
    roofRight.rotation.x = -0.55;
    roofRight.castShadow = true;
    group.add(roofRight);

    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.24, 8), woodMat);
    bucket.position.set(0, 1.28, 0);
    group.add(bucket);
    const rope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.85, 5),
      new THREE.MeshStandardMaterial({ color: 0xcab082, roughness: 0.9 }),
    );
    rope.position.set(0, 1.72, 0);
    group.add(rope);

    if (!forGhost) addContactShadow(group, textures, 1.2, 1.2, 0.3);
  } else {
    // Classic Parked Red Tractor
    const redMat = new THREE.MeshStandardMaterial({ color: 0xc9352b, roughness: 0.48, metalness: 0.15 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x2a2d30, roughness: 0.92 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xf0c238, roughness: 0.45, metalness: 0.2 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x454a50, roughness: 0.55, metalness: 0.65 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xcce8ff,
      transparent: true,
      opacity: 0.65,
      roughness: 0.12,
    });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 2.35), darkMetal);
    chassis.position.set(0, 0.62, 0.1);
    chassis.castShadow = true;
    group.add(chassis);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.72, 1.45), redMat);
    hood.position.set(0, 1.12, 0.58);
    hood.castShadow = true;
    group.add(hood);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.5, 0.08), rimMat);
    grille.position.set(0, 1.1, 1.32);
    group.add(grille);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 8), darkMetal);
    exhaust.position.set(0.35, 1.82, 0.92);
    exhaust.castShadow = true;
    group.add(exhaust);

    const cabBase = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.52, 1.1), redMat);
    cabBase.position.set(0, 1.05, -0.58);
    cabBase.castShadow = true;
    group.add(cabBase);

    const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.92, 0.98), glassMat);
    cabGlass.position.set(0, 1.72, -0.58);
    group.add(cabGlass);

    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 1.24), redMat);
    cabRoof.position.set(0, 2.22, -0.58);
    cabRoof.castShadow = true;
    group.add(cabRoof);

    [-0.78, 0.78].forEach((wx) => {
      const rearTire = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.42, 14), tireMat);
      rearTire.rotation.z = Math.PI / 2;
      rearTire.position.set(wx, 0.68, -0.55);
      rearTire.castShadow = true;
      group.add(rearTire);

      const rearRim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.45, 10), rimMat);
      rearRim.rotation.z = Math.PI / 2;
      rearRim.position.set(wx, 0.68, -0.55);
      group.add(rearRim);

      const frontTire = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12), tireMat);
      frontTire.rotation.z = Math.PI / 2;
      frontTire.position.set(wx * 0.85, 0.38, 0.95);
      frontTire.castShadow = true;
      group.add(frontTire);

      const frontRim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.31, 8), rimMat);
      frontRim.rotation.z = Math.PI / 2;
      frontRim.position.set(wx * 0.85, 0.38, 0.95);
      group.add(frontRim);
    });

    if (!forGhost) addContactShadow(group, textures, 1.45, 1.85, 0.34);
  }

  const def = DECORATIONS[type];
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(
      Math.max(1.0, def.halfWidth * 2),
      def.isGround ? 0.32 : 2.1,
      Math.max(1.0, def.halfDepth * 2),
    ),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.y = def.isGround ? 0.16 : 1.05;
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    lampLight,
    lampGlassMat,
    waterRipple,
    updateConnections,
    dispose() {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
    },
  };
}

export function buildDecorGhost(type: DecorType, textures: ProceduralTextureSet): DecorGhostHandle {
  const rig = buildDecorationModel(type, textures, true);
  const def = DECORATIONS[type];

  const padMat = new THREE.MeshBasicMaterial({
    color: 0x38b84c,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(def.halfWidth * 2 + 0.15, def.halfDepth * 2 + 0.15),
    padMat,
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.08;
  rig.group.add(pad);

  const tintMats: THREE.MeshStandardMaterial[] = [];
  rig.group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.material instanceof THREE.MeshStandardMaterial) {
      const m = mesh.material.clone();
      m.transparent = true;
      m.opacity = 0.72;
      m.depthWrite = false;
      mesh.material = m;
      tintMats.push(m);
    }
  });

  return {
    group: rig.group,
    setValid(valid: boolean) {
      padMat.color.setHex(valid ? 0x38b84c : 0xe0483e);
      const tint = valid ? 0x8ef59c : 0xff7b73;
      tintMats.forEach((m) => {
        m.emissive.setHex(tint);
        m.emissiveIntensity = 0.28;
      });
    },
    dispose() {
      rig.dispose();
    },
  };
}

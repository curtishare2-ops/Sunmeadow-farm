import * as THREE from 'three';
import { ANIMALS, getPenBounds, getPenTierInfo } from '../game/animals';
import { SeasonTheme } from '../game/seasons';
import { AnimalType } from '../game/types';

export interface BuiltSpeciesPen {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  species: AnimalType;
  level: number;
  waterMesh?: THREE.Mesh;
  signTexture: THREE.CanvasTexture;
}

function makeSignTexture(
  name: string,
  count: number,
  cap: number,
  level: number,
  accentHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  const isMaster = level >= 5;
  ctx.fillStyle = isMaster ? '#3a2b14' : '#4a321f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = isMaster ? '#f2c54a' : accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);

  ctx.fillStyle = isMaster ? '#ffe89c' : '#fff7e6';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 14), canvas.width / 2, 34);

  const countText = `${count}/${cap}  •  Lv.${level}`;
  ctx.fillStyle = count >= cap ? '#ffb580' : '#d6ecc8';
  ctx.font = 'bold 23px monospace';
  ctx.fillText(countText, canvas.width / 2, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildSpeciesPen(
  species: AnimalType,
  level: number,
  count: number,
  season: SeasonTheme,
): BuiltSpeciesPen {
  const def = ANIMALS[species];
  const tier = getPenTierInfo(level);
  const bounds = getPenBounds(species, level);
  const group = new THREE.Group();
  group.position.set(bounds.cx, 0, bounds.cz);

  const half = bounds.half;
  const size = bounds.size;

  // Ground pad matching species habitat
  let groundColor = 0x7cb853;
  if (def.penGroundStyle === 'mud') groundColor = 0x6f4d34;
  else if (def.penGroundStyle === 'hay') groundColor = 0xc9a34c;
  else if (def.penGroundStyle === 'stone') groundColor = 0x8e928d;
  else if (def.penGroundStyle === 'forest') groundColor = 0x4d7340;
  else if (def.penGroundStyle === 'snow') groundColor = 0xdce8f0;
  else if (def.penGroundStyle === 'hive') groundColor = 0x85b34f;
  else if (def.penGroundStyle === 'water') groundColor = 0x6a9c4d;

  if (season.roofSnow && def.penGroundStyle === 'grass') {
    groundColor = 0xd5e3ec;
  }

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(size - 0.12, 0.08, size - 0.12),
    new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.94 }),
  );
  floor.position.y = 0.04;
  floor.receiveShadow = true;
  group.add(floor);

  let waterMesh: THREE.Mesh | undefined;

  // Species-specific habitat props
  if (def.penGroundStyle === 'water') {
    const isKoi = species === 'koi';
    const poolW = isKoi ? size - 0.75 : size * 0.56;
    const poolD = isKoi ? size - 0.75 : size * 0.52;
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(poolW + 0.36, 0.24, poolD + 0.36),
      new THREE.MeshStandardMaterial({ color: isKoi ? 0x7d8287 : 0x8c7051, roughness: 0.88 }),
    );
    rim.position.set(isKoi ? 0 : -0.6, 0.12, isKoi ? 0 : -0.4);
    rim.castShadow = true;
    rim.receiveShadow = true;
    group.add(rim);

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(poolW, poolD),
      new THREE.MeshStandardMaterial({
        color: isKoi ? 0x2a88a8 : 0x3ea4c7,
        roughness: 0.2,
        metalness: 0.12,
      }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(isKoi ? 0 : -0.6, 0.245, isKoi ? 0 : -0.4);
    water.receiveShadow = true;
    group.add(water);
    waterMesh = water;

    // Lily pads for charm
    const padMat = new THREE.MeshStandardMaterial({ color: 0x3f8f44, roughness: 0.8 });
    const pad1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 10), padMat);
    pad1.position.set(isKoi ? -1.1 : -1.2, 0.26, isKoi ? 0.9 : -0.6);
    group.add(pad1);
    const pad2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 10), padMat);
    pad2.position.set(isKoi ? 1.0 : -0.2, 0.26, isKoi ? -0.9 : -0.9);
    group.add(pad2);
  } else if (def.penGroundStyle === 'mud') {
    const puddle = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.25, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0x4d3320, roughness: 0.55 }),
    );
    puddle.position.set(0.4, 0.07, -0.3);
    puddle.receiveShadow = true;
    group.add(puddle);
  } else if (def.penGroundStyle === 'hay') {
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xe3b849, roughness: 0.9 });
    const bale = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.65), hayMat);
    bale.position.set(-half + 0.95, 0.34, -half + 0.85);
    bale.castShadow = true;
    bale.receiveShadow = true;
    group.add(bale);
  } else if (def.penGroundStyle === 'stone') {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x767a7d, roughness: 0.92, flatShading: true });
    const rock1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), rockMat);
    rock1.position.set(-half + 1.05, 0.35, -half + 0.95);
    rock1.scale.set(1.2, 0.72, 1.0);
    rock1.castShadow = true;
    group.add(rock1);
    const rock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), rockMat);
    rock2.position.set(half - 0.9, 0.24, -half + 0.9);
    rock2.castShadow = true;
    group.add(rock2);
  } else if (def.penGroundStyle === 'forest') {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.24, 1.45, 7),
      new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.9 }),
    );
    log.rotation.z = Math.PI / 2;
    log.rotation.y = 0.4;
    log.position.set(-half + 1.25, 0.24, -half + 0.95);
    log.castShadow = true;
    group.add(log);

    const pine = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 1.35, 6),
      new THREE.MeshStandardMaterial({ color: 0x2f6339, flatShading: true, roughness: 0.85 }),
    );
    pine.position.set(half - 0.85, 0.78, -half + 0.85);
    pine.castShadow = true;
    group.add(pine);
  } else if (def.penGroundStyle === 'snow') {
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xf0f6fa, roughness: 0.85, flatShading: true }),
    );
    mound.position.set(-half + 1.05, 0.14, -half + 0.95);
    mound.scale.set(1.2, 0.45, 1.0);
    mound.receiveShadow = true;
    group.add(mound);

    const spruce = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 1.4, 6),
      new THREE.MeshStandardMaterial({ color: 0x2f5946, flatShading: true, roughness: 0.85 }),
    );
    spruce.position.set(half - 0.82, 0.82, -half + 0.82);
    spruce.castShadow = true;
    group.add(spruce);
  } else if (def.penGroundStyle === 'hive') {
    const flowerColors = [0xf5c52b, 0x9c6ad6, 0xe86c8c];
    for (let i = 0; i < 6; i += 1) {
      const f = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.16, 0),
        new THREE.MeshStandardMaterial({ color: flowerColors[i % 3], roughness: 0.7 }),
      );
      const a = (i / 6) * Math.PI * 2;
      f.position.set(Math.cos(a) * (half - 0.85), 0.2, Math.sin(a) * (half - 0.85));
      group.add(f);
    }
  }

  // Upgrade-tier fence styling
  let postColor = 0x7c502c;
  let railColor = 0x9b6b3e;
  let postSize = 0.2;
  let postHeight = 0.95;
  let railMetalness = 0.05;
  let hasGoldCap = false;

  if (level === 2) {
    postColor = 0xf4f0e6;
    railColor = 0xebe6d9;
    postSize = 0.22;
    postHeight = 1.0;
  } else if (level === 3) {
    postColor = 0x868c91;
    railColor = 0x8c5b32;
    postSize = 0.3;
    postHeight = 1.08;
  } else if (level === 4) {
    postColor = 0x3b3f45;
    railColor = 0x5c3e26;
    postSize = 0.28;
    postHeight = 1.15;
    railMetalness = 0.45;
  } else if (level >= 5) {
    postColor = 0x3a2e1a;
    railColor = 0xd9a738;
    postSize = 0.3;
    postHeight = 1.24;
    railMetalness = 0.68;
    hasGoldCap = true;
  }

  const postMat = new THREE.MeshStandardMaterial({
    color: postColor,
    roughness: level >= 4 ? 0.45 : 0.84,
    metalness: level >= 4 ? 0.35 : 0.02,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: railColor,
    roughness: level >= 5 ? 0.3 : 0.72,
    metalness: railMetalness,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5c84a,
    emissive: 0x5e4100,
    emissiveIntensity: 0.35,
    metalness: 0.85,
    roughness: 0.22,
  });

  // Corner posts + midpoint posts
  const corners = [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
    [0, -half],
    [half, 0],
    [-half, 0],
  ];
  for (const [px, pz] of corners) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(postSize, postHeight, postSize),
      postMat,
    );
    post.position.set(px, postHeight / 2, pz);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);

    if (hasGoldCap && Math.abs(px) === half && Math.abs(pz) === half) {
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat);
      finial.position.set(px, postHeight + 0.16, pz);
      group.add(finial);
    }
  }

  // Rails on all 4 sides (with front gate gap facing +X toward the crop field!)
  const addRail = (x: number, y: number, z: number, w: number, d: number) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.11, d), railMat);
    rail.position.set(x, y, z);
    rail.castShadow = true;
    group.add(rail);
  };

  for (const ry of [0.38, 0.76]) {
    addRail(0, ry, -half, size, 0.1);
    addRail(0, ry, half, size, 0.1);
    addRail(-half, ry, 0, 0.1, size);
    // Front (+X) split rail leaving a neat entry gate
    const sideLen = size * 0.34;
    addRail(half, ry, -half + sideLen / 2, 0.1, sideLen);
    addRail(half, ry, half - sideLen / 2, 0.1, sideLen);
  }

  // Wooden Nameplate Sign right beside the front gate (+X side)
  const signTexture = makeSignTexture(def.name, count, tier.capacity, level, def.accentHex);
  const signGroup = new THREE.Group();
  signGroup.position.set(half + 0.35, 0, 1.35);

  const signPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 1.28, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x5d3d22, roughness: 0.9 }),
  );
  signPost.position.y = 0.64;
  signPost.castShadow = true;
  signGroup.add(signPost);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.72, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x4a321f, roughness: 0.85 }),
  );
  signBoard.position.y = 1.28;
  signBoard.castShadow = true;
  signGroup.add(signBoard);

  const faceMat = new THREE.MeshBasicMaterial({ map: signTexture });
  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.64), faceMat);
  frontFace.rotation.y = Math.PI / 2;
  frontFace.position.set(0.068, 1.28, 0);
  signGroup.add(frontFace);

  const backFace = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.64), faceMat);
  backFace.rotation.y = -Math.PI / 2;
  backFace.position.set(-0.068, 1.28, 0);
  signGroup.add(backFace);

  group.add(signGroup);

  // Invisible click hitbox covering the nameplate + front gate so tapping opens Pen Upgrade modal
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 2.0, 2.4),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.set(half + 0.25, 1.0, 1.1);
  hitMesh.userData = { penSpecies: species };
  group.add(hitMesh);

  return { group, hitMesh, species, level, waterMesh, signTexture };
}

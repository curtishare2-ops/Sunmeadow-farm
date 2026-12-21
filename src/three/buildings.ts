import * as THREE from 'three';
import { BUILDING_FOOTPRINT } from '../game/buildings';
import { BuildingType } from '../game/types';
import { addContactShadow } from './models';
import { ProceduralTextureSet } from './textures';

export interface BuildingRig {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  readyRing: THREE.Mesh;
  badgeHeight: number;
  // Animation hooks (only animated when building is actively crafting)
  rotorPivot?: THREE.Group; // Windmill 4-blade sails
  smokeOrigin?: THREE.Vector3; // Bakery chimney or Dairy steam vent (local space)
  glowMesh?: THREE.Mesh; // Bakery oven glow / Dairy warm lantern glow
  churnPivot?: THREE.Object3D; // Dairy butter churn plunger
  crankPivot?: THREE.Group; // Juice Press top crank wheel
  pressPlate?: THREE.Object3D; // Juice Press vertical press plate
  wheelPivot?: THREE.Group; // Loom spinning wheel
  shuttleMesh?: THREE.Object3D; // Loom sliding shuttle
  puffMeshes?: THREE.Mesh[]; // Local puff particles for bakery/dairy/kitchen
  puffAges?: number[];
}

export interface BuildingBadgeTextures {
  ready: THREE.CanvasTexture;
  dispose: () => void;
}

export function createBuildingBadgeTextures(): BuildingBadgeTextures {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  // Outer golden halo
  const grad = ctx.createRadialGradient(64, 58, 18, 64, 58, 58);
  grad.addColorStop(0, 'rgba(255, 224, 96, 0.95)');
  grad.addColorStop(0.66, 'rgba(242, 178, 36, 0.42)');
  grad.addColorStop(1, 'rgba(242, 178, 36, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Warm rounded bubble
  ctx.beginPath();
  ctx.arc(64, 56, 38, 0, Math.PI * 2);
  ctx.fillStyle = '#fff0a8';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#c87e12';
  ctx.stroke();

  // Pointer tail
  ctx.beginPath();
  ctx.moveTo(52, 89);
  ctx.lineTo(64, 109);
  ctx.lineTo(76, 89);
  ctx.closePath();
  ctx.fillStyle = '#c87e12';
  ctx.fill();

  // Crisp golden package / craft sparkle icon inside
  ctx.fillStyle = '#e6971c';
  ctx.strokeStyle = '#7a4706';
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.roundRect(44, 42, 40, 30, 6);
  ctx.fill();
  ctx.stroke();

  // Ribbon / lid highlight
  ctx.fillStyle = '#fff9d6';
  ctx.fillRect(60, 42, 8, 30);
  ctx.fillRect(44, 53, 40, 6);

  // Small top sparkle star
  ctx.fillStyle = '#fffdf0';
  ctx.beginPath();
  ctx.arc(64, 34, 5, 0, Math.PI * 2);
  ctx.fill();

  const ready = new THREE.CanvasTexture(canvas);
  ready.colorSpace = THREE.SRGBColorSpace;
  ready.needsUpdate = true;

  return {
    ready,
    dispose: () => ready.dispose(),
  };
}

function buildBasePad(textures: ProceduralTextureSet, trimColor: number): THREE.Group {
  const pad = new THREE.Group();
  const s = BUILDING_FOOTPRINT;
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xc9beab,
    roughness: 0.92,
    map: textures.dirtPath,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(s, 0.14, s), stoneMat);
  base.position.y = 0.07;
  base.receiveShadow = true;
  base.castShadow = true;
  pad.add(base);

  const borderMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.85 });
  const rim = new THREE.Mesh(new THREE.BoxGeometry(s + 0.1, 0.08, s + 0.1), borderMat);
  rim.position.y = 0.04;
  rim.receiveShadow = true;
  pad.add(rim);

  return pad;
}

function buildSmokePuffs(origin: THREE.Vector3, count: number, color: number, size: number): {
  meshes: THREE.Mesh[];
  ages: number[];
} {
  const geo = new THREE.IcosahedronGeometry(size, 0);
  const meshes: THREE.Mesh[] = [];
  const ages: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.0 });
    const puff = new THREE.Mesh(geo, mat);
    puff.position.copy(origin);
    puff.visible = false;
    meshes.push(puff);
    ages.push((i / count) * 2.8);
  }
  return { meshes, ages };
}

export function buildCraftingBuilding(
  type: BuildingType,
  textures: ProceduralTextureSet,
  badgeTextures: BuildingBadgeTextures,
): BuildingRig {
  const group = new THREE.Group();
  let badgeHeight = 4.6;
  let rotorPivot: THREE.Group | undefined;
  let smokeOrigin: THREE.Vector3 | undefined;
  let glowMesh: THREE.Mesh | undefined;
  let churnPivot: THREE.Object3D | undefined;
  let crankPivot: THREE.Group | undefined;
  let pressPlate: THREE.Object3D | undefined;
  let wheelPivot: THREE.Group | undefined;
  let shuttleMesh: THREE.Object3D | undefined;
  let puffMeshes: THREE.Mesh[] | undefined;
  let puffAges: number[] | undefined;

  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    color: 0xffffff,
    roughness: 0.85,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x6b4829, roughness: 0.88 });
  const roofShingleMat = new THREE.MeshStandardMaterial({
    map: textures.roofShingle,
    color: 0xffffff,
    roughness: 0.84,
  });

  if (type === 'windmill') {
    badgeHeight = 5.4;
    group.add(buildBasePad(textures, 0x8f7d64));
    addContactShadow(group, textures, 2.05, 2.05, 0.34);

    // Tapered stone foundation
    const stoneBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.38, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0xa69c8b, roughness: 0.92, flatShading: true }),
    );
    stoneBase.position.y = 0.56;
    stoneBase.castShadow = true;
    stoneBase.receiveShadow = true;
    group.add(stoneBase);

    // Tapered wooden mill tower
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 1.16, 2.7, 8),
      new THREE.MeshStandardMaterial({ color: 0xcca471, roughness: 0.86, map: textures.woodPlank }),
    );
    tower.position.y = 2.3;
    tower.castShadow = true;
    tower.receiveShadow = true;
    group.add(tower);

    // Decorative wooden belt rings
    [1.02, 2.2, 3.55].forEach((ry, i) => {
      const r = 1.2 - i * 0.2;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.04, 0.14, 8), darkWoodMat);
      ring.position.y = ry;
      group.add(ring);
    });

    // Conical shingle roof cap
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.06, 1.05, 8), roofShingleMat);
    cap.position.y = 4.18;
    cap.castShadow = true;
    group.add(cap);

    // Arched door on front (+Z)
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.14), darkWoodMat);
    door.position.set(0, 0.58, 1.28);
    group.add(door);

    // Tiny flour sack beside door
    const sack = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 0.9 }),
    );
    sack.scale.set(0.9, 1.15, 0.85);
    sack.position.set(0.86, 0.4, 0.95);
    sack.castShadow = true;
    group.add(sack);

    // Rotating 4-blade canvas sails
    rotorPivot = new THREE.Group();
    rotorPivot.position.set(0, 3.35, 0.92);
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.22, 0.28, 8),
      darkWoodMat,
    );
    hub.rotation.x = Math.PI / 2;
    rotorPivot.add(hub);

    const sailMat = new THREE.MeshStandardMaterial({
      color: 0xfaf0d7,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 4; i += 1) {
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.15, 0.08), darkWoodMat);
      spar.position.y = 1.05;
      spar.castShadow = true;
      arm.add(spar);

      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.48, 0.03), sailMat);
      sail.position.set(0.26, 1.22, 0.02);
      sail.castShadow = true;
      arm.add(sail);

      rotorPivot.add(arm);
    }
    group.add(rotorPivot);
  } else if (type === 'bakery') {
    badgeHeight = 4.3;
    group.add(buildBasePad(textures, 0x9c5a3c));
    addContactShadow(group, textures, 2.05, 2.05, 0.34);

    // Warm brick oven body
    const brickMat = new THREE.MeshStandardMaterial({
      color: 0xc97655,
      roughness: 0.88,
      flatShading: true,
    });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf6ebd4, roughness: 0.86 });

    const mainWall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.65, 2.1), creamMat);
    mainWall.position.set(0, 0.96, -0.15);
    mainWall.castShadow = true;
    mainWall.receiveShadow = true;
    group.add(mainWall);

    // Rounded brick oven dome bulging on side/front
    const ovenBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 1.3), brickMat);
    ovenBase.position.set(-0.75, 0.78, 0.35);
    ovenBase.castShadow = true;
    group.add(ovenBase);

    const ovenArch = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.26, 10), brickMat);
    ovenArch.rotation.x = Math.PI / 2;
    ovenArch.position.set(-0.75, 1.26, 0.35);
    ovenArch.castShadow = true;
    group.add(ovenArch);

    // Glowing oven mouth (brightens warmly when actively crafting)
    const ovenGlowMat = new THREE.MeshStandardMaterial({
      color: 0x3b2214,
      emissive: 0xff7b1f,
      emissiveIntensity: 0.08,
      roughness: 0.6,
    });
    glowMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 10), ovenGlowMat);
    glowMesh.rotation.x = Math.PI / 2;
    glowMesh.position.set(-0.75, 1.0, 0.98);
    group.add(glowMesh);

    // Pitched shingle roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.25, 4), roofShingleMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 2.38, -0.15);
    roof.scale.set(1.12, 1, 0.98);
    roof.castShadow = true;
    group.add(roof);

    // Warm brick chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.45, 0.52), brickMat);
    chimney.position.set(-0.72, 2.75, -0.45);
    chimney.castShadow = true;
    group.add(chimney);

    const chimneyLip = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.66), darkWoodMat);
    chimneyLip.position.set(-0.72, 3.48, -0.45);
    group.add(chimneyLip);

    // Bakery door & bread shelf on right
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.02, 0.12), darkWoodMat);
    door.position.set(0.55, 0.65, 0.9);
    group.add(door);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.1, 0.55),
      new THREE.MeshStandardMaterial({ color: 0xc94236, roughness: 0.78 }),
    );
    awning.position.set(0.55, 1.38, 1.12);
    awning.rotation.x = 0.28;
    awning.castShadow = true;
    group.add(awning);

    // Mini bread counter with golden loaves
    const counter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 0.42), woodMat);
    counter.position.set(0.58, 0.38, 1.22);
    counter.castShadow = true;
    group.add(counter);

    const loafMat = new THREE.MeshStandardMaterial({ color: 0xd98f38, roughness: 0.78 });
    [-0.22, 0.18].forEach((lx) => {
      const loaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.14, 4, 8), loafMat);
      loaf.rotation.z = Math.PI / 2;
      loaf.position.set(0.58 + lx, 0.68, 1.22);
      group.add(loaf);
    });

    // Soft white chimney smoke puffs
    smokeOrigin = new THREE.Vector3(-0.72, 3.55, -0.45);
    const smoke = buildSmokePuffs(smokeOrigin, 5, 0xfaf9f5, 0.26);
    smoke.meshes.forEach((m) => group.add(m));
    puffMeshes = smoke.meshes;
    puffAges = smoke.ages;
  } else if (type === 'dairy') {
    badgeHeight = 4.4;
    group.add(buildBasePad(textures, 0x4b7ea8));
    addContactShadow(group, textures, 2.05, 2.05, 0.34);

    const creamWallMat = new THREE.MeshStandardMaterial({ color: 0xf9f3e3, roughness: 0.86 });
    const blueTrimMat = new THREE.MeshStandardMaterial({ color: 0x4786bd, roughness: 0.74 });
    const blueRoofMat = new THREE.MeshStandardMaterial({ color: 0x3b6e9c, roughness: 0.78, flatShading: true });

    // Creamery barn body
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.72, 1.95), creamWallMat);
    body.position.set(-0.15, 1.0, -0.18);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Blue corner trims & baseboard
    const baseBand = new THREE.Mesh(new THREE.BoxGeometry(2.43, 0.28, 2.03), blueTrimMat);
    baseBand.position.set(-0.15, 0.28, -0.18);
    group.add(baseBand);

    // Pitched slate-blue roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.2, 4), blueRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-0.15, 2.45, -0.18);
    roof.scale.set(1.12, 1, 0.94);
    roof.castShadow = true;
    group.add(roof);

    // Rooftop dairy cupola vent
    const cupola = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.48, 0.6), creamWallMat);
    cupola.position.set(-0.15, 3.0, -0.18);
    cupola.castShadow = true;
    group.add(cupola);
    const cupolaRoof = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.34, 4), blueRoofMat);
    cupolaRoof.rotation.y = Math.PI / 4;
    cupolaRoof.position.set(-0.15, 3.38, -0.18);
    group.add(cupolaRoof);

    // Arched door & warm window glow (brightens gently while active)
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.1, 0.12), blueTrimMat);
    door.position.set(-0.35, 0.69, 0.8);
    group.add(door);

    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xdff0ff,
      emissive: 0xffd770,
      emissiveIntensity: 0.12,
      roughness: 0.3,
    });
    glowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.12), glowMat);
    glowMesh.position.set(0.55, 1.15, 0.8);
    group.add(glowMesh);

    // Wooden butter churn barrel on the front-right pad
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.72, 10), woodMat);
    barrel.position.set(1.02, 0.5, 0.88);
    barrel.castShadow = true;
    group.add(barrel);
    [0.34, 0.66].forEach((by) => {
      const hoop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.06, 10),
        new THREE.MeshStandardMaterial({ color: 0x5d646b, metalness: 0.6, roughness: 0.4 }),
      );
      hoop.position.set(1.02, by, 0.88);
      group.add(hoop);
    });

    // Animated churn dasher stick
    const plunger = new THREE.Group();
    plunger.position.set(1.02, 0.88, 0.88);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 6), darkWoodMat);
    stick.position.y = 0.25;
    plunger.add(stick);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.07), darkWoodMat);
    handle.position.y = 0.56;
    plunger.add(handle);
    group.add(plunger);
    churnPivot = plunger;

    // Silver milk can
    const canMat = new THREE.MeshStandardMaterial({ color: 0xd4dde3, metalness: 0.65, roughness: 0.32 });
    const milkCan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.46, 10), canMat);
    milkCan.position.set(-1.12, 0.37, 0.92);
    milkCan.castShadow = true;
    group.add(milkCan);
    const canLid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.1, 10), canMat);
    canLid.position.set(-1.12, 0.64, 0.92);
    group.add(canLid);

    // Gentle steam puffs from cupola while active
    smokeOrigin = new THREE.Vector3(-0.15, 3.42, -0.18);
    const steam = buildSmokePuffs(smokeOrigin, 4, 0xf2f8ff, 0.22);
    steam.meshes.forEach((m) => group.add(m));
    puffMeshes = steam.meshes;
    puffAges = steam.ages;
  } else if (type === 'juice_press') {
    badgeHeight = 3.9;
    group.add(buildBasePad(textures, 0xb84048));
    addContactShadow(group, textures, 2.0, 2.0, 0.32);

    const redMat = new THREE.MeshStandardMaterial({ color: 0xd1424c, roughness: 0.72 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfff8ed, roughness: 0.78 });

    // Wooden stand counter base
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.88, 1.65), woodMat);
    counter.position.set(0, 0.58, -0.05);
    counter.castShadow = true;
    counter.receiveShadow = true;
    group.add(counter);

    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 1.8), darkWoodMat);
    counterTop.position.set(0, 1.06, -0.05);
    counterTop.castShadow = true;
    group.add(counterTop);

    // 4 Corner support posts for the awning
    [
      [-1.12, -0.72],
      [1.12, -0.72],
      [-1.12, 0.62],
      [1.12, 0.62],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.9, 0.16), darkWoodMat);
      post.position.set(px, 1.95, pz);
      post.castShadow = true;
      group.add(post);
    });

    // Striped red-and-cream wooden awning
    for (let i = 0; i < 6; i += 1) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.47, 0.12, 2.25),
        i % 2 === 0 ? redMat : whiteMat,
      );
      stripe.position.set(-1.17 + i * 0.47, 2.86, 0.0);
      stripe.rotation.x = 0.22;
      stripe.castShadow = true;
      group.add(stripe);
    }

    // Central timber fruit press frame
    const pressVat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: 0xa66938, roughness: 0.8 }),
    );
    pressVat.position.set(0, 1.43, -0.05);
    pressVat.castShadow = true;
    group.add(pressVat);

    // Glowing red berry juice pool inside vat
    const juiceMat = new THREE.MeshStandardMaterial({ color: 0xd92f46, roughness: 0.24, metalness: 0.1 });
    const juice = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 10), juiceMat);
    juice.position.set(0, 1.72, -0.05);
    group.add(juice);

    // Vertical screw press plate (moves up/down when crafting)
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 10), darkWoodMat);
    plate.position.set(0, 1.9, -0.05);
    group.add(plate);
    pressPlate = plate;

    // Animated crank wheel on top
    const crank = new THREE.Group();
    crank.position.set(0, 2.38, -0.05);
    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.68, 6),
      new THREE.MeshStandardMaterial({ color: 0x5d646b, metalness: 0.6, roughness: 0.38 }),
    );
    screw.position.y = -0.25;
    crank.add(screw);
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.09), redMat);
    crank.add(crossBar);
    [-0.45, 0.45].forEach((kx) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), darkWoodMat);
      knob.position.set(kx, 0, 0);
      crank.add(knob);
    });
    group.add(crank);
    crankPivot = crank;

    // Berry crate filled with red strawberries on front corner
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.56), woodMat);
    crate.position.set(-0.88, 1.29, 0.25);
    crate.castShadow = true;
    group.add(crate);
    const berryMat = new THREE.MeshStandardMaterial({ color: 0xde3747, roughness: 0.55 });
    [
      [-1.02, 0.18],
      [-0.78, 0.2],
      [-0.9, 0.35],
    ].forEach(([bx, bz]) => {
      const berry = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), berryMat);
      berry.position.set(bx, 1.5, bz);
      group.add(berry);
    });

    // Jam jars on right side of stand
    [0.8, 1.06].forEach((jx) => {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.24, 8),
        new THREE.MeshStandardMaterial({ color: 0xdc3b4c, roughness: 0.25 }),
      );
      jar.position.set(jx, 1.24, 0.32);
      group.add(jar);
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.06, 8),
        new THREE.MeshStandardMaterial({ color: 0xf4d878, roughness: 0.4, metalness: 0.3 }),
      );
      lid.position.set(jx, 1.38, 0.32);
      group.add(lid);
    });
  } else if (type === 'loom') {
    badgeHeight = 4.2;
    group.add(buildBasePad(textures, 0x8d5b8c));
    addContactShadow(group, textures, 2.05, 2.05, 0.34);

    const plumMat = new THREE.MeshStandardMaterial({ color: 0x8d5b8c, roughness: 0.72 });
    const clothBlueMat = new THREE.MeshStandardMaterial({ color: 0x6296bf, roughness: 0.85, side: THREE.DoubleSide });
    const creamYarnMat = new THREE.MeshStandardMaterial({ color: 0xf6ebd4, roughness: 0.92 });
    const coralYarnMat = new THREE.MeshStandardMaterial({ color: 0xcf5d4e, roughness: 0.9 });

    // Raised wooden deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 2.2), woodMat);
    deck.position.set(0, 0.22, -0.05);
    deck.receiveShadow = true;
    deck.castShadow = true;
    group.add(deck);

    // Tall loom frame posts & top beam
    [
      [-1.08, -0.82],
      [1.08, -0.82],
      [-1.08, 0.56],
      [1.08, 0.56],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.25, 0.16), darkWoodMat);
      post.position.set(px, 1.42, pz);
      post.castShadow = true;
      group.add(post);
    });
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.2), darkWoodMat);
    topBeam.position.set(0, 2.52, -0.15);
    topBeam.castShadow = true;
    group.add(topBeam);

    // Striped plum-and-cream tailor canopy roof
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.16, 2.0), plumMat);
    canopy.position.set(0, 2.75, -0.12);
    canopy.rotation.x = 0.16;
    canopy.castShadow = true;
    group.add(canopy);

    // Central loom bed & woven cloth
    const loomFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.1), woodMat);
    loomFrame.position.set(-0.22, 0.78, -0.08);
    loomFrame.castShadow = true;
    group.add(loomFrame);

    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 1.14), clothBlueMat);
    cloth.position.set(-0.22, 1.28, -0.08);
    group.add(cloth);

    // Animated sliding shuttle riding across the cloth
    const shuttle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.14), coralYarnMat);
    shuttle.position.set(-0.22, 1.38, 0.05);
    shuttle.castShadow = true;
    group.add(shuttle);
    shuttleMesh = shuttle;

    // Spinning wooden wheel on the right side
    wheelPivot = new THREE.Group();
    wheelPivot.position.set(0.95, 1.15, 0.1);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.065, 7, 16), darkWoodMat);
    rim.rotation.y = Math.PI / 2;
    rim.castShadow = true;
    wheelPivot.add(rim);
    for (let i = 0; i < 4; i += 1) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.96, 0.05), woodMat);
      spoke.rotation.x = (i * Math.PI) / 4;
      wheelPivot.add(spoke);
    }
    group.add(wheelPivot);

    // Yarn basket in front
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.34, 8), darkWoodMat);
    basket.position.set(-0.88, 0.48, 0.85);
    basket.castShadow = true;
    group.add(basket);
    const ball1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), creamYarnMat);
    ball1.position.set(-0.94, 0.68, 0.86);
    group.add(ball1);
    const ball2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), coralYarnMat);
    ball2.position.set(-0.76, 0.68, 0.82);
    group.add(ball2);
  } else if (type === 'ice_cream_parlor') {
    badgeHeight = 4.6;
    group.add(buildBasePad(textures, 0xe87fa4));
    addContactShadow(group, textures, 2.05, 2.05, 0.34);

    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf9b8cf, roughness: 0.72 });
    const mintMat = new THREE.MeshStandardMaterial({ color: 0x7fd4ba, roughness: 0.72 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfffaf4, roughness: 0.76 });
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: 0.86 });
    const scoopPink = new THREE.MeshStandardMaterial({ color: 0xf27ea3, roughness: 0.52 });
    const scoopMint = new THREE.MeshStandardMaterial({ color: 0x7ee0bd, roughness: 0.52 });

    // Kiosk main body
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.75, 1.9), whiteMat);
    body.position.set(0, 0.98, -0.15);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.45, 1.98), pinkMat);
    skirt.position.set(0, 0.36, -0.15);
    group.add(skirt);

    // Service window & counter
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 0.65), mintMat);
    counter.position.set(0, 1.05, 0.96);
    counter.castShadow = true;
    group.add(counter);

    // Striped pastel pink & white awning
    for (let i = 0; i < 6; i += 1) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.14, 1.05),
        i % 2 === 0 ? pinkMat : whiteMat,
      );
      stripe.position.set(-1.15 + i * 0.46, 2.02, 0.95);
      stripe.rotation.x = 0.36;
      stripe.castShadow = true;
      group.add(stripe);
    }

    // Flat trim roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.24, 2.18), mintMat);
    roof.position.set(0, 1.98, -0.15);
    roof.castShadow = true;
    group.add(roof);

    // Giant rotating rooftop ice cream cone sign (reuses rotorPivot hook for gentle spin!)
    const signPivot = new THREE.Group();
    signPivot.position.set(0, 2.75, -0.15);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.92, 8), coneMat);
    cone.rotation.x = Math.PI;
    cone.position.y = -0.18;
    cone.castShadow = true;
    signPivot.add(cone);
    const scoop1 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 9, 7), scoopPink);
    scoop1.position.y = 0.34;
    scoop1.castShadow = true;
    signPivot.add(scoop1);
    const scoop2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 9, 7), scoopMint);
    scoop2.position.set(0.08, 0.72, 0);
    signPivot.add(scoop2);
    group.add(signPivot);
    rotorPivot = signPivot;

    // Animated countertop gelato churn barrel
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.42, 10), woodMat);
    tub.position.set(0.82, 0.35, 1.15);
    tub.castShadow = true;
    group.add(tub);
    const dasher = new THREE.Group();
    dasher.position.set(0.82, 0.56, 1.15);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.08), darkWoodMat);
    bar.position.y = 0.22;
    dasher.add(bar);
    group.add(dasher);
    churnPivot = dasher;
  } else if (type === 'winery') {
    badgeHeight = 4.45;
    group.add(buildBasePad(textures, 0x733252));
    addContactShadow(group, textures, 2.08, 2.08, 0.36);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xa39a8e, roughness: 0.92, flatShading: true });
    const oakMat = new THREE.MeshStandardMaterial({ color: 0x8f5b30, roughness: 0.84 });
    const wineMat = new THREE.MeshStandardMaterial({ color: 0x78244a, roughness: 0.24 });
    const grapeRoofMat = new THREE.MeshStandardMaterial({ color: 0x5c2e48, roughness: 0.8, flatShading: true });

    // Stone cellar house
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.62, 1.9), stoneMat);
    body.position.set(-0.2, 0.94, -0.2);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.15, 4), grapeRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-0.2, 2.32, -0.2);
    roof.scale.set(1.14, 1, 0.94);
    roof.castShadow = true;
    group.add(roof);

    // Arched oak cellar door
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.12, 0.14), darkWoodMat);
    door.position.set(-0.55, 0.68, 0.76);
    group.add(door);

    // Stacked oak barrels beside door
    [
      [0.86, 0.42, 0.95],
      [1.22, 0.42, 0.72],
      [1.04, 0.88, 0.82],
    ].forEach(([bx, by, bz]) => {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 10), oakMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(bx, by, bz);
      barrel.castShadow = true;
      group.add(barrel);
    });

    // Stone grape press vat in front-right
    const vat = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.48, 10), stoneMat);
    vat.position.set(0.18, 0.38, 1.05);
    vat.castShadow = true;
    group.add(vat);
    const must = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 10), wineMat);
    must.position.set(0.18, 0.6, 1.05);
    group.add(must);

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 10), darkWoodMat);
    plate.position.set(0.18, 0.76, 1.05);
    group.add(plate);
    pressPlate = plate;

    const crank = new THREE.Group();
    crank.position.set(0.18, 1.24, 1.05);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.58, 6), new THREE.MeshStandardMaterial({ color: 0x55595e, metalness: 0.6 }));
    screw.position.y = -0.22;
    crank.add(screw);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.08), oakMat);
    crank.add(cross);
    group.add(crank);
    crankPivot = crank;
  } else {
    // kitchen (Artisan Kitchen)
    badgeHeight = 4.45;
    group.add(buildBasePad(textures, 0x9e4b28));
    addContactShadow(group, textures, 2.08, 2.08, 0.36);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f877d, roughness: 0.92, flatShading: true });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xc97036, metalness: 0.68, roughness: 0.3 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x3b3d40, metalness: 0.55, roughness: 0.48 });

    // Stone hearth base wall
    const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.5, 1.85), stoneMat);
    hearth.position.set(-0.1, 0.88, -0.22);
    hearth.castShadow = true;
    hearth.receiveShadow = true;
    group.add(hearth);

    // Warm arched roof eaves
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.15, 4), roofShingleMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-0.1, 2.22, -0.22);
    roof.scale.set(1.16, 1, 0.96);
    roof.castShadow = true;
    group.add(roof);

    // Tall stone chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.5, 0.56), stoneMat);
    chimney.position.set(0.62, 2.68, -0.46);
    chimney.castShadow = true;
    group.add(chimney);

    // Glowing hearth fire niche (glows warmly when cooking)
    const fireMat = new THREE.MeshStandardMaterial({
      color: 0x452012,
      emissive: 0xff6e1a,
      emissiveIntensity: 0.14,
      roughness: 0.5,
    });
    glowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.16), fireMat);
    glowMesh.position.set(0.32, 0.66, 0.7);
    group.add(glowMesh);

    // Outdoor prep counter on front-left
    const prep = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.76, 0.76), woodMat);
    prep.position.set(-0.68, 0.5, 0.86);
    prep.castShadow = true;
    group.add(prep);

    // Shiny copper soup pot steaming on the hearth pad
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.46, 12), copperMat);
    pot.position.set(0.32, 1.24, 0.82);
    pot.castShadow = true;
    group.add(pot);
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 6, 12), ironMat);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.set(0.32, 1.47, 0.82);
    group.add(potRim);
    const broth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.05, 10),
      new THREE.MeshStandardMaterial({ color: 0xe6a132, roughness: 0.28 }),
    );
    broth.position.set(0.32, 1.44, 0.82);
    group.add(broth);

    // Rising aromatic steam puffs from the copper pot & chimney
    smokeOrigin = new THREE.Vector3(0.32, 1.56, 0.82);
    const steam = buildSmokePuffs(smokeOrigin, 5, 0xfff8eb, 0.22);
    steam.meshes.forEach((m) => group.add(m));
    puffMeshes = steam.meshes;
    puffAges = steam.ages;
  }

  // Golden ground ring shown when finished goods are ready to collect
  const readyRing = new THREE.Mesh(
    new THREE.RingGeometry(BUILDING_FOOTPRINT * 0.54, BUILDING_FOOTPRINT * 0.64, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffcf40,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  readyRing.rotation.x = -Math.PI / 2;
  readyRing.position.y = 0.11;
  readyRing.visible = false;
  group.add(readyRing);

  // Floating 3D ready badge above the building
  const spriteMat = new THREE.SpriteMaterial({
    map: badgeTextures.ready,
    transparent: true,
    depthTest: false,
  });
  const badgeSprite = new THREE.Sprite(spriteMat);
  badgeSprite.position.set(0, badgeHeight, 0);
  badgeSprite.scale.set(1.25, 1.25, 1);
  badgeSprite.visible = false;
  group.add(badgeSprite);

  // Generous invisible hit box for crisp raycasting across mobile & desktop
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(BUILDING_FOOTPRINT + 0.15, 3.8, BUILDING_FOOTPRINT + 0.15),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.y = 1.9;
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    badgeSprite,
    readyRing,
    badgeHeight,
    rotorPivot,
    smokeOrigin,
    glowMesh,
    churnPivot,
    crankPivot,
    pressPlate,
    wheelPivot,
    shuttleMesh,
    puffMeshes,
    puffAges,
  };
}

export interface BuildingGhostHandle {
  group: THREE.Group;
  padMat: THREE.MeshBasicMaterial;
  frameMat: THREE.MeshBasicMaterial;
  tintMats: THREE.MeshStandardMaterial[];
  setValid: (valid: boolean) => void;
  dispose: () => void;
}

export function buildBuildingGhost(
  type: BuildingType,
  textures: ProceduralTextureSet,
  badgeTextures: BuildingBadgeTextures,
): BuildingGhostHandle {
  const rig = buildCraftingBuilding(type, textures, badgeTextures);
  const group = new THREE.Group();
  const tintMats: THREE.MeshStandardMaterial[] = [];

  // Make preview building meshes translucent and tintable green/red
  rig.group.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj !== rig.hitMesh && obj !== rig.readyRing) {
      const cloned = new THREE.MeshStandardMaterial({
        color: 0x6ce88a,
        transparent: true,
        opacity: 0.62,
        roughness: 0.7,
        depthWrite: false,
      });
      obj.material = cloned;
      obj.castShadow = false;
      obj.receiveShadow = false;
      tintMats.push(cloned);
    }
  });
  rig.badgeSprite.visible = false;
  rig.readyRing.visible = false;
  rig.hitMesh.visible = false;
  group.add(rig.group);

  // Translucent ground footprint pad showing exact tile occupancy
  const padMat = new THREE.MeshBasicMaterial({
    color: 0x3ad663,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(BUILDING_FOOTPRINT + 0.1, BUILDING_FOOTPRINT + 0.1),
    padMat,
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.09;
  group.add(pad);

  // Crisp perimeter border frame around footprint
  const frameMat = new THREE.MeshBasicMaterial({
    color: 0x1fa342,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const frameGeo = new THREE.RingGeometry(
    BUILDING_FOOTPRINT * 0.69,
    BUILDING_FOOTPRINT * 0.75,
    4,
  );
  frameGeo.rotateX(-Math.PI / 2);
  frameGeo.rotateY(Math.PI / 4);
  const frame = new THREE.Mesh(frameGeo, frameMat);
  frame.position.y = 0.12;
  group.add(frame);

  return {
    group,
    padMat,
    frameMat,
    tintMats,
    setValid: (valid: boolean) => {
      const tint = valid ? 0x6ce88a : 0xf06565;
      const padHex = valid ? 0x3ad663 : 0xe84848;
      const frameHex = valid ? 0x1b963b : 0xb82828;
      padMat.color.setHex(padHex);
      frameMat.color.setHex(frameHex);
      for (const m of tintMats) m.color.setHex(tint);
    },
    dispose: () => {
      pad.geometry.dispose();
      padMat.dispose();
      frameGeo.dispose();
      frameMat.dispose();
      tintMats.forEach((m) => m.dispose());
    },
  };
}

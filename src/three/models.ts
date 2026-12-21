import * as THREE from 'three';
import { CropId, CropStage } from '../game/types';
import { ProceduralTextureSet } from './textures';

export function addContactShadow(
  parent: THREE.Object3D,
  textures: ProceduralTextureSet,
  radiusX: number,
  radiusZ: number,
  opacity = 0.42,
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2), mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.02;
  parent.add(plane);
  return plane;
}

export function buildRedBarnWithSilo(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x99958d, roughness: 0.92, metalness: 0.02 });
  const barnMat = new THREE.MeshStandardMaterial({
    map: textures.barnSiding,
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.02,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.62, metalness: 0.02 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x4b423d, roughness: 0.85, metalness: 0.08 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x623b24, roughness: 0.82, metalness: 0.02 });
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xe2b84a, roughness: 0.92 });
  const metalMat = new THREE.MeshStandardMaterial({
    map: textures.siloMetal,
    color: 0xe8edf2,
    roughness: 0.28,
    metalness: 0.78,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a841, roughness: 0.24, metalness: 0.88 });

  // Stone foundation
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 5.4), stoneMat);
  foundation.position.y = 0.225;
  foundation.castShadow = true;
  foundation.receiveShadow = true;
  group.add(foundation);

  // Main barn body
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, 5.0), barnMat);
  body.position.y = 2.0;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Gambrel roof using ExtrudeGeometry
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.6, 0);
  roofShape.lineTo(-2.65, 1.55);
  roofShape.lineTo(0, 2.55);
  roofShape.lineTo(2.65, 1.55);
  roofShape.lineTo(3.6, 0);
  roofShape.lineTo(3.2, -0.18);
  roofShape.lineTo(2.38, 1.3);
  roofShape.lineTo(0, 2.22);
  roofShape.lineTo(-2.38, 1.3);
  roofShape.lineTo(-3.2, -0.18);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 5.5,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  roofGeo.translate(0, 0, -2.75);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 3.55;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Gable red walls under the gambrel roof
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-3.2, 0);
  gableShape.lineTo(-2.4, 1.35);
  gableShape.lineTo(0, 2.25);
  gableShape.lineTo(2.4, 1.35);
  gableShape.lineTo(3.2, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 4.98, bevelEnabled: false });
  gableGeo.translate(0, 0, -2.49);
  const gable = new THREE.Mesh(gableGeo, barnMat);
  gable.position.y = 3.55;
  gable.castShadow = true;
  gable.receiveShadow = true;
  group.add(gable);

  // White corner trim posts
  const postGeo = new THREE.BoxGeometry(0.22, 3.25, 0.22);
  [
    [-3.18, 2.02, 2.48],
    [3.18, 2.02, 2.48],
    [-3.18, 2.02, -2.48],
    [3.18, 2.02, -2.48],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(postGeo, trimMat);
    post.position.set(px, py, pz);
    group.add(post);
  });

  // Double sliding front barn doors with white X cross-braces
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.55, 0.16), trimMat);
  doorFrame.position.set(0, 1.68, 2.5);
  group.add(doorFrame);

  const doorInner = new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.32, 0.18), new THREE.MeshStandardMaterial({ color: 0x992b22, roughness: 0.78 }));
  doorInner.position.set(0, 1.64, 2.52);
  group.add(doorInner);

  const doorDivider = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.36, 0.22), trimMat);
  doorDivider.position.set(0, 1.64, 2.54);
  group.add(doorDivider);

  [-0.6, 0.6].forEach((dx) => {
    const brace1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 0.08), trimMat);
    brace1.position.set(dx, 1.64, 2.63);
    brace1.rotation.z = 0.44;
    group.add(brace1);
    const brace2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 0.08), trimMat);
    brace2.position.set(dx, 1.64, 2.63);
    brace2.rotation.z = -0.44;
    group.add(brace2);
  });

  // Hayloft opening & golden hay peek
  const loftFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.16), trimMat);
  loftFrame.position.set(0, 4.45, 2.52);
  group.add(loftFrame);
  const loftDark = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.88, 0.2), darkWoodMat);
  loftDark.position.set(0, 4.45, 2.53);
  group.add(loftDark);
  const loftHay = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.4), hayMat);
  loftHay.position.set(0, 4.22, 2.6);
  group.add(loftHay);

  // Side windows (exposed for dynamic dusk/night warm glow)
  const barnWindowMats: THREE.MeshStandardMaterial[] = [];
  [-1.3, 1.3].forEach((wz) => {
    [-3.22, 3.22].forEach((wx) => {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.9), trimMat);
      winFrame.position.set(wx, 2.2, wz);
      group.add(winFrame);
      const winMat = new THREE.MeshStandardMaterial({
        color: 0xffe5a8,
        emissive: 0xffb347,
        emissiveIntensity: 0.16,
        roughness: 0.25,
      });
      barnWindowMats.push(winMat);
      const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.68), winMat);
      winGlass.position.set(wx, 2.2, wz);
      group.add(winGlass);
    });
  });
  group.userData.windowMats = barnWindowMats;

  // Cupola + weathervane
  const cupola = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.95, 1.25), barnMat);
  cupola.position.y = 6.2;
  cupola.castShadow = true;
  group.add(cupola);
  const cupolaRoof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.85, 4), roofMat);
  cupolaRoof.position.y = 7.05;
  cupolaRoof.rotation.y = Math.PI / 4;
  cupolaRoof.castShadow = true;
  group.add(cupolaRoof);
  const vanePole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), brassMat);
  vanePole.position.y = 7.8;
  group.add(vanePole);
  const vaneArrow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.08), brassMat);
  vaneArrow.position.y = 8.15;
  group.add(vaneArrow);

  // Adjacent metallic Silo
  const siloGroup = new THREE.Group();
  siloGroup.position.set(4.9, 0, -0.5);

  const siloBase = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.65, 0.5, 18), stoneMat);
  siloBase.position.y = 0.25;
  siloBase.castShadow = true;
  siloBase.receiveShadow = true;
  siloGroup.add(siloBase);

  const siloBody = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.5, 6.2, 20), metalMat);
  siloBody.position.y = 3.6;
  siloBody.castShadow = true;
  siloBody.receiveShadow = true;
  siloGroup.add(siloBody);

  // Metallic reinforcing rings
  [1.8, 3.3, 4.8, 6.2].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.51, 0.055, 8, 24), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    siloGroup.add(ring);
  });

  // Silo dome cap
  const siloDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.52, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    metalMat,
  );
  siloDome.position.y = 6.7;
  siloDome.castShadow = true;
  siloGroup.add(siloDome);

  const siloSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.55, 8), brassMat);
  siloSpire.position.y = 8.35;
  siloGroup.add(siloSpire);

  // Connecting chute
  const chute = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.1, 1.1), darkWoodMat);
  chute.position.set(-1.3, 2.1, 0.2);
  chute.castShadow = true;
  siloGroup.add(chute);

  group.add(siloGroup);
  addContactShadow(group, textures, 5.8, 4.0, 0.34);

  return group;
}

export function buildCozyFarmhouse(textures: ProceduralTextureSet): { group: THREE.Group; chimneyTop: THREE.Vector3 } {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xa29c91, roughness: 0.92 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf7eed8, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofShingle,
    color: 0xffffff,
    roughness: 0.86,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: 0x4f7f67, roughness: 0.72 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x2e7b7e, roughness: 0.55 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0xa75640, roughness: 0.88 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0xffffff, roughness: 0.82 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xcbe8ff,
    emissive: 0xffb84d,
    emissiveIntensity: 0.18,
    roughness: 0.18,
    metalness: 0.15,
  });
  group.userData.windowMats = [glassMat];

  // Base foundation & porch deck
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 4.6), stoneMat);
  base.position.y = 0.21;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.24, 1.5), woodMat);
  porchDeck.position.set(0, 0.32, 2.75);
  porchDeck.castShadow = true;
  porchDeck.receiveShadow = true;
  group.add(porchDeck);

  // Main house walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.8, 4.0), wallMat);
  body.position.y = 1.82;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Pitched roof (prism)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.0, 0);
  roofShape.lineTo(0, 2.15);
  roofShape.lineTo(3.0, 0);
  roofShape.lineTo(2.72, -0.2);
  roofShape.lineTo(0, 1.82);
  roofShape.lineTo(-2.72, -0.2);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 4.7,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 2,
  });
  roofGeo.translate(0, 0, -2.35);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 3.16;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Gable ends
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.55, 0);
  gableShape.lineTo(0, 1.85);
  gableShape.lineTo(2.55, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 3.98, bevelEnabled: false });
  gableGeo.translate(0, 0, -1.99);
  const gable = new THREE.Mesh(gableGeo, wallMat);
  gable.position.y = 3.18;
  group.add(gable);

  // Covered front porch overhang & columns
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.18, 1.75), roofMat);
  porchRoof.position.set(0, 2.55, 2.75);
  porchRoof.rotation.x = 0.18;
  porchRoof.castShadow = true;
  group.add(porchRoof);

  [-2.35, -0.85, 0.85, 2.35].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.1, 8), trimMat);
    col.position.set(cx, 1.48, 3.3);
    col.castShadow = true;
    group.add(col);
  });

  // Front steps
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.55), stoneMat);
  step.position.set(0, 0.1, 3.72);
  step.receiveShadow = true;
  group.add(step);

  // Teal front door
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.9, 0.12), trimMat);
  doorFrame.position.set(0, 1.38, 2.02);
  group.add(doorFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.76, 0.14), doorMat);
  door.position.set(0, 1.34, 2.04);
  group.add(door);
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xe6be57, roughness: 0.25, metalness: 0.9 }),
  );
  knob.position.set(0.3, 1.3, 2.15);
  group.add(knob);

  // Front windows with shutters
  [-1.55, 1.55].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.12), trimMat);
    frame.position.set(wx, 1.72, 2.02);
    group.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.14), glassMat);
    glass.position.set(wx, 1.72, 2.04);
    group.add(glass);
    [-0.58, 0.58].forEach((sx) => {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.08), shutterMat);
      shutter.position.set(wx + sx, 1.72, 2.06);
      group.add(shutter);
    });
    // Flower box under window
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.28), woodMat);
    box.position.set(wx, 1.16, 2.18);
    group.add(box);
    [-0.25, 0, 0.25].forEach((fx, idx) => {
      const flower = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({ color: idx === 1 ? 0xf2ca49 : 0xe46273, roughness: 0.7 }),
      );
      flower.position.set(wx + fx, 1.34, 2.18);
      group.add(flower);
    });
  });

  // Brick chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.4, 0.82), brickMat);
  chimney.position.set(1.55, 4.55, -0.5);
  chimney.castShadow = true;
  group.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.22, 1.02), stoneMat);
  chimneyCap.position.set(1.55, 5.82, -0.5);
  group.add(chimneyCap);

  addContactShadow(group, textures, 4.1, 3.6, 0.34);

  return { group, chimneyTop: new THREE.Vector3(1.55, 6.0, -0.5) };
}

export function buildWindmill(textures: ProceduralTextureSet): { group: THREE.Group; blades: THREE.Group } {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8f623d, roughness: 0.84 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x454f57, roughness: 0.42, metalness: 0.75 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfbf4e1, roughness: 0.86, side: THREE.DoubleSide });

  // Tapered wooden tower base
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.32, 6.2, 6), woodMat);
  tower.position.y = 3.1;
  tower.castShadow = true;
  tower.receiveShadow = true;
  group.add(tower);

  // Horizontal cross bands
  [1.6, 3.4, 5.1].forEach((y, i) => {
    const r = 1.2 - i * 0.22;
    const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, 6), darkMetal);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    group.add(band);
  });

  // Nacelle top cap
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.86, 1.1, 6), darkMetal);
  cap.position.y = 6.65;
  cap.castShadow = true;
  group.add(cap);

  // Rotor hub & 4 canvas sails
  const blades = new THREE.Group();
  blades.position.set(0, 5.85, 0.82);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.45, 10), darkMetal);
  hub.rotation.x = Math.PI / 2;
  blades.add(hub);

  for (let i = 0; i < 4; i += 1) {
    const armGroup = new THREE.Group();
    armGroup.rotation.z = (i * Math.PI) / 2;

    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.85, 0.1), woodMat);
    spar.position.y = 1.45;
    spar.castShadow = true;
    armGroup.add(spar);

    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.15, 0.04), sailMat);
    sail.position.set(0.38, 1.65, 0.02);
    sail.rotation.y = 0.16;
    sail.castShadow = true;
    armGroup.add(sail);

    blades.add(armGroup);
  }
  group.add(blades);
  addContactShadow(group, textures, 2.1, 2.1, 0.34);

  return { group, blades };
}

export function buildStylizedTree(
  variant: 'oak' | 'pine' | 'blossom',
  seed: number,
  textures: ProceduralTextureSet,
): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: variant === 'blossom' ? 0x7a5943 : 0x6f4a2e, roughness: 0.9 });

  const trunkH = variant === 'pine' ? 2.1 : 1.7 + (seed % 3) * 0.25;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, trunkH, 7), trunkMat);
  trunk.position.y = trunkH / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Subtle root buttresses
  for (let i = 0; i < 3; i += 1) {
    const angle = (i * Math.PI * 2) / 3 + seed;
    const root = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.5), trunkMat);
    root.position.set(Math.sin(angle) * 0.22, 0.12, Math.cos(angle) * 0.22);
    root.rotation.y = angle;
    group.add(root);
  }

  if (variant === 'pine') {
    const colors = [0x2e6f3d, 0x3b8447, 0x4b9952];
    [
      { y: 2.2, r: 1.55, h: 2.1 },
      { y: 3.4, r: 1.22, h: 1.9 },
      { y: 4.5, r: 0.85, h: 1.6 },
    ].forEach((tier, i) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(tier.r, tier.h, 7),
        new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.84, flatShading: true }),
      );
      cone.position.y = tier.y;
      cone.rotation.y = seed + i * 0.4;
      cone.castShadow = true;
      cone.receiveShadow = true;
      group.add(cone);
    });
  } else {
    const palette =
      variant === 'blossom'
        ? [0xf4a4b8, 0xf9c3cf, 0xe889a2]
        : [0x4c963e, 0x62b046, 0x7bc253];
    const clusters = [
      { x: 0, y: trunkH + 1.05, z: 0, r: 1.28 },
      { x: 0.72, y: trunkH + 0.65, z: 0.35, r: 0.92 },
      { x: -0.75, y: trunkH + 0.72, z: -0.25, r: 0.95 },
      { x: 0.12, y: trunkH + 0.8, z: -0.72, r: 0.88 },
      { x: -0.2, y: trunkH + 1.55, z: 0.25, r: 0.86 },
    ];
    clusters.forEach((c, idx) => {
      const puff = new THREE.Mesh(
        new THREE.IcosahedronGeometry(c.r, 1),
        new THREE.MeshStandardMaterial({
          color: palette[idx % palette.length],
          roughness: 0.82,
          flatShading: true,
        }),
      );
      puff.position.set(c.x, c.y, c.z);
      puff.scale.set(1.05, 0.92, 1.02);
      puff.castShadow = true;
      puff.receiveShadow = true;
      group.add(puff);
    });
  }

  addContactShadow(group, textures, 1.75, 1.75, 0.32);
  return group;
}

export function buildWoodenFenceSegment(length: number): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb98b5b, roughness: 0.84 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x996d42, roughness: 0.88 });

  const railTop = new THREE.Mesh(new THREE.BoxGeometry(length, 0.13, 0.1), woodMat);
  railTop.position.y = 0.86;
  railTop.castShadow = true;
  group.add(railTop);

  const railBot = new THREE.Mesh(new THREE.BoxGeometry(length, 0.13, 0.1), woodMat);
  railBot.position.y = 0.42;
  railBot.castShadow = true;
  group.add(railBot);

  const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.18), woodMat);
  post.position.set(-length / 2, 0.575, 0);
  post.castShadow = true;
  post.receiveShadow = true;
  group.add(post);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), capMat);
  cap.position.set(-length / 2, 1.16, 0);
  group.add(cap);

  return group;
}

export function buildHayBale(): THREE.Group {
  const group = new THREE.Group();
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xe3be59, roughness: 0.94, flatShading: true });
  const twineMat = new THREE.MeshStandardMaterial({ color: 0x8f6234, roughness: 0.85 });

  const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.05, 10), strawMat);
  bale.rotation.z = Math.PI / 2;
  bale.position.y = 0.58;
  bale.castShadow = true;
  bale.receiveShadow = true;
  group.add(bale);

  [-0.3, 0.3].forEach((bx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.59, 0.03, 6, 12), twineMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(bx, 0.58, 0);
    group.add(ring);
  });

  return group;
}

export function buildLockedStake(): THREE.Group {
  const group = new THREE.Group();
  const stakeMat = new THREE.MeshStandardMaterial({ color: 0x8b6745, roughness: 0.88 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x706c64, roughness: 0.48, metalness: 0.65 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.46, 6), stakeMat);
  post.position.y = 0.23;
  post.castShadow = true;
  group.add(post);

  const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.08), ironMat);
  lockBody.position.set(0, 0.36, 0.06);
  group.add(lockBody);

  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 10, Math.PI), ironMat);
  shackle.position.set(0, 0.43, 0.06);
  group.add(shackle);

  return group;
}

export function buildReadyHalo(): THREE.Group {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffde69,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 20), ringMat);
  ring.rotation.x = -Math.PI / 2;
  group.add(ring);

  const starMat = new THREE.MeshBasicMaterial({ color: 0xfff3ad });
  for (let i = 0; i < 3; i += 1) {
    const angle = (i * Math.PI * 2) / 3;
    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), starMat);
    diamond.position.set(Math.cos(angle) * 0.48, 0.12 + i * 0.06, Math.sin(angle) * 0.48);
    group.add(diamond);
  }
  return group;
}

// 3 distinct procedural 3D growth stages for each crop
export function buildCropMesh(cropId: CropId, stage: CropStage): THREE.Group {
  const group = new THREE.Group();
  const greenFresh = new THREE.MeshStandardMaterial({ color: 0x5ab046, roughness: 0.78 });
  const greenMid = new THREE.MeshStandardMaterial({ color: 0x3e8c3a, roughness: 0.8 });
  const greenDeep = new THREE.MeshStandardMaterial({ color: 0x2d6e2e, roughness: 0.84 });

  if (cropId === 'wheat') {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xebc049, roughness: 0.75 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xc29e3a, roughness: 0.82 });
    const count = stage === 0 ? 4 : stage === 1 ? 9 : 16;
    for (let i = 0; i < count; i += 1) {
      const gx = ((i % 4) - 1.5) * 0.28 + ((i * 17) % 10) * 0.01;
      const gz = (Math.floor(i / 4) - (stage === 0 ? 0.1 : 1.1)) * 0.28;
      const height = stage === 0 ? 0.28 : stage === 1 ? 0.62 : 0.96 + (i % 3) * 0.08;
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.032, height, 5),
        stage === 2 ? stemMat : greenFresh,
      );
      stalk.position.set(gx * (stage === 0 ? 0.7 : 1), height / 2, gz * (stage === 0 ? 0.5 : 1));
      stalk.rotation.z = Math.sin(i * 2.1) * 0.08;
      stalk.castShadow = stage > 0;
      group.add(stalk);

      if (stage === 2) {
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 3, 6), goldMat);
        ear.position.set(stalk.position.x, height + 0.06, stalk.position.z);
        ear.rotation.z = stalk.rotation.z * 1.4;
        ear.castShadow = true;
        group.add(ear);
      } else if (stage === 1) {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 5), greenMid);
        tip.position.set(stalk.position.x, height + 0.04, stalk.position.z);
        group.add(tip);
      }
    }
    return group;
  }

  if (cropId === 'corn') {
    const cobMat = new THREE.MeshStandardMaterial({ color: 0xf4ce3f, roughness: 0.68 });
    const huskMat = new THREE.MeshStandardMaterial({ color: 0x62a840, roughness: 0.76 });
    const tasselMat = new THREE.MeshStandardMaterial({ color: 0xd9a84a, roughness: 0.88 });
    const positions = [
      [-0.36, -0.34],
      [0.36, -0.34],
      [-0.36, 0.34],
      [0.36, 0.34],
    ];
    positions.forEach(([px, pz], idx) => {
      if (stage === 0) {
        const shoot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 5), greenFresh);
        shoot.position.set(px * 0.8, 0.13, pz * 0.8);
        group.add(shoot);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.07), greenFresh);
        leaf.position.set(px * 0.8, 0.18, pz * 0.8);
        leaf.rotation.y = idx * 0.9;
        leaf.rotation.z = 0.25;
        group.add(leaf);
        return;
      }

      const h = stage === 1 ? 0.88 : 1.48;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, h, 6), greenMid);
      stalk.position.set(px, h / 2, pz);
      stalk.castShadow = true;
      group.add(stalk);

      // Broad curved corn leaves
      const leafCount = stage === 1 ? 3 : 4;
      for (let l = 0; l < leafCount; l += 1) {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 0.1), huskMat);
        const angle = idx * 1.1 + l * 1.55;
        leaf.position.set(px + Math.cos(angle) * 0.15, 0.32 + l * 0.24, pz + Math.sin(angle) * 0.15);
        leaf.rotation.y = -angle;
        leaf.rotation.z = -0.38;
        group.add(leaf);
      }

      if (stage === 2) {
        const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 4, 7), cobMat);
        cob.position.set(px + (idx % 2 === 0 ? 0.12 : -0.12), 0.95, pz + 0.06);
        cob.rotation.z = idx % 2 === 0 ? -0.42 : 0.42;
        cob.castShadow = true;
        group.add(cob);

        const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), tasselMat);
        tassel.position.set(px, h + 0.1, pz);
        group.add(tassel);
      }
    });
    return group;
  }

  if (cropId === 'carrot') {
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xe87324, roughness: 0.72 });
    const positions = [
      [-0.38, -0.34],
      [0.36, -0.32],
      [0, 0.02],
      [-0.34, 0.36],
      [0.38, 0.34],
    ];
    positions.forEach(([px, pz], idx) => {
      if (stage === 0) {
        for (let b = 0; b < 3; b += 1) {
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 4), greenFresh);
          blade.position.set(px, 0.11, pz);
          blade.rotation.z = (b - 1) * 0.35;
          blade.rotation.y = idx + b;
          group.add(blade);
        }
        return;
      }

      const leafScale = stage === 1 ? 0.72 : 1.12;
      const topGroup = new THREE.Group();
      topGroup.position.set(px, stage === 2 ? 0.2 : 0.06, pz);

      for (let f = 0; f < 4; f += 1) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.08 * leafScale, 0.42 * leafScale, 5), f % 2 === 0 ? greenMid : greenFresh);
        const a = (f * Math.PI) / 2 + idx * 0.4;
        frond.position.set(Math.cos(a) * 0.07, 0.18 * leafScale, Math.sin(a) * 0.07);
        frond.rotation.z = -Math.cos(a) * 0.38;
        frond.rotation.x = Math.sin(a) * 0.38;
        frond.castShadow = true;
        topGroup.add(frond);
      }
      group.add(topGroup);

      if (stage === 1) {
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.08, 7), orangeMat);
        crown.position.set(px, 0.04, pz);
        group.add(crown);
      } else {
        const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.42, 8), orangeMat);
        carrot.rotation.x = Math.PI;
        carrot.position.set(px, 0.08, pz);
        carrot.castShadow = true;
        group.add(carrot);
      }
    });
    return group;
  }

  if (cropId === 'potato') {
    const soilMoundMat = new THREE.MeshStandardMaterial({ color: 0x6e4f33, roughness: 0.94 });
    const spudMat = new THREE.MeshStandardMaterial({ color: 0xc99c61, roughness: 0.8 });
    const mounds = [
      [-0.34, -0.28],
      [0.34, -0.28],
      [0, 0.24],
    ];
    mounds.forEach(([px, pz], idx) => {
      const mound = new THREE.Mesh(
        new THREE.SphereGeometry(stage === 0 ? 0.16 : 0.28, 7, 5, 0, Math.PI * 2, 0, Math.PI / 2),
        soilMoundMat,
      );
      mound.position.set(px, 0.01, pz);
      mound.scale.set(1.25, 0.62, 1.05);
      mound.receiveShadow = true;
      group.add(mound);

      const leafCount = stage === 0 ? 2 : stage === 1 ? 4 : 5;
      for (let i = 0; i < leafCount; i += 1) {
        const angle = (i / leafCount) * Math.PI * 2 + idx * 0.5;
        const h = stage === 0 ? 0.18 : stage === 1 ? 0.36 : 0.44;
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(stage === 0 ? 0.07 : 0.13, 0), i % 2 === 0 ? greenMid : greenFresh);
        leaf.position.set(px + Math.cos(angle) * (stage === 0 ? 0.05 : 0.14), h * 0.68, pz + Math.sin(angle) * (stage === 0 ? 0.05 : 0.14));
        leaf.scale.set(1.1, 0.72, 1.1);
        leaf.castShadow = stage > 0;
        group.add(leaf);
      }

      if (stage === 2) {
        [
          [-0.14, 0.1],
          [0.16, -0.06],
        ].forEach(([ox, oz]) => {
          const spud = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), spudMat);
          spud.scale.set(1.25, 0.85, 0.9);
          spud.position.set(px + ox, 0.09, pz + oz);
          spud.castShadow = true;
          group.add(spud);
        });
      }
    });
    return group;
  }

  if (cropId === 'tomato') {
    const stakeMat = new THREE.MeshStandardMaterial({ color: 0x8f663e, roughness: 0.9 });
    const tomatoMat = new THREE.MeshStandardMaterial({ color: 0xd93529, roughness: 0.42 });
    const greenTomatoMat = new THREE.MeshStandardMaterial({ color: 0x86b342, roughness: 0.55 });
    const positions = [
      [-0.36, -0.28],
      [0.36, -0.28],
      [-0.28, 0.32],
      [0.3, 0.32],
    ];
    positions.forEach(([px, pz], idx) => {
      const stakeH = stage === 0 ? 0.45 : stage === 1 ? 0.9 : 1.18;
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, stakeH, 5), stakeMat);
      stake.position.set(px, stakeH / 2, pz);
      stake.castShadow = true;
      group.add(stake);

      const foliageCount = stage === 0 ? 2 : stage === 1 ? 4 : 5;
      for (let i = 0; i < foliageCount; i += 1) {
        const y = 0.18 + i * (stage === 0 ? 0.11 : 0.17);
        const r = stage === 0 ? 0.09 : stage === 1 ? 0.16 : 0.2;
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), i % 2 === 0 ? greenDeep : greenMid);
        leaf.position.set(px + Math.sin(i * 2.3 + idx) * 0.1, y, pz + Math.cos(i * 2.3 + idx) * 0.1);
        leaf.scale.set(1.15, 0.72, 1.1);
        leaf.castShadow = stage > 0;
        group.add(leaf);
      }

      if (stage >= 1) {
        const fruitCount = stage === 1 ? 2 : 4;
        for (let f = 0; f < fruitCount; f += 1) {
          const a = (f / fruitCount) * Math.PI * 2 + idx;
          const fruit = new THREE.Mesh(
            new THREE.SphereGeometry(stage === 1 ? 0.065 : 0.09, 7, 6),
            stage === 1 ? greenTomatoMat : tomatoMat,
          );
          fruit.position.set(px + Math.cos(a) * 0.18, 0.34 + (f % 2) * 0.34, pz + Math.sin(a) * 0.18);
          fruit.castShadow = true;
          group.add(fruit);
        }
      }
    });
    return group;
  }

  if (cropId === 'soybean') {
    const podMat = new THREE.MeshStandardMaterial({ color: 0x9ac452, roughness: 0.72 });
    const rows = [
      [-0.36, -0.3],
      [0.02, -0.3],
      [0.36, -0.28],
      [-0.34, 0.28],
      [0.04, 0.3],
      [0.36, 0.28],
    ];
    rows.forEach(([px, pz], idx) => {
      const h = stage === 0 ? 0.24 : stage === 1 ? 0.56 : 0.78;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 5), greenMid);
      stem.position.set(px, h / 2, pz);
      group.add(stem);

      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(stage === 0 ? 0.11 : stage === 1 ? 0.2 : 0.24, 0),
        idx % 2 === 0 ? greenFresh : greenMid,
      );
      bush.position.set(px, h * 0.82, pz);
      bush.scale.set(1.05, 0.86, 1.05);
      bush.castShadow = stage > 0;
      group.add(bush);

      if (stage === 2) {
        [-0.14, 0.14].forEach((ox, pIdx) => {
          const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.14, 3, 5), podMat);
          pod.position.set(px + ox, 0.34 + pIdx * 0.18, pz + 0.11);
          pod.rotation.z = pIdx === 0 ? 0.45 : -0.45;
          pod.castShadow = true;
          group.add(pod);
        });
      }
    });
    return group;
  }

  if (cropId === 'pumpkin') {
    const pumpkinMat = new THREE.MeshStandardMaterial({ color: 0xe6721a, roughness: 0.65, flatShading: true });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x456e2c, roughness: 0.88 });
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b7a35, roughness: 0.82 });

    // Ground creeping vine pads
    const spots = [
      [-0.28, -0.22],
      [0.3, 0.24],
    ];
    spots.forEach(([px, pz], idx) => {
      for (let l = 0; l < (stage === 0 ? 2 : 4); l += 1) {
        const a = l * 1.55 + idx;
        const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 6), vineMat);
        leaf.position.set(px + Math.cos(a) * 0.24, 0.05, pz + Math.sin(a) * 0.24);
        group.add(leaf);
      }

      if (stage === 0) {
        const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 5), greenFresh);
        sprout.position.set(px, 0.1, pz);
        group.add(sprout);
      } else {
        const r = stage === 1 ? 0.2 : 0.34;
        const gourdMat = stage === 1 ? new THREE.MeshStandardMaterial({ color: 0x6ea842, roughness: 0.72, flatShading: true }) : pumpkinMat;
        // Ribbed pumpkin silhouette using 3 overlapping squashed spheres
        for (let rib = 0; rib < 3; rib += 1) {
          const lobe = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), gourdMat);
          lobe.scale.set(0.84, 0.74, 1.04);
          lobe.rotation.y = (rib * Math.PI) / 3;
          lobe.position.set(px, r * 0.7, pz);
          lobe.castShadow = true;
          group.add(lobe);
        }
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.058, stage === 1 ? 0.12 : 0.2, 5), stemMat);
        stem.position.set(px, r * 1.48, pz);
        stem.rotation.z = idx === 0 ? 0.22 : -0.22;
        group.add(stem);
      }
    });
    return group;
  }

  if (cropId === 'sugarcane') {
    const caneLight = new THREE.MeshStandardMaterial({ color: 0x89cc5a, roughness: 0.68 });
    const caneNode = new THREE.MeshStandardMaterial({ color: 0x578f32, roughness: 0.78 });
    const stalks = [
      [-0.36, -0.3],
      [0, -0.34],
      [0.36, -0.28],
      [-0.34, 0.28],
      [0.04, 0.32],
      [0.36, 0.28],
    ];
    stalks.forEach(([px, pz], idx) => {
      const segs = stage === 0 ? 1 : stage === 1 ? 3 : 5;
      const segH = stage === 0 ? 0.22 : 0.31;
      for (let s = 0; s < segs; s += 1) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, segH, 6), caneLight);
        seg.position.set(px, s * segH + segH / 2, pz);
        seg.castShadow = stage > 0;
        group.add(seg);
        if (s > 0) {
          const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.035, 6), caneNode);
          ring.position.set(px, s * segH, pz);
          group.add(ring);
        }
      }
      const topY = segs * segH;
      const plumeCount = stage === 0 ? 2 : 3;
      for (let f = 0; f < plumeCount; f += 1) {
        const a = f * 2.1 + idx;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.07), greenMid);
        blade.position.set(px + Math.cos(a) * 0.14, topY + 0.04, pz + Math.sin(a) * 0.14);
        blade.rotation.y = -a;
        blade.rotation.z = -0.45;
        group.add(blade);
      }
    });
    return group;
  }

  if (cropId === 'sunflower') {
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xf7c928, roughness: 0.62 });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0x543618, roughness: 0.88 });
    const spots = [
      [-0.3, -0.26],
      [0.3, -0.22],
      [-0.26, 0.28],
      [0.28, 0.28],
    ];
    spots.forEach(([px, pz], idx) => {
      const h = stage === 0 ? 0.34 : stage === 1 ? 0.92 : 1.52 + (idx % 2) * 0.16;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.06, h, 6), greenMid);
      stem.position.set(px, h / 2, pz);
      stem.castShadow = true;
      group.add(stem);

      const leafCount = stage === 0 ? 2 : 3;
      for (let l = 0; l < leafCount; l += 1) {
        const a = l * 2.2 + idx;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), greenFresh);
        leaf.scale.set(1.4, 0.25, 0.85);
        leaf.position.set(px + Math.cos(a) * 0.14, 0.25 + l * (h * 0.22), pz + Math.sin(a) * 0.14);
        leaf.rotation.y = -a;
        group.add(leaf);
      }

      if (stage === 1) {
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 6), greenDeep);
        bud.position.set(px, h + 0.04, pz);
        group.add(bud);
      } else if (stage === 2) {
        const headGroup = new THREE.Group();
        headGroup.position.set(px, h + 0.04, pz);
        headGroup.rotation.x = 0.55;
        headGroup.rotation.y = idx * 0.5;
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10), centerMat);
        disc.rotation.x = Math.PI / 2;
        headGroup.add(disc);
        const petals = 10;
        for (let p = 0; p < petals; p += 1) {
          const pa = (p / petals) * Math.PI * 2;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.075, 5, 4), petalMat);
          petal.scale.set(0.75, 1.55, 0.3);
          petal.position.set(Math.cos(pa) * 0.22, Math.sin(pa) * 0.22, 0);
          petal.rotation.z = pa - Math.PI / 2;
          headGroup.add(petal);
        }
        group.add(headGroup);
      }
    });
    return group;
  }

  if (cropId === 'cotton') {
    const bollMat = new THREE.MeshStandardMaterial({ color: 0xfbf7f0, roughness: 0.92, flatShading: true });
    const huskMat = new THREE.MeshStandardMaterial({ color: 0x5c4c34, roughness: 0.85 });
    const spots = [
      [-0.34, -0.3],
      [0.34, -0.28],
      [-0.32, 0.32],
      [0.32, 0.32],
    ];
    spots.forEach(([px, pz], idx) => {
      const r = stage === 0 ? 0.15 : stage === 1 ? 0.26 : 0.34;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), idx % 2 === 0 ? greenMid : greenDeep);
      bush.position.set(px, r * 0.85, pz);
      bush.scale.set(1.05, 0.95, 1.05);
      bush.castShadow = stage > 0;
      group.add(bush);

      if (stage === 1) {
        const bud = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.13, 5), huskMat);
        bud.position.set(px, r * 1.68, pz);
        group.add(bud);
      } else if (stage === 2) {
        [
          [0, 0.44, 0],
          [0.18, 0.32, 0.14],
          [-0.18, 0.3, -0.1],
        ].forEach(([bx, by, bz]) => {
          const boll = new THREE.Mesh(new THREE.IcosahedronGeometry(0.115, 0), bollMat);
          boll.position.set(px + bx, by, pz + bz);
          boll.castShadow = true;
          group.add(boll);
        });
      }
    });
    return group;
  }

  if (cropId === 'blueberry') {
    const berryMat = new THREE.MeshStandardMaterial({ color: 0x3b59b5, roughness: 0.38 });
    const bushes = [
      [-0.34, -0.3],
      [0.34, -0.28],
      [-0.32, 0.32],
      [0.32, 0.32],
    ];
    bushes.forEach(([px, pz], idx) => {
      const r = stage === 0 ? 0.16 : stage === 1 ? 0.28 : 0.36;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), idx % 2 === 0 ? greenDeep : greenMid);
      bush.position.set(px, r * 0.82, pz);
      bush.scale.set(1.08, 0.9, 1.08);
      bush.castShadow = stage > 0;
      group.add(bush);

      if (stage === 1) {
        const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf4f0ff, roughness: 0.7 });
        [-0.14, 0.14].forEach((ox) => {
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), flowerMat);
          f.position.set(px + ox, r * 1.25, pz + 0.1);
          group.add(f);
        });
      } else if (stage === 2) {
        [
          [0.16, 0.42, 0.14],
          [-0.18, 0.38, 0.12],
          [0.02, 0.5, -0.14],
          [-0.08, 0.28, 0.24],
        ].forEach(([bx, by, bz]) => {
          const cluster = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 6), berryMat);
          cluster.position.set(px + bx, by, pz + bz);
          cluster.castShadow = true;
          group.add(cluster);
        });
      }
    });
    return group;
  }

  if (cropId === 'lavender') {
    const lavMat = new THREE.MeshStandardMaterial({ color: 0x9b68d4, roughness: 0.74 });
    const lavLight = new THREE.MeshStandardMaterial({ color: 0xba90eb, roughness: 0.72 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c7d57, roughness: 0.82 });
    const count = stage === 0 ? 5 : stage === 1 ? 10 : 14;
    for (let i = 0; i < count; i += 1) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const px = (col - 2) * 0.24;
      const pz = (row - 1) * 0.36;
      const h = stage === 0 ? 0.24 : stage === 1 ? 0.5 : 0.78 + (i % 3) * 0.08;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, h, 5), stemMat);
      stem.position.set(px, h / 2, pz);
      stem.rotation.z = Math.sin(i * 1.9) * 0.1;
      group.add(stem);

      if (stage >= 1) {
        const spikeH = stage === 1 ? 0.16 : 0.3;
        const spike = new THREE.Mesh(
          new THREE.CapsuleGeometry(stage === 1 ? 0.042 : 0.058, spikeH, 3, 6),
          i % 2 === 0 ? lavMat : lavLight,
        );
        spike.position.set(px, h + spikeH * 0.22, pz);
        spike.rotation.z = stem.rotation.z;
        spike.castShadow = stage === 2;
        group.add(spike);
      }
    }
    return group;
  }

  if (cropId === 'coffee') {
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22542b, roughness: 0.65 });
    const cherryMat = new THREE.MeshStandardMaterial({ color: 0xb32620, roughness: 0.35 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x614027, roughness: 0.88 });
    const trees = [
      [-0.28, -0.22],
      [0.3, 0.24],
    ];
    trees.forEach(([px, pz], idx) => {
      const h = stage === 0 ? 0.32 : stage === 1 ? 0.72 : 1.05;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, h * 0.65, 6), trunkMat);
      trunk.position.set(px, h * 0.325, pz);
      trunk.castShadow = true;
      group.add(trunk);

      const canopyR = stage === 0 ? 0.16 : stage === 1 ? 0.3 : 0.4;
      const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(canopyR, 0), leafMat);
      canopy.position.set(px, h * 0.78, pz);
      canopy.scale.set(1.05, 1.12, 1.05);
      canopy.castShadow = stage > 0;
      group.add(canopy);

      if (stage === 2) {
        const cherryOffsets = [
          [0.24, 0.78, 0.18],
          [-0.24, 0.86, 0.14],
          [0.12, 1.04, -0.18],
          [-0.1, 0.68, 0.28],
          [0.08, 0.88, 0.28 * (idx === 0 ? 1 : -1)],
        ];
        cherryOffsets.forEach(([cx, cy, cz]) => {
          const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), cherryMat);
          cherry.position.set(px + cx, cy, pz + cz);
          cherry.castShadow = true;
          group.add(cherry);
        });
      }
    });
    return group;
  }

  if (cropId === 'onion') {
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xc97b3e, roughness: 0.68, flatShading: true });
    const innerMat = new THREE.MeshStandardMaterial({ color: 0xe8b57d, roughness: 0.72 });
    const positions = [
      [-0.36, -0.32],
      [0.36, -0.32],
      [0, 0.02],
      [-0.34, 0.34],
      [0.36, 0.34],
    ];
    positions.forEach(([px, pz], idx) => {
      const stalkCount = stage === 0 ? 2 : 4;
      for (let s = 0; s < stalkCount; s += 1) {
        const h = stage === 0 ? 0.24 : stage === 1 ? 0.48 : 0.64;
        const stalk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.028, h, 5),
          s % 2 === 0 ? greenMid : greenFresh,
        );
        stalk.position.set(px + (s - 1) * 0.03, stage === 2 ? 0.18 + h / 2 : h / 2, pz);
        stalk.rotation.z = (s - 1.5) * 0.18;
        stalk.rotation.x = Math.sin(idx + s) * 0.12;
        group.add(stalk);
      }
      if (stage >= 1) {
        const r = stage === 1 ? 0.09 : 0.16;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), stage === 2 ? bulbMat : innerMat);
        bulb.scale.set(1.05, 0.85, 1.05);
        bulb.position.set(px, r * 0.65, pz);
        bulb.castShadow = true;
        group.add(bulb);
      }
    });
    return group;
  }

  if (cropId === 'garlic') {
    const garlicMat = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.74, flatShading: true });
    const tintMat = new THREE.MeshStandardMaterial({ color: 0xdcc4e0, roughness: 0.78 });
    const positions = [
      [-0.36, -0.32],
      [0.36, -0.3],
      [0, 0.0],
      [-0.32, 0.34],
      [0.36, 0.34],
    ];
    positions.forEach(([px, pz], idx) => {
      const h = stage === 0 ? 0.22 : stage === 1 ? 0.44 : 0.54;
      for (let b = 0; b < 3; b += 1) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, h, 0.02), b % 2 === 0 ? greenMid : greenFresh);
        blade.position.set(px, (stage === 2 ? 0.14 : 0) + h / 2, pz);
        blade.rotation.y = (b * Math.PI) / 3 + idx * 0.4;
        blade.rotation.z = 0.22;
        group.add(blade);
      }
      if (stage >= 1) {
        const r = stage === 1 ? 0.08 : 0.145;
        const bulb = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), idx % 2 === 0 ? garlicMat : tintMat);
        bulb.scale.set(1.0, 0.82, 1.0);
        bulb.position.set(px, r * 0.62, pz);
        bulb.castShadow = true;
        group.add(bulb);
      }
    });
    return group;
  }

  if (cropId === 'cabbage') {
    const outerLeafMat = new THREE.MeshStandardMaterial({ color: 0x4b9944, roughness: 0.78, flatShading: true });
    const innerHeadMat = new THREE.MeshStandardMaterial({ color: 0xa0d97a, roughness: 0.72, flatShading: true });
    const spots = [
      [-0.34, -0.3],
      [0.34, -0.28],
      [-0.32, 0.32],
      [0.34, 0.32],
    ];
    spots.forEach(([px, pz], idx) => {
      if (stage === 0) {
        for (let l = 0; l < 3; l += 1) {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), greenFresh);
          leaf.scale.set(1.2, 0.35, 0.8);
          leaf.position.set(px + Math.cos(l * 2.1) * 0.08, 0.07, pz + Math.sin(l * 2.1) * 0.08);
          leaf.rotation.y = -l * 2.1;
          group.add(leaf);
        }
        return;
      }
      const r = stage === 1 ? 0.18 : 0.25;
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), innerHeadMat);
      head.scale.set(1.05, 0.82, 1.05);
      head.position.set(px, r * 0.78, pz);
      head.castShadow = true;
      group.add(head);

      const leafCount = stage === 1 ? 4 : 6;
      for (let l = 0; l < leafCount; l += 1) {
        const a = (l / leafCount) * Math.PI * 2 + idx * 0.4;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(r * 0.78, 6, 5), outerLeafMat);
        leaf.scale.set(1.1, 0.35, 0.9);
        leaf.position.set(px + Math.cos(a) * r * 0.75, 0.12 + (l % 2) * 0.06, pz + Math.sin(a) * r * 0.75);
        leaf.rotation.z = -Math.cos(a) * 0.55;
        leaf.rotation.x = Math.sin(a) * 0.55;
        leaf.castShadow = true;
        group.add(leaf);
      }
    });
    return group;
  }

  if (cropId === 'watermelon') {
    const rindMat = new THREE.MeshStandardMaterial({ color: 0x266e33, roughness: 0.62, flatShading: true });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x76b85a, roughness: 0.68 });
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b7a35, roughness: 0.85 });
    const spots = [
      [-0.28, -0.2],
      [0.3, 0.22],
    ];
    spots.forEach(([px, pz], idx) => {
      for (let l = 0; l < (stage === 0 ? 2 : 4); l += 1) {
        const a = l * 1.55 + idx;
        const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 6), vineMat);
        leaf.position.set(px + Math.cos(a) * 0.24, 0.04, pz + Math.sin(a) * 0.24);
        group.add(leaf);
      }
      if (stage === 0) {
        const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.2, 5), greenFresh);
        sprout.position.set(px, 0.1, pz);
        group.add(sprout);
      } else {
        const r = stage === 1 ? 0.18 : 0.3;
        const melon = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), rindMat);
        melon.scale.set(1.25, 0.85, 0.92);
        melon.rotation.y = idx * 0.8 + 0.3;
        melon.position.set(px, r * 0.8, pz);
        melon.castShadow = true;
        group.add(melon);
        if (stage === 2) {
          for (let s = -1; s <= 1; s += 1) {
            const stripe = new THREE.Mesh(new THREE.TorusGeometry(r * 0.96, 0.028, 5, 12), stripeMat);
            stripe.scale.set(1.22, 0.85, 0.9);
            stripe.rotation.y = melon.rotation.y + s * 0.35;
            stripe.position.set(px, r * 0.8, pz);
            group.add(stripe);
          }
        }
      }
    });
    return group;
  }

  if (cropId === 'pineapple') {
    const fruitMat = new THREE.MeshStandardMaterial({ color: 0xe3a82b, roughness: 0.72, flatShading: true });
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x3b8c3e, roughness: 0.76 });
    const spots = [
      [-0.32, -0.26],
      [0.32, -0.24],
      [0.02, 0.3],
    ];
    spots.forEach(([px, pz], idx) => {
      // Base spiky rosette leaves
      const baseCount = stage === 0 ? 4 : 6;
      for (let l = 0; l < baseCount; l += 1) {
        const a = (l / baseCount) * Math.PI * 2 + idx * 0.3;
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(0.055, stage === 0 ? 0.32 : 0.48, 4),
          l % 2 === 0 ? greenMid : crownMat,
        );
        leaf.position.set(px + Math.cos(a) * 0.14, 0.14, pz + Math.sin(a) * 0.14);
        leaf.rotation.z = -Math.cos(a) * 0.9;
        leaf.rotation.x = Math.sin(a) * 0.9;
        group.add(leaf);
      }
      if (stage >= 1) {
        const r = stage === 1 ? 0.13 : 0.2;
        const h = stage === 1 ? 0.26 : 0.42;
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.88, r, h, 8),
          stage === 1 ? greenFresh : fruitMat,
        );
        body.position.set(px, 0.16 + h / 2, pz);
        body.castShadow = true;
        group.add(body);
        const topY = 0.16 + h;
        for (let c = 0; c < 5; c += 1) {
          const ca = (c / 5) * Math.PI * 2;
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, stage === 1 ? 0.22 : 0.32, 4), crownMat);
          spike.position.set(px + Math.cos(ca) * 0.06, topY + 0.12, pz + Math.sin(ca) * 0.06);
          spike.rotation.z = -Math.cos(ca) * 0.35;
          spike.rotation.x = Math.sin(ca) * 0.35;
          group.add(spike);
        }
      }
    });
    return group;
  }

  if (cropId === 'grape') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8f6239, roughness: 0.88 });
    const grapeMat = new THREE.MeshStandardMaterial({ color: 0x6b328a, roughness: 0.38 });
    const grapeLight = new THREE.MeshStandardMaterial({ color: 0x8f4bb5, roughness: 0.4 });
    // Mini wooden trellis frame
    [-0.48, 0.48].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), woodMat);
      post.position.set(px, 0.575, 0);
      post.castShadow = true;
      group.add(post);
    });
    [0.52, 0.86, 1.12].forEach((ry) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.06), woodMat);
      bar.position.set(0, ry, 0);
      bar.castShadow = true;
      group.add(bar);
    });

    if (stage === 0) {
      [-0.28, 0.28].forEach((px) => {
        const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.38, 5), greenMid);
        vine.position.set(px, 0.19, 0);
        group.add(vine);
      });
    } else {
      const vineCount = stage === 1 ? 5 : 9;
      for (let i = 0; i < vineCount; i += 1) {
        const px = -0.38 + (i / (vineCount - 1)) * 0.76;
        const py = 0.58 + (i % 2) * 0.32 + (i % 3) * 0.06;
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), i % 2 === 0 ? greenDeep : greenMid);
        leaf.scale.set(1.1, 0.8, 0.65);
        leaf.position.set(px, py, (i % 2 === 0 ? 1 : -1) * 0.09);
        leaf.castShadow = true;
        group.add(leaf);
      }
      if (stage === 2) {
        [-0.3, 0, 0.3].forEach((cx, cIdx) => {
          [0, 1].forEach((side) => {
            const zOff = side === 0 ? 0.16 : -0.16;
            const cluster = new THREE.Group();
            cluster.position.set(cx, 0.62 - (cIdx % 2) * 0.1, zOff);
            const orbs = [
              [0, 0.1, 0],
              [-0.055, 0.04, 0.02],
              [0.055, 0.04, -0.02],
              [0, -0.03, 0],
              [0.03, -0.08, 0.01],
            ];
            orbs.forEach(([ox, oy, oz], oIdx) => {
              const g = new THREE.Mesh(
                new THREE.SphereGeometry(0.055, 6, 5),
                oIdx % 2 === 0 ? grapeMat : grapeLight,
              );
              g.position.set(ox, oy, oz);
              cluster.add(g);
            });
            group.add(cluster);
          });
        });
      }
    }
    return group;
  }

  if (cropId === 'chili') {
    const chiliMat = new THREE.MeshStandardMaterial({ color: 0xe02822, roughness: 0.38 });
    const spots = [
      [-0.34, -0.28],
      [0.34, -0.28],
      [-0.3, 0.32],
      [0.32, 0.3],
    ];
    spots.forEach(([px, pz], idx) => {
      const r = stage === 0 ? 0.14 : stage === 1 ? 0.24 : 0.3;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), idx % 2 === 0 ? greenMid : greenDeep);
      bush.position.set(px, r * 0.85, pz);
      bush.castShadow = stage > 0;
      group.add(bush);

      if (stage >= 1) {
        const pCount = stage === 1 ? 2 : 4;
        for (let p = 0; p < pCount; p += 1) {
          const a = (p / pCount) * Math.PI * 2 + idx;
          const pod = new THREE.Mesh(
            new THREE.ConeGeometry(0.05, 0.2, 5),
            stage === 1 ? greenFresh : chiliMat,
          );
          pod.rotation.x = Math.PI - 0.35;
          pod.rotation.z = Math.cos(a) * 0.3;
          pod.position.set(px + Math.cos(a) * 0.2, 0.26 + (p % 2) * 0.12, pz + Math.sin(a) * 0.2);
          pod.castShadow = true;
          group.add(pod);
        }
      }
    });
    return group;
  }

  if (cropId === 'mint') {
    const mintLight = new THREE.MeshStandardMaterial({ color: 0x52c495, roughness: 0.72, flatShading: true });
    const mintDark = new THREE.MeshStandardMaterial({ color: 0x2e9c73, roughness: 0.76, flatShading: true });
    const count = stage === 0 ? 4 : stage === 1 ? 8 : 12;
    for (let i = 0; i < count; i += 1) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const px = (col - 1.5) * 0.28 + ((row % 2) * 0.08 - 0.04);
      const pz = (row - 1) * 0.34;
      const h = stage === 0 ? 0.18 : stage === 1 ? 0.34 : 0.48 + (i % 2) * 0.06;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, h, 4), mintDark);
      stem.position.set(px, h / 2, pz);
      group.add(stem);

      const leafPairs = stage === 0 ? 1 : stage === 1 ? 2 : 3;
      for (let p = 0; p < leafPairs; p += 1) {
        const y = 0.12 + p * (h / (leafPairs + 0.3));
        [-1, 1].forEach((dir) => {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.085, 5, 4), p % 2 === 0 ? mintLight : mintDark);
          leaf.scale.set(1.25, 0.26, 0.72);
          leaf.position.set(px + dir * 0.08, y, pz);
          leaf.rotation.y = p * 1.1;
          group.add(leaf);
        });
      }
    }
    return group;
  }

  if (cropId === 'radish') {
    const radMat = new THREE.MeshStandardMaterial({ color: 0xd93f66, roughness: 0.55 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xf7e6ea, roughness: 0.7 });
    [[-0.36, -0.3], [0.36, -0.3], [0, 0.02], [-0.32, 0.34], [0.34, 0.34]].forEach(([px, pz], idx) => {
      const h = stage === 0 ? 0.16 : stage === 1 ? 0.28 : 0.38;
      for (let f = 0; f < 3; f += 1) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.06, h, 5), f % 2 === 0 ? greenMid : greenFresh);
        leaf.position.set(px + Math.cos(f * 2.1) * 0.05, (stage === 2 ? 0.18 : 0.05) + h / 2, pz + Math.sin(f * 2.1) * 0.05);
        leaf.rotation.z = (f - 1) * 0.35;
        group.add(leaf);
      }
      if (stage >= 1) {
        const r = stage === 1 ? 0.09 : 0.14;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 6), idx % 3 === 0 ? radMat : radMat);
        bulb.position.set(px, r * 0.72, pz);
        bulb.castShadow = true;
        group.add(bulb);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.55, 6, 5), tipMat);
        cap.position.set(px, r * 0.28, pz);
        group.add(cap);
      }
    });
    return group;
  }

  if (cropId === 'spinach') {
    const spinMat = new THREE.MeshStandardMaterial({ color: 0x2e7d38, roughness: 0.76, flatShading: true });
    [[-0.34, -0.3], [0.34, -0.3], [-0.32, 0.32], [0.34, 0.32]].forEach(([px, pz], idx) => {
      const leaves = stage === 0 ? 3 : stage === 1 ? 5 : 7;
      for (let l = 0; l < leaves; l += 1) {
        const a = (l / leaves) * Math.PI * 2 + idx * 0.4;
        const r = stage === 0 ? 0.08 : stage === 1 ? 0.13 : 0.18;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 4), l % 2 === 0 ? spinMat : greenMid);
        leaf.scale.set(1.25, 0.25, 0.85);
        leaf.position.set(px + Math.cos(a) * (r * 0.8), 0.09 + (l % 2) * 0.06, pz + Math.sin(a) * (r * 0.8));
        leaf.rotation.y = -a;
        leaf.rotation.x = 0.22;
        group.add(leaf);
      }
    });
    return group;
  }

  if (cropId === 'sweet_peas') {
    const podMat = new THREE.MeshStandardMaterial({ color: 0x7bc950, roughness: 0.65 });
    const stakeMat = new THREE.MeshStandardMaterial({ color: 0x8f663e, roughness: 0.9 });
    [-0.28, 0.28].forEach((px) => {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, stage === 0 ? 0.4 : 1.08, 5), stakeMat);
      stake.position.set(px, stage === 0 ? 0.2 : 0.54, 0);
      group.add(stake);
      const count = stage === 0 ? 2 : stage === 1 ? 4 : 6;
      for (let i = 0; i < count; i += 1) {
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), i % 2 === 0 ? greenFresh : greenMid);
        leaf.position.set(px + Math.sin(i * 2.4) * 0.12, 0.18 + i * 0.14, Math.cos(i * 2.4) * 0.1);
        group.add(leaf);
      }
      if (stage === 2) {
        for (let p = 0; p < 4; p += 1) {
          const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.18, 3, 5), podMat);
          pod.position.set(px + (p % 2 === 0 ? 0.16 : -0.16), 0.36 + p * 0.16, 0.08);
          pod.rotation.z = p % 2 === 0 ? 0.3 : -0.3;
          group.add(pod);
        }
      }
    });
    return group;
  }

  if (cropId === 'broccoli') {
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x7bb054, roughness: 0.78 });
    const floretMat = new THREE.MeshStandardMaterial({ color: 0x2f7535, roughness: 0.85, flatShading: true });
    [[-0.32, -0.28], [0.32, -0.28], [0, 0.28]].forEach(([px, pz]) => {
      const h = stage === 0 ? 0.16 : stage === 1 ? 0.32 : 0.44;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, h, 6), stemMat);
      stem.position.set(px, h / 2, pz);
      group.add(stem);
      const r = stage === 0 ? 0.12 : stage === 1 ? 0.22 : 0.28;
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), floretMat);
      crown.position.set(px, h + r * 0.4, pz);
      crown.castShadow = stage > 0;
      group.add(crown);
    });
    return group;
  }

  if (cropId === 'zucchini') {
    const zucMat = new THREE.MeshStandardMaterial({ color: 0x3b7d31, roughness: 0.45 });
    const flwMat = new THREE.MeshStandardMaterial({ color: 0xf5c83b, roughness: 0.65 });
    [[-0.3, -0.24], [0.32, 0.24]].forEach(([px, pz], idx) => {
      for (let l = 0; l < 4; l += 1) {
        const a = l * 1.55 + idx;
        const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 6), greenMid);
        leaf.position.set(px + Math.cos(a) * 0.2, 0.1, pz + Math.sin(a) * 0.2);
        group.add(leaf);
      }
      if (stage >= 1) {
        const len = stage === 1 ? 0.22 : 0.44;
        const gourd = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, len, 4, 7), zucMat);
        gourd.rotation.z = Math.PI / 2;
        gourd.rotation.y = idx === 0 ? 0.5 : -0.6;
        gourd.position.set(px, 0.12, pz);
        gourd.castShadow = true;
        group.add(gourd);
      }
      if (stage === 1) {
        const bloom = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 5), flwMat);
        bloom.position.set(px + 0.18, 0.18, pz);
        group.add(bloom);
      }
    });
    return group;
  }

  if (cropId === 'bell_pepper') {
    const pepColors = [0xe8bd2a, 0xe87d2a, 0xd9382e];
    [[-0.34, -0.28], [0.34, -0.28], [-0.3, 0.3], [0.32, 0.3]].forEach(([px, pz], idx) => {
      const r = stage === 0 ? 0.14 : stage === 1 ? 0.24 : 0.3;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), greenDeep);
      bush.position.set(px, r * 0.85, pz);
      group.add(bush);
      if (stage >= 1) {
        const pepMat = new THREE.MeshStandardMaterial({ color: stage === 1 ? 0x5ca842 : pepColors[idx % 3], roughness: 0.32 });
        const pep = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.16), pepMat);
        pep.position.set(px + 0.16, 0.32, pz + 0.14);
        pep.castShadow = true;
        group.add(pep);
      }
    });
    return group;
  }

  if (cropId === 'oats') {
    const oatMat = new THREE.MeshStandardMaterial({ color: 0xd9c282, roughness: 0.8 });
    const count = stage === 0 ? 4 : stage === 1 ? 8 : 14;
    for (let i = 0; i < count; i += 1) {
      const gx = ((i % 4) - 1.5) * 0.3;
      const gz = (Math.floor(i / 4) - 1.1) * 0.3;
      const h = stage === 0 ? 0.24 : stage === 1 ? 0.56 : 0.88 + (i % 3) * 0.06;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, h, 5), stage === 2 ? oatMat : greenFresh);
      stalk.position.set(gx, h / 2, gz);
      stalk.rotation.z = Math.sin(i * 1.9) * 0.14;
      group.add(stalk);
      if (stage === 2) {
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.065, 5, 5), oatMat);
        head.scale.set(0.75, 1.5, 0.75);
        head.position.set(gx + 0.06, h + 0.04, gz);
        group.add(head);
      }
    }
    return group;
  }

  if (cropId === 'eggplant') {
    const eggMat = new THREE.MeshStandardMaterial({ color: 0x4d2273, roughness: 0.28 });
    [[-0.32, -0.28], [0.32, -0.28], [0, 0.3]].forEach(([px, pz], idx) => {
      const r = stage === 0 ? 0.14 : stage === 1 ? 0.24 : 0.32;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), greenMid);
      bush.position.set(px, r * 0.88, pz);
      group.add(bush);
      if (stage >= 1) {
        const egg = new THREE.Mesh(new THREE.CapsuleGeometry(stage === 1 ? 0.06 : 0.1, stage === 1 ? 0.14 : 0.24, 4, 7), eggMat);
        egg.position.set(px + (idx % 2 === 0 ? 0.16 : -0.16), 0.28, pz + 0.16);
        egg.rotation.z = 0.25;
        egg.castShadow = true;
        group.add(egg);
      }
    });
    return group;
  }

  if (cropId === 'hops') {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x7a5434, roughness: 0.9 });
    const coneMat = new THREE.MeshStandardMaterial({ color: 0x92c24c, roughness: 0.72, flatShading: true });
    [-0.28, 0.28].forEach((px) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, stage === 0 ? 0.5 : 1.48, 5), poleMat);
      pole.position.set(px, stage === 0 ? 0.25 : 0.74, 0);
      pole.castShadow = true;
      group.add(pole);
      const count = stage === 0 ? 2 : stage === 1 ? 5 : 8;
      for (let i = 0; i < count; i += 1) {
        const a = i * 1.4;
        const y = 0.22 + i * 0.15;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 5), stage === 2 ? coneMat : greenMid);
        cone.rotation.x = Math.PI;
        cone.position.set(px + Math.cos(a) * 0.12, y, Math.sin(a) * 0.12);
        group.add(cone);
      }
    });
    return group;
  }

  if (cropId === 'vanilla_orchid') {
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b6e32, roughness: 0.72 });
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.45 });
    const podMat = new THREE.MeshStandardMaterial({ color: 0x5c3a22, roughness: 0.65 });
    [[-0.3, -0.24], [0.3, -0.24], [0, 0.28]].forEach(([px, pz], idx) => {
      const h = stage === 0 ? 0.3 : stage === 1 ? 0.7 : 1.05;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, h, 5), stemMat);
      stem.position.set(px, h / 2, pz);
      group.add(stem);
      if (stage >= 1) {
        for (let p = 0; p < 5; p += 1) {
          const a = (p / 5) * Math.PI * 2 + idx;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.09, 5, 4), petalMat);
          petal.scale.set(1.4, 0.28, 0.7);
          petal.position.set(px + Math.cos(a) * 0.14, h * 0.9, pz + Math.sin(a) * 0.14);
          petal.rotation.y = -a;
          group.add(petal);
        }
      }
      if (stage === 2) {
        const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.28, 3, 5), podMat);
        pod.position.set(px + 0.14, h * 0.55, pz + 0.08);
        pod.rotation.z = 0.2;
        group.add(pod);
      }
    });
    return group;
  }

  // Strawberry
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xd92e41, roughness: 0.42 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.75 });
  const mounds = [
    [-0.36, -0.32],
    [0.36, -0.3],
    [-0.32, 0.34],
    [0.34, 0.32],
  ];
  mounds.forEach(([px, pz], idx) => {
    const r = stage === 0 ? 0.16 : stage === 1 ? 0.28 : 0.34;
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 0),
      idx % 2 === 0 ? greenDeep : greenMid,
    );
    bush.position.set(px, r * 0.72, pz);
    bush.scale.set(1.15, 0.78, 1.15);
    bush.castShadow = stage > 0;
    group.add(bush);

    if (stage === 1) {
      for (let w = 0; w < 2; w += 1) {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), blossomMat);
        flower.position.set(px + (w === 0 ? 0.14 : -0.14), r * 1.15, pz + (w === 0 ? 0.12 : -0.1));
        group.add(flower);
      }
    } else if (stage === 2) {
      const berryOffsets = [
        [0.2, 0.22, 0.18],
        [-0.2, 0.2, 0.16],
        [0.05, 0.34, -0.15],
      ];
      berryOffsets.forEach(([bx, by, bz]) => {
        const berry = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.15, 6), berryMat);
        berry.rotation.x = Math.PI;
        berry.position.set(px + bx, by, pz + bz);
        berry.castShadow = true;
        group.add(berry);
      });
    }
  });

  return group;
}

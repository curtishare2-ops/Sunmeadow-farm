import * as THREE from 'three';
import { PASTURE_BOUNDS } from '../game/animals';
import { AnimalType } from '../game/types';
import { addContactShadow, buildWoodenFenceSegment } from './models';
import { ProceduralTextureSet } from './textures';

export interface AnimalRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  tailPivot: THREE.Group | null;
  legs: THREE.Object3D[];
  beePivots?: THREE.Object3D[];
  isStationary?: boolean;
  hitMesh: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  readyRing: THREE.Mesh;
  badgeHeight: number;
}

export interface AnimalBadgeTextures {
  hungry: THREE.CanvasTexture;
  ready: THREE.CanvasTexture;
  dispose: () => void;
}

export function createAnimalBadgeTextures(): AnimalBadgeTextures {
  const makeBadge = (kind: 'hungry' | 'ready'): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 128);

    // Outer soft halo
    const grad = ctx.createRadialGradient(64, 60, 18, 64, 60, 58);
    if (kind === 'ready') {
      grad.addColorStop(0, 'rgba(255, 226, 102, 0.92)');
      grad.addColorStop(0.68, 'rgba(247, 192, 46, 0.35)');
      grad.addColorStop(1, 'rgba(247, 192, 46, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 248, 224, 0.65)');
      grad.addColorStop(0.7, 'rgba(232, 200, 140, 0.2)');
      grad.addColorStop(1, 'rgba(232, 200, 140, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // Rounded badge circle
    ctx.beginPath();
    ctx.arc(64, 58, 38, 0, Math.PI * 2);
    ctx.fillStyle = kind === 'ready' ? '#ffeb9e' : '#fffaf0';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = kind === 'ready' ? '#d49014' : '#9c784e';
    ctx.stroke();

    // Pointer triangle at bottom
    ctx.beginPath();
    ctx.moveTo(52, 91);
    ctx.lineTo(64, 109);
    ctx.lineTo(76, 91);
    ctx.closePath();
    ctx.fillStyle = kind === 'ready' ? '#d49014' : '#9c784e';
    ctx.fill();

    if (kind === 'hungry') {
      // Crisp golden wheat stalk feed icon
      ctx.strokeStyle = '#9c7116';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(64, 80);
      ctx.lineTo(64, 42);
      ctx.stroke();

      ctx.fillStyle = '#e6b43c';
      [
        [54, 62, -0.55],
        [74, 62, 0.55],
        [54, 48, -0.55],
        [74, 48, 0.55],
        [64, 37, 0],
      ].forEach(([cx, cy, rot]) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.5, 10.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#8c620f';
        ctx.stroke();
        ctx.restore();
      });
    } else {
      // Glowing golden harvest star icon
      ctx.fillStyle = '#e39a0f';
      ctx.strokeStyle = '#8f5900';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const angle = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 22 : 10;
        const px = 64 + Math.cos(angle) * r;
        const py = 58 + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff9d1';
      ctx.beginPath();
      ctx.arc(60, 52, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const hungry = makeBadge('hungry');
  const ready = makeBadge('ready');
  return {
    hungry,
    ready,
    dispose: () => {
      hungry.dispose();
      ready.dispose();
    },
  };
}

export function buildPasturePen(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const { minX, maxX, minZ, maxZ } = PASTURE_BOUNDS;
  const width = maxX - minX;
  const depth = maxZ - minZ;
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;

  // Lush meadow turf base inside the pen
  const turfMat = new THREE.MeshStandardMaterial({
    color: 0x80be4f,
    roughness: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const turf = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.05, depth + 0.4), turfMat);
  turf.position.set(cx, 0.02, cz);
  turf.receiveShadow = true;
  group.add(turf);

  // Warm dirt feeding corner near the hay feeder
  const dirtMat = new THREE.MeshStandardMaterial({
    map: textures.dirtPath,
    color: 0xdcb98f,
    roughness: 0.95,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const dirtPatch = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.04, 14), dirtMat);
  dirtPatch.position.set(minX + 2.3, 0.032, minZ + 2.2);
  dirtPatch.receiveShadow = true;
  group.add(dirtPatch);

  // Connecting path from pasture gate to main crop field
  const gatePath = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.3), dirtMat);
  gatePath.rotation.x = -Math.PI / 2;
  gatePath.rotation.z = Math.PI / 2;
  gatePath.position.set(maxX + 0.9, 0.034, cz + 0.6);
  gatePath.receiveShadow = true;
  group.add(gatePath);

  // Split-rail wooden fence around the pen perimeter
  const addRailRun = (x1: number, z1: number, x2: number, z2: number, gapCenter?: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(-dz, dx);
    const count = Math.max(2, Math.round(len / 2.2));
    const segLen = len / count;

    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      if (gapCenter !== undefined && Math.abs(t - gapCenter) < 0.14) continue;
      const seg = buildWoodenFenceSegment(segLen);
      seg.position.set(x1 + dx * t, 0, z1 + dz * t);
      seg.rotation.y = angle;
      group.add(seg);
    }
  };

  addRailRun(minX, minZ, maxX, minZ); // North
  addRailRun(minX, maxZ, maxX, maxZ); // South
  addRailRun(minX, minZ, minX, maxZ); // West
  addRailRun(maxX, minZ, maxX, maxZ, 0.56); // East with gate opening facing crop field

  // Corner anchor posts for crisp silhouette
  const postMat = new THREE.MeshStandardMaterial({ color: 0x996d42, roughness: 0.86 });
  [
    [minX, minZ],
    [maxX, minZ],
    [minX, maxZ],
    [maxX, maxZ],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.32, 0.28), postMat);
    post.position.set(px, 0.66, pz);
    post.castShadow = true;
    group.add(post);
  });

  // Charming wooden hay feeder trough (north-west corner of pen)
  const feeder = new THREE.Group();
  feeder.position.set(minX + 1.8, 0, minZ + 1.4);
  feeder.rotation.y = 0.28;
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0xc29362, roughness: 0.84 });
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xe6be54, roughness: 0.94, flatShading: true });
  const feederBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 1.05), woodMat);
  feederBase.position.y = 0.275;
  feederBase.castShadow = true;
  feederBase.receiveShadow = true;
  feeder.add(feederBase);
  const hayMound = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 1.8, 7), hayMat);
  hayMound.rotation.z = Math.PI / 2;
  hayMound.scale.set(1, 1, 0.85);
  hayMound.position.y = 0.64;
  hayMound.castShadow = true;
  feeder.add(hayMound);
  group.add(feeder);

  // Water trough (south-west corner of pen)
  const trough = new THREE.Group();
  trough.position.set(minX + 1.7, 0, maxZ - 1.5);
  const troughShell = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.44, 0.92), woodMat);
  troughShell.position.y = 0.22;
  troughShell.castShadow = true;
  troughShell.receiveShadow = true;
  trough.add(troughShell);
  const waterSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.68),
    new THREE.MeshStandardMaterial({
      color: 0x56c2eb,
      roughness: 0.14,
      metalness: 0.2,
    }),
  );
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.y = 0.455;
  trough.add(waterSurface);
  group.add(trough);

  return group;
}

export function buildAnimalModel(
  type: AnimalType,
  textures: ProceduralTextureSet,
  badgeTextures: AnimalBadgeTextures,
): AnimalRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const headPivot = new THREE.Group();
  let tailPivot: THREE.Group | null = null;
  const legs: THREE.Object3D[] = [];
  let beePivots: THREE.Object3D[] | undefined;
  let isStationary = false;
  let hitRadius = 0.6;
  let hitHeight = 0.9;
  let badgeHeight = 1.45;
  let shadowRadius = 0.5;

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x221a14, roughness: 0.25 });

  if (type === 'chicken') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.85, flatShading: true });
    const combMat = new THREE.MeshStandardMaterial({ color: 0xd93530, roughness: 0.62 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf2ad26, roughness: 0.55 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0xe39b25, roughness: 0.72 });

    // Plump body
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), whiteMat);
    torso.scale.set(0.88, 0.85, 1.15);
    torso.position.set(0, 0.36, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Side wings
    [-0.23, 0.23].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), whiteMat);
      wing.scale.set(0.45, 0.72, 1.05);
      wing.position.set(wx, 0.38, -0.02);
      bodyPivot.add(wing);
    });

    // Tail feathers
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 5), whiteMat);
    tail.position.set(0, 0.48, -0.32);
    tail.rotation.x = -0.65;
    bodyPivot.add(tail);

    // Head pivot (+Z is forward)
    headPivot.position.set(0, 0.52, 0.22);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 9, 8), whiteMat);
    head.position.set(0, 0.08, 0.04);
    head.castShadow = true;
    headPivot.add(head);

    // Red comb
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.18), combMat);
    comb.position.set(0, 0.26, 0.04);
    headPivot.add(comb);

    // Yellow beak
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.07, 0.24);
    headPivot.add(beak);

    // Wattle
    const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), combMat);
    wattle.position.set(0, 0.0, 0.19);
    headPivot.add(wattle);

    // Eyes
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), eyeMat);
      eye.position.set(ex, 0.11, 0.16);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Legs
    [-0.1, 0.1].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 5), legMat);
      leg.position.set(lx, 0.11, 0.0);
      group.add(leg);
      legs.push(leg);
    });

    hitRadius = 0.56;
    hitHeight = 1.05;
    badgeHeight = 1.32;
    shadowRadius = 0.34;
  } else if (type === 'duck') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf7ee, roughness: 0.84, flatShading: true });
    const headGreenMat = new THREE.MeshStandardMaterial({ color: 0x2a7d56, roughness: 0.58, flatShading: true });
    const billMat = new THREE.MeshStandardMaterial({ color: 0xf08c24, roughness: 0.55 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xe3dfd1, roughness: 0.82 });

    // Boat-shaped plump body
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), whiteMat);
    torso.scale.set(0.86, 0.72, 1.32);
    torso.position.set(0, 0.3, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Side wings
    [-0.24, 0.24].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 6), wingMat);
      wing.scale.set(0.4, 0.62, 1.25);
      wing.position.set(wx, 0.34, -0.04);
      bodyPivot.add(wing);
    });

    // Little upturned tail
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 5), whiteMat);
    tail.position.set(0, 0.42, -0.38);
    tail.rotation.x = -0.82;
    bodyPivot.add(tail);

    // Mallard green head & neck
    headPivot.position.set(0, 0.46, 0.24);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 8), headGreenMat);
    neck.position.set(0, 0.08, 0.02);
    headPivot.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 9, 8), headGreenMat);
    head.position.set(0, 0.2, 0.05);
    head.castShadow = true;
    headPivot.add(head);

    // Flat orange bill
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.055, 0.22), billMat);
    bill.position.set(0, 0.17, 0.23);
    headPivot.add(bill);

    // Eyes
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
      eye.position.set(ex, 0.23, 0.16);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Orange webbed feet
    [-0.11, 0.11].forEach((lx) => {
      const leg = new THREE.Group();
      leg.position.set(lx, 0.14, 0);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.16, 5), billMat);
      shin.position.y = -0.05;
      leg.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.16), billMat);
      foot.position.set(0, -0.12, 0.05);
      leg.add(foot);
      group.add(leg);
      legs.push(leg);
    });

    hitRadius = 0.58;
    hitHeight = 1.05;
    badgeHeight = 1.38;
    shadowRadius = 0.4;
  } else if (type === 'beehive') {
    isStationary = true;
    const cedarMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0xe3b464, roughness: 0.8 });
    const trimWood = new THREE.MeshStandardMaterial({ color: 0x8f6232, roughness: 0.86 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xd99e2e, roughness: 0.72, flatShading: true });
    const honeyMat = new THREE.MeshStandardMaterial({ color: 0xffb91f, emissive: 0x8c5200, emissiveIntensity: 0.2, roughness: 0.35 });

    // Wooden stand legs
    [
      [-0.36, -0.32],
      [0.36, -0.32],
      [-0.36, 0.32],
      [0.36, 0.32],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.1), trimWood);
      leg.position.set(lx, 0.17, lz);
      leg.castShadow = true;
      group.add(leg);
    });

    // Stacked apiary boxes
    const lowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.46, 0.85), cedarMat);
    lowerBox.position.y = 0.56;
    lowerBox.castShadow = true;
    bodyPivot.add(lowerBox);

    const upperBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.85), cedarMat);
    upperBox.position.y = 1.02;
    upperBox.castShadow = true;
    bodyPivot.add(upperBox);

    // Belt trim & golden entrance slot
    const divider = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.9), trimWood);
    divider.position.y = 0.8;
    bodyPivot.add(divider);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.08), new THREE.MeshStandardMaterial({ color: 0x2b1b0e }));
    slot.position.set(0, 0.42, 0.42);
    bodyPivot.add(slot);

    // Tiny golden honey drip badge on front
    const drip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 6), honeyMat);
    drip.position.set(0.24, 0.98, 0.44);
    bodyPivot.add(drip);

    // Pitched lid roof
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.08), roofMat);
    lid.position.y = 1.3;
    lid.castShadow = true;
    bodyPivot.add(lid);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.1, 0.92), trimWood);
    cap.position.y = 1.4;
    bodyPivot.add(cap);

    // Orbiting buzzing bee meshes
    const beeBodyMat = new THREE.MeshStandardMaterial({ color: 0xf7c52a, roughness: 0.45 });
    const beeStripeMat = new THREE.MeshStandardMaterial({ color: 0x221a14, roughness: 0.6 });
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
    beePivots = [];
    for (let i = 0; i < 4; i += 1) {
      const beePivot = new THREE.Group();
      const bee = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), beeBodyMat);
      body.scale.set(0.9, 0.8, 1.25);
      bee.add(body);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 6), beeStripeMat);
      stripe.rotation.x = Math.PI / 2;
      bee.add(stripe);
      [-0.055, 0.055].forEach((wx) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 0.04), wingMat);
        wing.position.set(wx, 0.045, 0);
        bee.add(wing);
      });
      bee.position.set(0.75 + (i % 2) * 0.22, 0.95 + i * 0.14, 0);
      beePivot.add(bee);
      beePivot.rotation.y = (i * Math.PI) / 2;
      group.add(beePivot);
      beePivots.push(beePivot);
    }

    hitRadius = 0.86;
    hitHeight = 1.65;
    badgeHeight = 2.02;
    shadowRadius = 0.72;
  } else if (type === 'pig') {
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf4a4b3, roughness: 0.72, flatShading: true });
    const snoutMat = new THREE.MeshStandardMaterial({ color: 0xe37d92, roughness: 0.65 });
    const hoofMat = new THREE.MeshStandardMaterial({ color: 0x7a4f59, roughness: 0.85 });

    // Rounded pink body
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 11, 9), pinkMat);
    torso.scale.set(0.88, 0.78, 1.24);
    torso.position.set(0, 0.48, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Head pivot
    headPivot.position.set(0, 0.56, 0.46);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), pinkMat);
    head.scale.set(1.04, 0.94, 0.95);
    head.castShadow = true;
    headPivot.add(head);

    // Snout
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.12, 8), snoutMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.02, 0.26);
    headPivot.add(snout);
    [-0.04, 0.04].forEach((nx) => {
      const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.022, 5, 5), hoofMat);
      nostril.position.set(nx, -0.02, 0.325);
      headPivot.add(nostril);
    });

    // Floppy ears
    [-0.2, 0.2].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 4), pinkMat);
      ear.position.set(ex, 0.22, 0.02);
      ear.rotation.z = i === 0 ? 0.55 : -0.55;
      ear.rotation.x = 0.25;
      headPivot.add(ear);
    });

    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
      eye.position.set(ex, 0.08, 0.22);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Curly tail
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.58, -0.52);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 6, 12, Math.PI * 1.6), snoutMat);
    curl.rotation.y = Math.PI / 2;
    tailPivot.add(curl);
    bodyPivot.add(tailPivot);

    // 4 short legs
    [
      [-0.2, 0.26],
      [0.2, 0.26],
      [-0.2, -0.26],
      [0.2, -0.26],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.28, 6), pinkMat);
      leg.position.set(lx, 0.14, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });

    hitRadius = 0.72;
    hitHeight = 1.15;
    badgeHeight = 1.48;
    shadowRadius = 0.56;
  } else if (type === 'sheep') {
    const woolMat = new THREE.MeshStandardMaterial({ color: 0xf7f1e1, roughness: 0.96, flatShading: true });
    const faceMat = new THREE.MeshStandardMaterial({ color: 0x3f3936, roughness: 0.85 });
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });

    // Layered fluffy wool puff clusters
    [
      [0, 0.66, 0, 0.42],
      [0.22, 0.64, 0.18, 0.29],
      [-0.22, 0.64, 0.18, 0.29],
      [0.22, 0.64, -0.2, 0.3],
      [-0.22, 0.64, -0.2, 0.3],
      [0, 0.82, -0.05, 0.31],
      [0, 0.66, -0.34, 0.28],
    ].forEach(([wx, wy, wz, r]) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), woolMat);
      puff.position.set(wx, wy, wz);
      puff.castShadow = true;
      bodyPivot.add(puff);
    });

    // Head pivot (cute dark face)
    headPivot.position.set(0, 0.74, 0.42);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 8), faceMat);
    head.scale.set(0.88, 0.86, 1.12);
    head.castShadow = true;
    headPivot.add(head);

    // Woolly top tuft on forehead
    const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), woolMat);
    tuft.position.set(0, 0.18, -0.02);
    headPivot.add(tuft);

    // Ears
    [-0.22, 0.22].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.1), faceMat);
      ear.position.set(ex, 0.06, -0.02);
      ear.rotation.z = i === 0 ? 0.35 : -0.35;
      headPivot.add(ear);
    });

    // Eyes
    [-0.1, 0.1].forEach((ex) => {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.044, 6, 6), eyeWhiteMat);
      sclera.position.set(ex, 0.05, 0.2);
      headPivot.add(sclera);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
      pupil.position.set(ex, 0.05, 0.235);
      headPivot.add(pupil);
    });
    bodyPivot.add(headPivot);

    // Puffball tail
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.68, -0.58);
    const tail = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), woolMat);
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);

    // 4 slender dark legs
    [
      [-0.2, 0.26],
      [0.2, 0.26],
      [-0.2, -0.26],
      [0.2, -0.26],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.42, 6), faceMat);
      leg.position.set(lx, 0.21, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });

    hitRadius = 0.78;
    hitHeight = 1.38;
    badgeHeight = 1.72;
    shadowRadius = 0.6;
  } else if (type === 'goat') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xded3be, roughness: 0.88, flatShading: true });
    const patchMat = new THREE.MeshStandardMaterial({ color: 0x8f775f, roughness: 0.88 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0x5c4a38, roughness: 0.7 });

    // Agile goat body
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 1.02), coatMat);
    torso.position.set(0, 0.68, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const saddlePatch = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.42), patchMat);
    saddlePatch.position.set(0, 0.76, -0.05);
    bodyPivot.add(saddlePatch);

    // Neck & head
    headPivot.position.set(0, 0.86, 0.5);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), coatMat);
    neck.position.set(0, 0.1, 0.04);
    neck.rotation.x = 0.28;
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.48), coatMat);
    head.position.set(0, 0.26, 0.22);
    head.castShadow = true;
    headPivot.add(head);

    // Goatee beard
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 5), patchMat);
    beard.rotation.x = Math.PI + 0.2;
    beard.position.set(0, 0.06, 0.36);
    headPivot.add(beard);

    // Curved back-swept horns
    [-0.1, 0.1].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.28, 5), hornMat);
      horn.position.set(hx, 0.48, 0.06);
      horn.rotation.x = -0.58;
      headPivot.add(horn);
    });

    // Floppy ears
    [-0.22, 0.22].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.09), patchMat);
      ear.position.set(ex, 0.3, 0.12);
      ear.rotation.z = i === 0 ? 0.55 : -0.55;
      headPivot.add(ear);
    });

    [-0.14, 0.14].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), eyeMat);
      eye.position.set(ex, 0.29, 0.36);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Perky little tail
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.86, -0.52);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 5), patchMat);
    tail.rotation.x = -0.5;
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);

    // 4 slender legs + hooves
    [
      [-0.19, 0.34],
      [0.19, 0.34],
      [-0.19, -0.34],
      [0.19, -0.34],
    ].forEach(([lx, lz]) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(lx, 0.44, lz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.42, 6), coatMat);
      leg.position.y = -0.21;
      leg.castShadow = true;
      legGroup.add(leg);
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.054, 0.08, 6), hornMat);
      hoof.position.y = -0.4;
      legGroup.add(hoof);
      group.add(legGroup);
      legs.push(legGroup);
    });

    hitRadius = 0.78;
    hitHeight = 1.48;
    badgeHeight = 1.84;
    shadowRadius = 0.58;
  } else if (type === 'alpaca') {
    const fleeceMat = new THREE.MeshStandardMaterial({ color: 0xd9a875, roughness: 0.96, flatShading: true });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd7, roughness: 0.92, flatShading: true });
    const muzzleMat = new THREE.MeshStandardMaterial({ color: 0x70533c, roughness: 0.8 });

    // Fluffy caramel torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.62, 4, 8), fleeceMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.88, -0.05);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Extra fluffy saddle puffs
    [
      [0, 1.06, -0.05, 0.3],
      [0.2, 0.94, 0.16, 0.23],
      [-0.2, 0.94, 0.16, 0.23],
      [0, 0.96, -0.34, 0.26],
    ].forEach(([wx, wy, wz, r]) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), creamMat);
      puff.position.set(wx, wy, wz);
      puff.castShadow = true;
      bodyPivot.add(puff);
    });

    // Tall slender neck + cute head
    headPivot.position.set(0, 1.02, 0.42);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.84, 7), fleeceMat);
    neck.position.set(0, 0.38, 0.04);
    neck.castShadow = true;
    headPivot.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 7), creamMat);
    head.scale.set(0.92, 0.88, 1.15);
    head.position.set(0, 0.82, 0.14);
    head.castShadow = true;
    headPivot.add(head);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.16), muzzleMat);
    muzzle.position.set(0, 0.77, 0.34);
    headPivot.add(muzzle);

    // Tall pointed ears
    [-0.12, 0.12].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 5), fleeceMat);
      ear.position.set(ex, 1.06, 0.08);
      ear.rotation.z = i === 0 ? 0.2 : -0.2;
      headPivot.add(ear);
    });

    [-0.11, 0.11].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
      eye.position.set(ex, 0.85, 0.32);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Fluffy bobtail
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.92, -0.58);
    const tail = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), fleeceMat);
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);

    // 4 tall slender legs
    [
      [-0.18, 0.32],
      [0.18, 0.32],
      [-0.18, -0.34],
      [0.18, -0.34],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.62, 6), fleeceMat);
      leg.position.set(lx, 0.31, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });

    hitRadius = 0.86;
    hitHeight = 2.08;
    badgeHeight = 2.48;
    shadowRadius = 0.66;
  } else if (type === 'horse') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x8f4b28, roughness: 0.72, flatShading: true });
    const maneMat = new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.88 });
    const whiteBlazeMat = new THREE.MeshStandardMaterial({ color: 0xfbf6ea, roughness: 0.78 });

    // Muscular chestnut body
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.68, 1.56), coatMat);
    torso.position.set(0, 1.02, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Arched neck & horse head
    headPivot.position.set(0, 1.18, 0.68);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.76, 0.42), coatMat);
    neck.position.set(0, 0.3, 0.14);
    neck.rotation.x = 0.42;
    neck.castShadow = true;
    headPivot.add(neck);

    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 0.16), maneMat);
    mane.position.set(0, 0.36, -0.06);
    mane.rotation.x = 0.42;
    headPivot.add(mane);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.64), coatMat);
    head.position.set(0, 0.62, 0.48);
    head.rotation.x = 0.25;
    head.castShadow = true;
    headPivot.add(head);

    // White forehead blaze stripe
    const blaze = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.56), whiteBlazeMat);
    blaze.position.set(0, 0.76, 0.52);
    blaze.rotation.x = 0.25;
    headPivot.add(blaze);

    // Pointed ears
    [-0.12, 0.12].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 4), coatMat);
      ear.position.set(ex, 0.88, 0.26);
      headPivot.add(ear);
    });

    [-0.16, 0.16].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
      eye.position.set(ex, 0.68, 0.48);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Flowing dark tail
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 1.18, -0.82);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.78, 6), maneMat);
    tail.rotation.x = Math.PI + 0.22;
    tail.position.set(0, -0.34, -0.1);
    tail.castShadow = true;
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);

    // 4 long legs with white socks + dark hooves
    [
      [-0.24, 0.54],
      [0.24, 0.54],
      [-0.24, -0.54],
      [0.24, -0.54],
    ].forEach(([lx, lz]) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(lx, 0.7, lz);
      const upperLeg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.52, 0.15), coatMat);
      upperLeg.position.y = -0.26;
      upperLeg.castShadow = true;
      legGroup.add(upperLeg);
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.14, 0.155), whiteBlazeMat);
      sock.position.y = -0.55;
      legGroup.add(sock);
      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.08, 0.165), maneMat);
      hoof.position.y = -0.66;
      legGroup.add(hoof);
      group.add(legGroup);
      legs.push(legGroup);
    });

    hitRadius = 0.98;
    hitHeight = 2.02;
    badgeHeight = 2.42;
    shadowRadius = 0.85;
  } else if (type === 'rabbit') {
    const furMat = new THREE.MeshStandardMaterial({ color: 0xf7f2eb, roughness: 0.94, flatShading: true });
    const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xf2b5c4, roughness: 0.75 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0xe889a2, roughness: 0.65 });

    // Plump fluffy body
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28, 9, 8), furMat);
    torso.scale.set(0.92, 0.85, 1.2);
    torso.position.set(0, 0.28, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Cottonball tail
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.28, -0.32);
    const tail = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), furMat);
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);

    // Head + tall floppy bunny ears
    headPivot.position.set(0, 0.42, 0.2);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 9, 8), furMat);
    head.position.set(0, 0.06, 0.04);
    head.castShadow = true;
    headPivot.add(head);

    [-0.08, 0.08].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 4, 6), furMat);
      ear.position.set(ex, 0.3, -0.02);
      ear.rotation.z = i === 0 ? 0.2 : -0.2;
      ear.rotation.x = -0.18;
      ear.castShadow = true;
      headPivot.add(ear);
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.16, 3, 5), innerEarMat);
      inner.position.set(ex, 0.3, 0.015);
      inner.rotation.z = ear.rotation.z;
      inner.rotation.x = ear.rotation.x;
      headPivot.add(inner);
    });

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), noseMat);
    nose.position.set(0, 0.04, 0.22);
    headPivot.add(nose);

    [-0.085, 0.085].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5), eyeMat);
      eye.position.set(ex, 0.1, 0.18);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Paws
    [
      [-0.12, 0.16],
      [0.12, 0.16],
      [-0.14, -0.14],
      [0.14, -0.14],
    ].forEach(([lx, lz]) => {
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 5), furMat);
      paw.scale.set(0.85, 0.65, 1.35);
      paw.position.set(lx, 0.055, lz);
      group.add(paw);
      legs.push(paw);
    });

    hitRadius = 0.54;
    hitHeight = 1.05;
    badgeHeight = 1.38;
    shadowRadius = 0.38;
  } else if (type === 'turkey') {
    const featherMat = new THREE.MeshStandardMaterial({ color: 0x5c3a24, roughness: 0.85, flatShading: true });
    const fanMatA = new THREE.MeshStandardMaterial({ color: 0x8a4722, roughness: 0.82 });
    const fanMatB = new THREE.MeshStandardMaterial({ color: 0xd99438, roughness: 0.82 });
    const wattleMat = new THREE.MeshStandardMaterial({ color: 0xd43535, roughness: 0.6 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xeda62a, roughness: 0.55 });

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), featherMat);
    torso.scale.set(0.95, 0.88, 1.15);
    torso.position.set(0, 0.44, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Fanned tail feathers
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.48, -0.34);
    for (let i = -3; i <= 3; i += 1) {
      const plume = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.56, 0.06),
        i % 2 === 0 ? fanMatA : fanMatB,
      );
      plume.position.set(Math.sin(i * 0.28) * 0.28, 0.22, -0.06);
      plume.rotation.z = -i * 0.28;
      plume.rotation.x = -0.25;
      plume.castShadow = true;
      tailPivot.add(plume);
    }
    bodyPivot.add(tailPivot);

    headPivot.position.set(0, 0.62, 0.34);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.26, 7), featherMat);
    neck.position.set(0, 0.08, 0);
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 7), new THREE.MeshStandardMaterial({ color: 0x8f9aa8, roughness: 0.68 }));
    head.position.set(0, 0.24, 0.03);
    headPivot.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 4), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.22, 0.18);
    headPivot.add(beak);
    const snood = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.11, 3, 5), wattleMat);
    snood.position.set(0, 0.14, 0.15);
    headPivot.add(snood);
    bodyPivot.add(headPivot);

    [-0.14, 0.14].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.26, 5), beakMat);
      leg.position.set(lx, 0.13, 0);
      group.add(leg);
      legs.push(leg);
    });

    hitRadius = 0.68;
    hitHeight = 1.25;
    badgeHeight = 1.58;
    shadowRadius = 0.5;
  } else if (type === 'ostrich') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2e2a2c, roughness: 0.86, flatShading: true });
    const plumeMat = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.9, flatShading: true });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b5a5, roughness: 0.72 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xeba944, roughness: 0.6 });

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), bodyMat);
    torso.scale.set(0.86, 0.82, 1.18);
    torso.position.set(0, 1.05, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Fluffy white tail feathers
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 1.08, -0.52);
    const tail = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), plumeMat);
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);

    // Side wing tufts
    [-0.36, 0.36].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), plumeMat);
      wing.scale.set(0.65, 0.8, 1.2);
      wing.position.set(wx, 1.02, -0.05);
      bodyPivot.add(wing);
    });

    // Very tall slender neck & small head
    headPivot.position.set(0, 1.26, 0.36);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.18, 7), skinMat);
    neck.position.set(0, 0.56, 0.04);
    neck.castShadow = true;
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 7), skinMat);
    head.scale.set(0.95, 0.85, 1.15);
    head.position.set(0, 1.18, 0.08);
    head.castShadow = true;
    headPivot.add(head);
    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.18), beakMat);
    beak.position.set(0, 1.16, 0.25);
    headPivot.add(beak);
    [-0.08, 0.08].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), eyeMat);
      eye.position.set(ex, 1.22, 0.17);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Long striding legs
    [-0.18, 0.18].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.044, 0.92, 6), skinMat);
      leg.position.set(lx, 0.46, 0);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });

    hitRadius = 0.82;
    hitHeight = 2.6;
    badgeHeight = 2.95;
    shadowRadius = 0.62;
  } else if (type === 'buffalo') {
    const hideMat = new THREE.MeshStandardMaterial({ color: 0x3f3028, roughness: 0.9, flatShading: true });
    const maneMat = new THREE.MeshStandardMaterial({ color: 0x261c17, roughness: 0.96, flatShading: true });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xcfc4b0, roughness: 0.6 });

    // Heavy broad hindquarters
    const rear = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.92), hideMat);
    rear.position.set(0, 0.92, -0.34);
    rear.castShadow = true;
    bodyPivot.add(rear);

    // Shaggy humped shoulders
    const hump = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 0), maneMat);
    hump.scale.set(1.02, 0.96, 1.08);
    hump.position.set(0, 1.12, 0.36);
    hump.castShadow = true;
    bodyPivot.add(hump);

    // Big shaggy head + curved horns
    headPivot.position.set(0, 0.98, 0.9);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.56), maneMat);
    head.position.set(0, -0.02, 0.16);
    head.castShadow = true;
    headPivot.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.22), hideMat);
    snout.position.set(0, -0.16, 0.42);
    headPivot.add(snout);

    [-0.36, 0.36].forEach((hx, i) => {
      const horn = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.048, 6, 10, Math.PI * 0.72), hornMat);
      horn.position.set(hx, 0.2, 0.14);
      horn.rotation.y = i === 0 ? Math.PI : 0;
      horn.rotation.z = i === 0 ? -0.5 : 0.5;
      headPivot.add(horn);
    });

    [-0.18, 0.18].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 5), eyeMat);
      eye.position.set(ex, 0.08, 0.44);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.98, -0.82);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.5, 5), hideMat);
    rope.position.set(0, -0.22, -0.05);
    tailPivot.add(rope);
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 5), maneMat);
    tuft.rotation.x = Math.PI;
    tuft.position.set(0, -0.48, -0.05);
    tailPivot.add(tuft);
    bodyPivot.add(tailPivot);

    [
      [-0.3, 0.46],
      [0.3, 0.46],
      [-0.3, -0.52],
      [0.3, -0.52],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.56, 0.19), hideMat);
      leg.position.set(lx, 0.28, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });

    hitRadius = 1.05;
    hitHeight = 1.85;
    badgeHeight = 2.3;
    shadowRadius = 0.95;
  } else if (type === 'donkey') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x7d7a74, roughness: 0.85, flatShading: true });
    const muzzleMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.8 });
    const maneMat = new THREE.MeshStandardMaterial({ color: 0x3b3834, roughness: 0.9 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.58, 1.32), coatMat);
    torso.position.set(0, 0.86, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    headPivot.position.set(0, 1.0, 0.6);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.62, 0.34), coatMat);
    neck.position.set(0, 0.24, 0.1);
    neck.rotation.x = 0.45;
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.56), coatMat);
    head.position.set(0, 0.52, 0.4);
    headPivot.add(head);
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.18), muzzleMat);
    muzzle.position.set(0, 0.46, 0.68);
    headPivot.add(muzzle);
    [-0.1, 0.1].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.3, 3, 5), coatMat);
      ear.position.set(ex, 0.82, 0.2);
      ear.rotation.z = i === 0 ? 0.25 : -0.25;
      headPivot.add(ear);
    });
    [-0.14, 0.14].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 5), eyeMat);
      eye.position.set(ex, 0.56, 0.48);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.94, -0.68);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.52, 5), maneMat);
    tail.position.set(0, -0.24, -0.05);
    tailPivot.add(tail);
    bodyPivot.add(tailPivot);
    [[-0.2, 0.44], [0.2, 0.44], [-0.2, -0.44], [0.2, -0.44]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.14), coatMat);
      leg.position.set(lx, 0.29, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 0.88; hitHeight = 1.85; badgeHeight = 2.2; shadowRadius = 0.72;
  } else if (type === 'llama') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xe3d7c3, roughness: 0.95, flatShading: true });
    const saddleMat = new THREE.MeshStandardMaterial({ color: 0xc9423a, roughness: 0.8 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.66, 4, 8), coatMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.96, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.54), saddleMat);
    blanket.position.set(0, 1.05, 0);
    bodyPivot.add(blanket);
    headPivot.position.set(0, 1.12, 0.45);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.92, 7), coatMat);
    neck.position.set(0, 0.42, 0.04);
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.46), coatMat);
    head.position.set(0, 0.88, 0.22);
    headPivot.add(head);
    [-0.1, 0.1].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 4), coatMat);
      ear.position.set(ex, 1.12, 0.08);
      ear.rotation.z = i === 0 ? 0.28 : -0.28;
      headPivot.add(ear);
    });
    [-0.13, 0.13].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 5, 5), eyeMat);
      eye.position.set(ex, 0.92, 0.35);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);
    [[-0.2, 0.34], [0.2, 0.34], [-0.2, -0.34], [0.2, -0.34]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.68, 6), coatMat);
      leg.position.set(lx, 0.34, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 0.88; hitHeight = 2.2; badgeHeight = 2.6; shadowRadius = 0.7;
  } else if (type === 'peacock') {
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x157d94, roughness: 0.42 });
    const fanMat = new THREE.MeshStandardMaterial({ color: 0x1e9c6b, roughness: 0.55 });
    const eyeSpotMat = new THREE.MeshStandardMaterial({ color: 0x2a56c4, roughness: 0.35 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf2c53d, roughness: 0.45 });
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28, 9, 8), blueMat);
    torso.scale.set(0.85, 0.85, 1.25);
    torso.position.set(0, 0.42, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.52, -0.28);
    for (let i = -3; i <= 3; i += 1) {
      const feather = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.82, 0.04), fanMat);
      feather.position.set(Math.sin(i * 0.28) * 0.42, 0.36, -0.06);
      feather.rotation.z = -i * 0.28;
      feather.rotation.x = -0.2;
      tailPivot.add(feather);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), i % 2 === 0 ? eyeSpotMat : goldMat);
      dot.position.set(Math.sin(i * 0.28) * 0.54, 0.62, -0.02);
      tailPivot.add(dot);
    }
    bodyPivot.add(tailPivot);
    headPivot.position.set(0, 0.58, 0.24);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.38, 6), blueMat);
    neck.position.set(0, 0.16, 0.04);
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 7), blueMat);
    head.position.set(0, 0.36, 0.06);
    headPivot.add(head);
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 5), goldMat);
    crest.position.set(0, 0.5, 0.02);
    headPivot.add(crest);
    bodyPivot.add(headPivot);
    [-0.1, 0.1].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.022, 0.3, 5), goldMat);
      leg.position.set(lx, 0.15, 0);
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 0.72; hitHeight = 1.45; badgeHeight = 1.85; shadowRadius = 0.45;
  } else if (type === 'reindeer') {
    const furMat = new THREE.MeshStandardMaterial({ color: 0x7a5136, roughness: 0.86, flatShading: true });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6d6be, roughness: 0.88 });
    const antlerMat = new THREE.MeshStandardMaterial({ color: 0xc9b595, roughness: 0.7 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0xd93535, emissive: 0x5c0a0a, emissiveIntensity: 0.4 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 1.38), furMat);
    torso.position.set(0, 0.94, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.4), bellyMat);
    chest.position.set(0, 0.92, 0.56);
    bodyPivot.add(chest);
    headPivot.position.set(0, 1.12, 0.62);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.52, 0.32), furMat);
    neck.position.set(0, 0.22, 0.08);
    neck.rotation.x = 0.38;
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.52), furMat);
    head.position.set(0, 0.48, 0.34);
    headPivot.add(head);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), noseMat);
    nose.position.set(0, 0.48, 0.62);
    headPivot.add(nose);
    [-0.14, 0.14].forEach((hx, i) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.036, 0.52, 5), antlerMat);
      ant.position.set(hx, 0.8, 0.18);
      ant.rotation.z = i === 0 ? 0.42 : -0.42;
      headPivot.add(ant);
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.26, 4), antlerMat);
      fork.position.set(hx * 1.9, 0.84, 0.24);
      fork.rotation.z = i === 0 ? 0.95 : -0.95;
      headPivot.add(fork);
    });
    bodyPivot.add(headPivot);
    [[-0.22, 0.46], [0.22, 0.46], [-0.22, -0.46], [0.22, -0.46]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.68, 0.13), furMat);
      leg.position.set(lx, 0.34, lz);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 0.9; hitHeight = 2.05; badgeHeight = 2.4; shadowRadius = 0.72;
  } else if (type === 'goose') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.85, flatShading: true });
    const billMat = new THREE.MeshStandardMaterial({ color: 0xe87b22, roughness: 0.55 });
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 9, 8), whiteMat);
    torso.scale.set(0.84, 0.75, 1.32);
    torso.position.set(0, 0.36, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    headPivot.position.set(0, 0.52, 0.28);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.48, 7), whiteMat);
    neck.position.set(0, 0.24, 0.04);
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 7), whiteMat);
    head.position.set(0, 0.48, 0.08);
    headPivot.add(head);
    const bill = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 4), billMat);
    bill.rotation.x = Math.PI / 2;
    bill.position.set(0, 0.45, 0.26);
    headPivot.add(bill);
    bodyPivot.add(headPivot);
    [-0.12, 0.12].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 5), billMat);
      leg.position.set(lx, 0.12, 0);
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 0.62; hitHeight = 1.25; badgeHeight = 1.62; shadowRadius = 0.42;
  } else if (type === 'yak') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x3b2e28, roughness: 0.96, flatShading: true });
    const skirtMat = new THREE.MeshStandardMaterial({ color: 0x261d19, roughness: 0.98, flatShading: true });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 0.65 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 1.56), coatMat);
    torso.position.set(0, 0.92, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.42, 1.48), skirtMat);
    skirt.position.set(0, 0.56, 0);
    bodyPivot.add(skirt);
    headPivot.position.set(0, 0.98, 0.78);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.54), skirtMat);
    head.position.set(0, 0, 0.18);
    headPivot.add(head);
    [-0.36, 0.36].forEach((hx, i) => {
      const horn = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 5, 8, Math.PI * 0.75), hornMat);
      horn.position.set(hx, 0.24, 0.16);
      horn.rotation.y = i === 0 ? Math.PI : 0;
      headPivot.add(horn);
    });
    bodyPivot.add(headPivot);
    [[-0.3, 0.48], [0.3, 0.48], [-0.3, -0.48], [0.3, -0.48]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), skirtMat);
      leg.position.set(lx, 0.25, lz);
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 1.05; hitHeight = 1.85; badgeHeight = 2.28; shadowRadius = 0.92;
  } else if (type === 'emu') {
    const featherMat = new THREE.MeshStandardMaterial({ color: 0x635244, roughness: 0.92, flatShading: true });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.85 });
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 9, 8), featherMat);
    torso.scale.set(0.88, 0.84, 1.15);
    torso.position.set(0, 0.92, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    headPivot.position.set(0, 1.12, 0.32);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 0.96, 6), featherMat);
    neck.position.set(0, 0.46, 0.04);
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 7), featherMat);
    head.position.set(0, 0.96, 0.08);
    headPivot.add(head);
    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.16), legMat);
    beak.position.set(0, 0.94, 0.22);
    headPivot.add(beak);
    bodyPivot.add(headPivot);
    [-0.16, 0.16].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.78, 5), legMat);
      leg.position.set(lx, 0.39, 0);
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 0.78; hitHeight = 2.28; badgeHeight = 2.65; shadowRadius = 0.56;
  } else if (type === 'deer') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xb07543, roughness: 0.82, flatShading: true });
    const spotMat = new THREE.MeshStandardMaterial({ color: 0xf7e9d2, roughness: 0.85 });
    const antMat = new THREE.MeshStandardMaterial({ color: 0x6b4e34, roughness: 0.75 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 1.24), coatMat);
    torso.position.set(0, 0.92, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    [[-0.29, 0.2], [0.29, -0.15], [0.29, 0.25]].forEach(([sx, sz]) => {
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 5, 5), spotMat);
      spot.position.set(sx, 1.0, sz);
      bodyPivot.add(spot);
    });
    headPivot.position.set(0, 1.08, 0.56);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.5, 0.26), coatMat);
    neck.position.set(0, 0.22, 0.08);
    neck.rotation.x = 0.35;
    headPivot.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.44), coatMat);
    head.position.set(0, 0.48, 0.28);
    headPivot.add(head);
    [-0.1, 0.1].forEach((hx, i) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.36, 4), antMat);
      ant.position.set(hx, 0.72, 0.16);
      ant.rotation.z = i === 0 ? 0.38 : -0.38;
      headPivot.add(ant);
    });
    bodyPivot.add(headPivot);
    [[-0.18, 0.42], [0.18, 0.42], [-0.18, -0.42], [0.18, -0.42]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.68, 5), coatMat);
      leg.position.set(lx, 0.34, lz);
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 0.82; hitHeight = 1.92; badgeHeight = 2.28; shadowRadius = 0.62;
  } else if (type === 'fox') {
    const furMat = new THREE.MeshStandardMaterial({ color: 0xd95f26, roughness: 0.82, flatShading: true });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.86 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2422, roughness: 0.8 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.82), furMat);
    torso.position.set(0, 0.44, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.46, -0.44);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 4, 6), furMat);
    tail.rotation.x = Math.PI / 2 - 0.3;
    tail.position.set(0, 0.05, -0.22);
    tailPivot.add(tail);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), whiteMat);
    tip.position.set(0, 0.12, -0.46);
    tailPivot.add(tip);
    bodyPivot.add(tailPivot);
    headPivot.position.set(0, 0.56, 0.42);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.34), furMat);
    headPivot.add(head);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 4), whiteMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.04, 0.26);
    headPivot.add(snout);
    [-0.12, 0.12].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 4), furMat);
      ear.position.set(ex, 0.2, 0);
      headPivot.add(ear);
    });
    bodyPivot.add(headPivot);
    [[-0.13, 0.26], [0.13, 0.26], [-0.13, -0.26], [0.13, -0.26]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.28, 5), darkMat);
      leg.position.set(lx, 0.14, lz);
      group.add(leg);
      legs.push(leg);
    });
    hitRadius = 0.62; hitHeight = 0.98; badgeHeight = 1.38; shadowRadius = 0.45;
  } else if (type === 'koi') {
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf2682c, roughness: 0.32 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.48, 4, 8), orangeMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.36, 0);
    body.castShadow = true;
    bodyPivot.add(body);
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), whiteMat);
    patch.scale.set(1.05, 0.72, 1.0);
    patch.position.set(0, 0.4, -0.05);
    bodyPivot.add(patch);
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.36, -0.4);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 4), whiteMat);
    fin.rotation.x = -Math.PI / 2;
    fin.scale.set(0.28, 1, 1);
    fin.position.z = -0.14;
    tailPivot.add(fin);
    bodyPivot.add(tailPivot);
    headPivot.position.set(0, 0.36, 0.25);
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 5, 5), eyeMat);
      eye.position.set(ex, 0.04, 0.14);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);
    hitRadius = 0.65; hitHeight = 0.85; badgeHeight = 1.25; shadowRadius = 0.4;
  } else {
    // Cow
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f0, roughness: 0.84 });
    const spotMat = new THREE.MeshStandardMaterial({ color: 0x2f2a26, roughness: 0.86 });
    const muzzleMat = new THREE.MeshStandardMaterial({ color: 0xf0b8c2, roughness: 0.7 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xe8d9b5, roughness: 0.58 });

    // Body
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.78, 1.48), whiteMat);
    torso.position.set(0, 0.86, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Black spotted patches
    const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.42, 0.5), spotMat);
    spot1.position.set(0, 0.96, 0.16);
    bodyPivot.add(spot1);
    const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.42), spotMat);
    spot2.position.set(0.16, 0.74, -0.42);
    bodyPivot.add(spot2);

    // Udder beneath
    const udder = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 6), muzzleMat);
    udder.scale.set(1.1, 0.72, 1.0);
    udder.position.set(0, 0.45, -0.32);
    bodyPivot.add(udder);

    // Head pivot
    headPivot.position.set(0, 1.04, 0.76);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 0.58), whiteMat);
    head.position.set(0, 0.04, 0.22);
    head.castShadow = true;
    headPivot.add(head);

    const headSpot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.34), spotMat);
    headSpot.position.set(-0.14, 0.16, 0.22);
    headPivot.add(headSpot);

    // Soft pink muzzle
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.2), muzzleMat);
    muzzle.position.set(0, -0.1, 0.5);
    headPivot.add(muzzle);

    // Horns
    [-0.24, 0.24].forEach((hx, i) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 5), hornMat);
      horn.position.set(hx, 0.35, 0.12);
      horn.rotation.z = i === 0 ? 0.45 : -0.45;
      headPivot.add(horn);
    });

    // Ears
    [-0.36, 0.36].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.14), spotMat);
      ear.position.set(ex, 0.18, 0.1);
      ear.rotation.z = i === 0 ? 0.22 : -0.22;
      headPivot.add(ear);
    });

    // Eyes
    [-0.16, 0.16].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), eyeMat);
      eye.position.set(ex, 0.08, 0.51);
      headPivot.add(eye);
    });
    bodyPivot.add(headPivot);

    // Swishing tail
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 1.02, -0.75);
    const tailRope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.56, 5), whiteMat);
    tailRope.position.set(0, -0.26, -0.06);
    tailRope.rotation.x = 0.2;
    tailPivot.add(tailRope);
    const tailTuft = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 5), spotMat);
    tailTuft.position.set(0, -0.54, -0.12);
    tailTuft.rotation.x = Math.PI + 0.2;
    tailPivot.add(tailTuft);
    bodyPivot.add(tailPivot);

    // 4 legs + dark hooves
    [
      [-0.27, 0.48],
      [0.27, 0.48],
      [-0.27, -0.48],
      [0.27, -0.48],
    ].forEach(([lx, lz]) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(lx, 0.52, lz);
      const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.16), whiteMat);
      legMesh.position.y = -0.25;
      legMesh.castShadow = true;
      legGroup.add(legMesh);
      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.17), spotMat);
      hoof.position.y = -0.46;
      legGroup.add(hoof);
      group.add(legGroup);
      legs.push(legGroup);
    });

    hitRadius = 0.95;
    hitHeight = 1.65;
    badgeHeight = 2.05;
    shadowRadius = 0.85;
  }

  // Ground contact shadow
  addContactShadow(group, textures, shadowRadius, shadowRadius * 1.15, 0.34);

  // Ready glowing ground ring
  const readyRing = new THREE.Mesh(
    new THREE.RingGeometry(shadowRadius * 0.92, shadowRadius * 1.12, 20),
    new THREE.MeshBasicMaterial({
      color: 0xffd54f,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  readyRing.rotation.x = -Math.PI / 2;
  readyRing.position.y = 0.06;
  readyRing.visible = false;
  group.add(readyRing);

  // Floating 3D status badge sprite (hungry / ready)
  const badgeMat = new THREE.SpriteMaterial({
    map: badgeTextures.hungry,
    transparent: true,
    depthTest: true,
  });
  const badgeSprite = new THREE.Sprite(badgeMat);
  badgeSprite.position.set(0, badgeHeight, 0);
  badgeSprite.scale.set(0.86, 0.86, 1);
  badgeSprite.visible = false;
  group.add(badgeSprite);

  // Invisible simplified raycast hit cylinder for effortless mobile tapping
  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(hitRadius, hitRadius, hitHeight, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.y = hitHeight / 2;
  group.add(hitMesh);

  return {
    group,
    bodyPivot,
    headPivot,
    tailPivot,
    legs,
    beePivots,
    isStationary,
    hitMesh,
    badgeSprite,
    readyRing,
    badgeHeight,
  };
}

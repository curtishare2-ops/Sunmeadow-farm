import * as THREE from 'three';
import {
  FARMHOUSE_POS,
  getRoofHex,
  getSidingHex,
  getTrimHex,
} from '../game/house';
import { SeasonTheme } from '../game/seasons';
import { HouseConfig } from '../game/types';

export interface BuiltFarmhouse {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  swingPivot?: THREE.Group;
  vanePivot?: THREE.Group;
  lampMaterials: THREE.MeshStandardMaterial[];
  windowMaterials: THREE.MeshStandardMaterial[];
  lightBulbs: Array<{ mat: THREE.MeshStandardMaterial; phase: number }>;
}

export function buildFarmhouse(
  config: HouseConfig,
  season: SeasonTheme,
  isNight: boolean,
): BuiltFarmhouse {
  const group = new THREE.Group();
  group.position.set(FARMHOUSE_POS.x, 0, FARMHOUSE_POS.z);

  const tier = config.tier;
  const sidingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(getSidingHex(config.sidingColor)),
    roughness: 0.78,
    flatShading: true,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(getRoofHex(config.roofColor)),
    roughness: 0.85,
    flatShading: true,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(getTrimHex(config.trimColor)),
    roughness: 0.65,
  });
  const foundationMat = new THREE.MeshStandardMaterial({
    color: 0x7a7874,
    roughness: 0.92,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x5c3621,
    roughness: 0.8,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    roughness: 0.9,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe3b43f,
    metalness: 0.82,
    roughness: 0.25,
  });

  const windowMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0xffd275 : 0x9cd2eb,
    emissive: isNight ? 0xffaa33 : 0x1a384a,
    emissiveIntensity: isNight ? 1.1 : 0.15,
    roughness: 0.2,
  });
  const windowMaterials: THREE.MeshStandardMaterial[] = [windowMat];
  const lampMaterials: THREE.MeshStandardMaterial[] = [];
  const lightBulbs: Array<{ mat: THREE.MeshStandardMaterial; phase: number }> = [];

  // Base dimensions grow impressively per tier
  const mainW = tier === 1 ? 6.4 : tier === 2 ? 8.0 : tier === 3 ? 8.8 : tier === 4 ? 9.4 : 11.4;
  const mainH = tier <= 2 ? 3.5 : tier === 3 ? 5.2 : tier === 4 ? 5.8 : 6.2;
  const mainD = tier <= 2 ? 5.2 : tier === 3 ? 5.8 : 6.2;

  // Stone foundation
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(mainW + 0.5, 0.45, mainD + 0.5),
    foundationMat,
  );
  base.position.y = 0.225;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  // Main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(mainW, mainH, mainD), sidingMat);
  body.position.y = 0.45 + mainH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Corner trim boards
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, mainH + 0.06, 0.24),
        trimMat,
      );
      trim.position.set(sx * (mainW / 2), 0.45 + mainH / 2, sz * (mainD / 2));
      group.add(trim);
    }
  }

  // Main gabled roof (pyramid/prism look)
  const roofH = tier <= 2 ? 2.6 : 3.2;
  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, mainW * 0.62, mainD + 0.9, 4),
    roofMat,
  );
  roof.rotation.z = Math.PI / 2;
  roof.rotation.y = Math.PI / 2;
  roof.scale.set(1, 1, roofH / (mainW * 0.5));
  const roofBox = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(mainW, mainD) * 0.66, roofH, 4),
    roofMat,
  );
  roofBox.rotation.y = Math.PI / 4;
  roofBox.scale.set(mainW / Math.max(mainW, mainD) * 1.12, 1, (mainD / Math.max(mainW, mainD)) * 1.12);
  roofBox.position.y = 0.45 + mainH + roofH / 2 - 0.1;
  roofBox.castShadow = true;
  roofBox.receiveShadow = true;
  group.add(roofBox);
  void roof;

  if (season.roofSnow) {
    const snowCap = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(mainW, mainD) * 0.61, roofH * 0.62, 4),
      snowMat,
    );
    snowCap.rotation.y = Math.PI / 4;
    snowCap.scale.set(mainW / Math.max(mainW, mainD) * 1.1, 1, (mainD / Math.max(mainW, mainD)) * 1.1);
    snowCap.position.y = 0.45 + mainH + roofH * 0.66;
    group.add(snowCap);
  }

  // Brick Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 2.2, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x9c4632, roughness: 0.9 }),
  );
  chimney.position.set(mainW * 0.28, 0.45 + mainH + roofH * 0.55, -mainD * 0.22);
  chimney.castShadow = true;
  group.add(chimney);

  // Front Door + Trim
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.35, 0.2), trimMat);
  doorFrame.position.set(0, 1.62, mainD / 2 + 0.04);
  group.add(doorFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.15, 0.24), doorMat);
  door.position.set(0, 1.52, mainD / 2 + 0.08);
  group.add(door);

  // Helper to place framed windows
  const addWindow = (wx: number, wy: number, wz: number, addBox = false) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 0.14), trimMat);
    frame.position.set(wx, wy, wz);
    group.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.18), windowMat);
    glass.position.set(wx, wy, wz + 0.02);
    group.add(glass);

    if (addBox) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.26, 0.34),
        new THREE.MeshStandardMaterial({ color: 0x70482b, roughness: 0.9 }),
      );
      box.position.set(wx, wy - 0.68, wz + 0.22);
      group.add(box);
      const colors = [0xe85a70, 0xf2c544, 0xd46ae8];
      for (let i = -1; i <= 1; i += 1) {
        const bloom = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.14, 0),
          new THREE.MeshStandardMaterial({ color: colors[i + 1], roughness: 0.7 }),
        );
        bloom.position.set(wx + i * 0.34, wy - 0.48, wz + 0.22);
        group.add(bloom);
      }
    }
  };

  const hasBoxes = config.addons.includes('window_boxes');
  addWindow(-mainW * 0.28, 2.25, mainD / 2 + 0.05, hasBoxes);
  addWindow(mainW * 0.28, 2.25, mainD / 2 + 0.05, hasBoxes);

  if (tier >= 3) {
    // Second-story windows
    addWindow(-mainW * 0.28, 4.35, mainD / 2 + 0.05, false);
    addWindow(0, 4.35, mainD / 2 + 0.05, false);
    addWindow(mainW * 0.28, 4.35, mainD / 2 + 0.05, false);
  }

  // Tier 2+: Covered Front Porch
  if (tier >= 2) {
    const porchW = tier >= 3 ? mainW + 1.2 : 4.2;
    const porchD = tier >= 3 ? 2.4 : 1.8;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(porchW, 0.36, porchD),
      new THREE.MeshStandardMaterial({ color: 0x9c724c, roughness: 0.88 }),
    );
    deck.position.set(0, 0.18, mainD / 2 + porchD / 2);
    deck.receiveShadow = true;
    deck.castShadow = true;
    group.add(deck);

    const porchRoof = new THREE.Mesh(
      new THREE.BoxGeometry(porchW + 0.3, 0.22, porchD + 0.3),
      roofMat,
    );
    porchRoof.position.set(0, 3.05, mainD / 2 + porchD / 2);
    porchRoof.rotation.x = 0.08;
    porchRoof.castShadow = true;
    group.add(porchRoof);

    const colCount = tier >= 3 ? 4 : 2;
    for (let i = 0; i < colCount; i += 1) {
      const t = i / (colCount - 1) - 0.5;
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.75, 0.24), trimMat);
      col.position.set(t * (porchW - 0.6), 1.65, mainD / 2 + porchD - 0.2);
      col.castShadow = true;
      group.add(col);
    }

    // Porch steps
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.2, 0.6),
      foundationMat,
    );
    step.position.set(0, 0.1, mainD / 2 + porchD + 0.28);
    group.add(step);
  }

  // Tier 4+: Grand Victorian Turret on left corner
  if (tier >= 4) {
    const turret = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.55, mainH + 1.8, 8),
      sidingMat,
    );
    turret.position.set(-mainW / 2 - 0.25, 0.45 + (mainH + 1.8) / 2, mainD / 2 - 0.4);
    turret.castShadow = true;
    group.add(turret);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.2, 8), roofMat);
    spire.position.set(-mainW / 2 - 0.25, 0.45 + mainH + 3.2, mainD / 2 - 0.4);
    spire.castShadow = true;
    group.add(spire);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), goldMat);
    finial.position.set(-mainW / 2 - 0.25, 0.45 + mainH + 4.9, mainD / 2 - 0.4);
    group.add(finial);
  }

  // Tier 5: Symmetrical Estate Side Wings + Gilded Cupola
  if (tier >= 5) {
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.0, 4.4), sidingMat);
      wing.position.set(sx * (mainW / 2 + 1.5), 2.4, -0.3);
      wing.castShadow = true;
      wing.receiveShadow = true;
      group.add(wing);

      const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.8, 4), roofMat);
      wingRoof.rotation.y = Math.PI / 4;
      wingRoof.position.set(sx * (mainW / 2 + 1.5), 5.2, -0.3);
      wingRoof.castShadow = true;
      group.add(wingRoof);
    }

    const cupolaBase = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.8), trimMat);
    cupolaBase.position.set(0, 0.45 + mainH + roofH + 0.1, 0);
    group.add(cupolaBase);
    const cupolaDome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), goldMat);
    cupolaDome.scale.set(1, 0.72, 1);
    cupolaDome.position.set(0, 0.45 + mainH + roofH + 1.0, 0);
    group.add(cupolaDome);
  }

  // Add-on: Porch Swing
  let swingPivot: THREE.Group | undefined;
  if (config.addons.includes('porch_swing')) {
    swingPivot = new THREE.Group();
    swingPivot.position.set(-mainW * 0.26, 2.75, mainD / 2 + (tier >= 2 ? 1.15 : 1.0));
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x5c4732 });
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.12, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x8d5b34 }),
    );
    seat.position.y = -1.65;
    swingPivot.add(seat);
    for (const sx of [-0.58, 0.58]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.65, 5), ropeMat);
      rope.position.set(sx, -0.82, 0);
      swingPivot.add(rope);
    }
    group.add(swingPivot);
  }

  // Add-on: Copper Weathervane
  let vanePivot: THREE.Group | undefined;
  if (config.addons.includes('weathervane')) {
    const vaneY = 0.45 + mainH + roofH + (tier >= 5 ? 1.85 : 0.25);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.25, 6), goldMat);
    mast.position.set(0, vaneY + 0.4, 0);
    group.add(mast);

    vanePivot = new THREE.Group();
    vanePivot.position.set(0, vaneY + 1.05, 0);
    const arrow = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.08), goldMat);
    vanePivot.add(arrow);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 4), goldMat);
    tip.rotation.z = -Math.PI / 2;
    tip.position.x = 0.82;
    vanePivot.add(tip);
    group.add(vanePivot);
  }

  // Add-on: Driveway Lamp Posts
  if (config.addons.includes('driveway_lamps')) {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2f3338, metalness: 0.6, roughness: 0.4 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xffe49c,
      emissive: 0xffb338,
      emissiveIntensity: isNight ? 1.6 : 0.35,
      roughness: 0.2,
    });
    lampMaterials.push(lampMat);
    const lz = mainD / 2 + (tier >= 2 ? 3.2 : 2.1);
    for (const sx of [-2.3, 2.3]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.4, 8), poleMat);
      pole.position.set(sx, 1.2, lz);
      pole.castShadow = true;
      group.add(pole);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), lampMat);
      globe.position.set(sx, 2.52, lz);
      group.add(globe);
    }
  }

  // Seasonal string lights across the eaves!
  if (season.stringLights) {
    const palette =
      season.stringLights === 'christmas'
        ? [0xe83b3b, 0x3bc25a, 0xffd24a, 0x4ca6ff]
        : season.stringLights === 'halloween'
          ? [0xff7b22, 0xa84be8, 0xffd24a]
          : [0xff9a2e, 0xffd24a, 0xd45b28];
    const bulbCount = 11;
    for (let i = 0; i < bulbCount; i += 1) {
      const t = i / (bulbCount - 1) - 0.5;
      const color = palette[i % palette.length];
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.95,
        roughness: 0.25,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), mat);
      bulb.position.set(
        t * (mainW - 0.4),
        0.45 + mainH - 0.12 - Math.cos(t * Math.PI) * 0.25,
        mainD / 2 + 0.18,
      );
      group.add(bulb);
      lightBulbs.push({ mat, phase: i * 0.8 });
    }
  }

  // Click hitbox to open "My Farmhouse" modal
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(mainW + (tier >= 5 ? 6.0 : 1.5), mainH + roofH + 1.0, mainD + 3.0),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.set(0, (mainH + roofH) / 2, 0.8);
  hitMesh.userData = { isFarmhouse: true };
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    swingPivot,
    vanePivot,
    lampMaterials,
    windowMaterials,
    lightBulbs,
  };
}

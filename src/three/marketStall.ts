import * as THREE from 'three';
import { addContactShadow } from './models';
import { ProceduralTextureSet } from './textures';

export interface MarketStallRig {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  goodsSlots: THREE.Group[];
  setState: (listingCount: number, hasPendingEarnings: boolean, isVisiting: boolean) => void;
  dispose: () => void;
}

function makeSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5c3c22';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#d9b57e';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 56);
  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MARKET', 128, 34);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeStallBadgeTexture(kind: 'earnings' | 'sale'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  const grad = ctx.createRadialGradient(64, 56, 16, 64, 56, 56);
  if (kind === 'earnings') {
    grad.addColorStop(0, 'rgba(255, 224, 96, 0.95)');
    grad.addColorStop(0.65, 'rgba(242, 178, 36, 0.4)');
    grad.addColorStop(1, 'rgba(242, 178, 36, 0)');
  } else {
    grad.addColorStop(0, 'rgba(130, 220, 130, 0.85)');
    grad.addColorStop(0.65, 'rgba(72, 168, 72, 0.3)');
    grad.addColorStop(1, 'rgba(72, 168, 72, 0)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.beginPath();
  ctx.arc(64, 56, 36, 0, Math.PI * 2);
  ctx.fillStyle = kind === 'earnings' ? '#ffeb9e' : '#e7f8e4';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = kind === 'earnings' ? '#cf8812' : '#3a8244';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(52, 88);
  ctx.lineTo(64, 108);
  ctx.lineTo(76, 88);
  ctx.closePath();
  ctx.fillStyle = kind === 'earnings' ? '#cf8812' : '#3a8244';
  ctx.fill();

  if (kind === 'earnings') {
    // Crisp golden coin glyph
    ctx.beginPath();
    ctx.arc(64, 56, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#f2bd2e';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#946208';
    ctx.stroke();
    ctx.fillStyle = '#734b04';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 64, 57);
  } else {
    // Shopping basket / tag icon
    ctx.fillStyle = '#3f8c4a';
    ctx.beginPath();
    ctx.roundRect(45, 48, 38, 26, 6);
    ctx.fill();
    ctx.strokeStyle = '#255c2d';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(64, 48, 11, Math.PI, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildRoadsideMarketStall(textures: ProceduralTextureSet): MarketStallRig {
  const group = new THREE.Group();
  addContactShadow(group, textures, 2.0, 1.4, 0.36);

  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    color: 0xffffff,
    roughness: 0.85,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x694526, roughness: 0.88 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff7e6, roughness: 0.8 });
  const stripeRedMat = new THREE.MeshStandardMaterial({ color: 0xc94236, roughness: 0.72 });

  // Stone base pad
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.1, 2.0),
    new THREE.MeshStandardMaterial({ map: textures.dirtPath, color: 0xc9b89c, roughness: 0.94 }),
  );
  pad.position.y = 0.05;
  pad.receiveShadow = true;
  group.add(pad);

  // Wooden counter front
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.92, 1.2), woodMat);
  counter.position.set(0, 0.56, 0);
  counter.castShadow = true;
  counter.receiveShadow = true;
  group.add(counter);

  // Countertop lip
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.12, 1.38), darkWoodMat);
  top.position.set(0, 1.06, 0.04);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  // 4 Corner support posts
  [
    [-1.32, -0.5],
    [1.32, -0.5],
    [-1.32, 0.5],
    [1.32, 0.5],
  ].forEach(([px, pz]) => {
    const h = pz < 0 ? 2.55 : 2.25;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, h, 0.15), darkWoodMat);
    post.position.set(px, 0.1 + h / 2, pz);
    post.castShadow = true;
    group.add(post);
  });

  // Back wooden panel
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.0, 0.08), woodMat);
  backPanel.position.set(0, 1.55, -0.52);
  group.add(backPanel);

  // Striped red-and-cream sloped awning
  for (let i = 0; i < 6; i += 1) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.12, 1.85),
      i % 2 === 0 ? stripeRedMat : creamMat,
    );
    stripe.position.set(-1.35 + i * 0.54, 2.58, 0.12);
    stripe.rotation.x = 0.24;
    stripe.castShadow = true;
    group.add(stripe);
  }

  // Painted "MARKET" chalkboard sign mounted above awning front
  const signTex = makeSignTexture();
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.72 });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.44, 0.1), signMat);
  signBoard.position.set(0, 2.95, 0.55);
  signBoard.castShadow = true;
  group.add(signBoard);

  // 4 Crate slots representing active market listings
  const goodsSlots: THREE.Group[] = [];
  const goodColors = [0xf2c94c, 0xde454b, 0x8cc959, 0x62aee0];
  for (let i = 0; i < 4; i += 1) {
    const slot = new THREE.Group();
    slot.position.set(-1.02 + i * 0.68, 1.12, 0.08);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.48), woodMat);
    crate.position.y = 0.11;
    crate.castShadow = true;
    slot.add(crate);

    // Cute miniature goods inside crate
    const itemMat = new THREE.MeshStandardMaterial({ color: goodColors[i], roughness: 0.65 });
    for (let g = 0; g < 3; g += 1) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), itemMat);
      puff.position.set(-0.12 + g * 0.12, 0.28 + (g % 2) * 0.04, (g === 1 ? -0.06 : 0.06));
      slot.add(puff);
    }
    slot.visible = false;
    group.add(slot);
    goodsSlots.push(slot);
  }

  // Floating status badge (earnings coin or shop sale bag)
  const earningsTex = makeStallBadgeTexture('earnings');
  const saleTex = makeStallBadgeTexture('sale');
  const badgeMat = new THREE.SpriteMaterial({
    map: earningsTex,
    transparent: true,
    depthTest: false,
  });
  const badgeSprite = new THREE.Sprite(badgeMat);
  badgeSprite.position.set(0, 3.85, 0.2);
  badgeSprite.scale.set(1.15, 1.15, 1);
  badgeSprite.visible = false;
  group.add(badgeSprite);

  // Generous invisible hitbox for crisp raycasting
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 3.2, 2.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.set(0, 1.6, 0.05);
  hitMesh.userData = { marketStall: true };
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    badgeSprite,
    goodsSlots,
    setState: (listingCount: number, hasPendingEarnings: boolean, isVisiting: boolean) => {
      for (let i = 0; i < goodsSlots.length; i += 1) {
        goodsSlots[i].visible = i < listingCount;
      }
      if (!isVisiting && hasPendingEarnings) {
        badgeMat.map = earningsTex;
        badgeMat.needsUpdate = true;
        badgeSprite.visible = true;
      } else if (isVisiting && listingCount > 0) {
        badgeMat.map = saleTex;
        badgeMat.needsUpdate = true;
        badgeSprite.visible = true;
      } else {
        badgeSprite.visible = false;
      }
    },
    dispose: () => {
      signTex.dispose();
      earningsTex.dispose();
      saleTex.dispose();
    },
  };
}

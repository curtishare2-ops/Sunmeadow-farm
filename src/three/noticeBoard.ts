import * as THREE from 'three';
import { addContactShadow } from './models';
import { ProceduralTextureSet } from './textures';

export interface NoticeBoardRig {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  setClaimableCount: (count: number) => void;
  dispose: () => void;
}

function createHeaderSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4e311c';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#d4aa62';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 56);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ORDERS', 128, 34);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBadgeTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  // Outer golden glow ring
  ctx.fillStyle = 'rgba(245, 191, 56, 0.35)';
  ctx.beginPath();
  ctx.arc(64, 64, 56, 0, Math.PI * 2);
  ctx.fill();

  // Badge circle
  ctx.fillStyle = '#d98a16';
  ctx.beginPath();
  ctx.arc(64, 64, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#fff9e6';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 67);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildNoticeBoard(textures: ProceduralTextureSet): NoticeBoardRig {
  const group = new THREE.Group();

  const postMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    color: 0xb68652,
    roughness: 0.85,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofShingle,
    color: 0xc97b4c,
    roughness: 0.88,
  });
  const corkMat = new THREE.MeshStandardMaterial({ color: 0xb88958, roughness: 0.96 });
  const signTex = createHeaderSignTexture();
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 });
  const badgeTex = createBadgeTexture('!');

  // Two sturdy timber posts
  const postGeo = new THREE.BoxGeometry(0.22, 2.35, 0.22);
  [-0.95, 0.95].forEach((px) => {
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(px, 1.18, 0);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);
  });

  // Wooden board frame & cork backing
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.38, 0.16), postMat);
  frame.position.set(0, 1.56, 0);
  frame.castShadow = true;
  frame.receiveShadow = true;
  group.add(frame);

  const cork = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.12, 0.19), corkMat);
  cork.position.set(0, 1.56, 0);
  group.add(cork);

  // Pinned parchment flyers
  const paperSpecs = [
    { x: -0.58, y: 1.66, r: -0.09, c: 0xfff8e2, pin: 0xd13d32 },
    { x: 0.02, y: 1.58, r: 0.05, c: 0xfdf1d2, pin: 0x2f75b5 },
    { x: 0.58, y: 1.68, r: 0.11, c: 0xf8f3e4, pin: 0x3b8c47 },
    { x: -0.34, y: 1.24, r: 0.04, c: 0xffecc4, pin: 0xd9921e },
    { x: 0.42, y: 1.26, r: -0.08, c: 0xfffaf0, pin: 0xc24942 },
  ];
  paperSpecs.forEach((p) => {
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.48, 0.02),
      new THREE.MeshStandardMaterial({ color: p.c, roughness: 0.92 }),
    );
    sheet.position.set(p.x, p.y, 0.11);
    sheet.rotation.z = p.r;
    group.add(sheet);

    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshStandardMaterial({ color: p.pin, roughness: 0.4 }),
    );
    pin.position.set(p.x, p.y + 0.18, 0.135);
    group.add(pin);
  });

  // Painted header plaque
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.36, 0.14), signMat);
  plaque.position.set(0, 2.38, 0.08);
  plaque.castShadow = true;
  group.add(plaque);

  // Small pitched shingle roof shelter
  const leftSlope = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 0.72), roofMat);
  leftSlope.position.set(0, 2.66, 0.24);
  leftSlope.rotation.x = 0.45;
  leftSlope.castShadow = true;
  group.add(leftSlope);

  const rightSlope = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 0.72), roofMat);
  rightSlope.position.set(0, 2.66, -0.24);
  rightSlope.rotation.x = -0.45;
  rightSlope.castShadow = true;
  group.add(rightSlope);

  // Floating pulsing badge sprite when orders or quests are ready to claim
  const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
  const badgeSprite = new THREE.Sprite(badgeMat);
  badgeSprite.position.set(0, 3.55, 0);
  badgeSprite.scale.set(0.95, 0.95, 1);
  badgeSprite.visible = false;
  badgeSprite.renderOrder = 25;
  group.add(badgeSprite);

  // Raycast hit box
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 2.95, 1.3),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.set(0, 1.48, 0);
  hitMesh.userData.isNoticeBoard = true;
  group.add(hitMesh);

  addContactShadow(group, textures, 1.55, 0.85, 0.28);

  const disposables: Array<{ dispose: () => void }> = [signTex, badgeTex, badgeMat];

  return {
    group,
    hitMesh,
    badgeSprite,
    setClaimableCount(count: number) {
      badgeSprite.visible = count > 0;
    },
    dispose() {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      disposables.forEach((d) => d.dispose());
    },
  };
}

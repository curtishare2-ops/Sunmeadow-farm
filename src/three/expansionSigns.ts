import * as THREE from 'three';
import { ExpansionQuadrant } from '../game/expansion';

export interface ExpansionSignRig {
  quadrantId: string;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  dispose: () => void;
}

function createForSaleTexture(label: string, coinCost: number, requiredLevel: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  // Parchment board
  ctx.fillStyle = '#fff5dc';
  ctx.fillRect(0, 0, 256, 160);

  // Wooden border
  ctx.strokeStyle = '#6e4526';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 150);

  // Red banner header
  ctx.fillStyle = '#b93f32';
  ctx.fillRect(14, 14, 228, 46);
  ctx.fillStyle = '#fffdf5';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FOR SALE', 128, 38);

  // Quadrant label + cost
  ctx.fillStyle = '#3a2819';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(label.split(' ')[0], 128, 86);

  ctx.fillStyle = '#996008';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(`${coinCost.toLocaleString()}c`, 128, 122);

  ctx.fillStyle = '#5e7a34';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`Lv.${requiredLevel}+`, 216, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildExpansionSign(quadrant: ExpansionQuadrant): ExpansionSignRig {
  const group = new THREE.Group();

  const postMat = new THREE.MeshStandardMaterial({ color: 0x794d2c, roughness: 0.88 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x5c391f, roughness: 0.9 });
  const signTex = createForSaleTexture(quadrant.label, quadrant.coinCost, quadrant.requiredLevel);
  const frontMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 });

  // Vertical wooden post
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.05, 0.18), postMat);
  post.position.set(0, 1.02, 0);
  post.castShadow = true;
  group.add(post);

  // Crossbar arm
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.14), trimMat);
  arm.position.set(0, 1.98, 0);
  arm.castShadow = true;
  group.add(arm);

  // Hanging sign board (readable front + back)
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 1.02, 0.12),
    [trimMat, trimMat, trimMat, trimMat, frontMat, frontMat],
  );
  board.position.set(0, 1.38, 0.1);
  board.castShadow = true;
  group.add(board);

  // Invisible hit box for crisp tapping
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.35, 1.1),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.set(0, 1.15, 0);
  hitMesh.userData.quadrantId = quadrant.id;
  group.add(hitMesh);

  return {
    quadrantId: quadrant.id,
    group,
    hitMesh,
    dispose() {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      signTex.dispose();
    },
  };
}

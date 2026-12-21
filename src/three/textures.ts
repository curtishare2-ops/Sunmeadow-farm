import * as THREE from 'three';

export interface ProceduralTextureSet {
  grass: THREE.CanvasTexture;
  dirtPath: THREE.CanvasTexture;
  plowedSoil: THREE.CanvasTexture;
  wateredSoil: THREE.CanvasTexture;
  barnSiding: THREE.CanvasTexture;
  siloMetal: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  roofShingle: THREE.CanvasTexture;
  pondCaustics: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  skyGradient: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createGrassTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#7bb84e';
  ctx.fillRect(0, 0, 256, 256);

  // Soft sunlit meadow patches
  for (let i = 0; i < 42; i += 1) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const r = 18 + (i % 4) * 10;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(148, 204, 82, 0.35)' : 'rgba(92, 152, 58, 0.28)');
    grad.addColorStop(1, 'rgba(123, 184, 78, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Subtle stylized grass tufts
  for (let i = 0; i < 240; i += 1) {
    const x = (i * 97 + 13) % 256;
    const y = (i * 53 + 29) % 256;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(166, 218, 98, 0.55)' : 'rgba(84, 140, 50, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (i % 2 === 0 ? 2 : -2), y - 6 - (i % 5));
    ctx.stroke();
  }

  return configureTexture(canvas, 14, 14, true, anisotropy);
}

function createDirtPathTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#cfa97a';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 160; i += 1) {
    const x = (i * 83) % 256;
    const y = (i * 47) % 256;
    const rx = 4 + (i % 7);
    const ry = 3 + (i % 5);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 142, 96, 0.42)' : 'rgba(222, 192, 146, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 6) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 80; i += 1) {
    const x = (i * 113 + 7) % 256;
    const y = (i * 61 + 19) % 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(138, 108, 76, 0.45)' : 'rgba(235, 214, 178, 0.4)';
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(canvas, 3, 1, true, anisotropy);
}

function createSoilTexture(isWet: boolean, anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = isWet ? '#472c1b' : '#7a5130';
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal plowed furrows
  const rows = 6;
  const rowH = 256 / rows;
  for (let i = 0; i < rows; i += 1) {
    const y = i * rowH;
    const grad = ctx.createLinearGradient(0, y, 0, y + rowH);
    if (isWet) {
      grad.addColorStop(0, '#2c190e');
      grad.addColorStop(0.28, '#543520');
      grad.addColorStop(0.55, '#603d26');
      grad.addColorStop(0.85, '#3b2314');
      grad.addColorStop(1, '#2a180d');
    } else {
      grad.addColorStop(0, '#5a3920');
      grad.addColorStop(0.3, '#8f613b');
      grad.addColorStop(0.58, '#9b6a42');
      grad.addColorStop(0.85, '#6d472a');
      grad.addColorStop(1, '#54351d');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 256, rowH);
  }

  // Soil clod speckles
  for (let i = 0; i < 240; i += 1) {
    const x = (i * 67 + 11) % 256;
    const y = (i * 109 + 17) % 256;
    ctx.fillStyle =
      i % 2 === 0
        ? isWet
          ? 'rgba(115, 76, 48, 0.35)'
          : 'rgba(176, 128, 86, 0.38)'
        : 'rgba(30, 16, 8, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(canvas, 1, 1, true, anisotropy);
}

function createBarnSidingTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b93b2f';
  ctx.fillRect(0, 0, 256, 256);

  const planks = 12;
  const w = 256 / planks;
  for (let i = 0; i < planks; i += 1) {
    const x = i * w;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(205, 76, 62, 0.24)' : 'rgba(145, 36, 28, 0.2)';
    ctx.fillRect(x, 0, w - 2, 256);
    ctx.fillStyle = 'rgba(84, 18, 14, 0.48)';
    ctx.fillRect(x + w - 2, 0, 2, 256);
  }
  return configureTexture(canvas, 2, 1, true, anisotropy);
}

function createSiloMetalTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#c8cfd6');
  grad.addColorStop(0.5, '#e6ebf0');
  grad.addColorStop(1, '#bcc5ce');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 22) {
    ctx.fillStyle = 'rgba(90, 102, 114, 0.28)';
    ctx.fillRect(0, y, 256, 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.fillRect(0, y + 3, 256, 2);
  }
  return configureTexture(canvas, 1, 2, true, anisotropy);
}

function createWoodPlankTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#9c6e44';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? 'rgba(176, 128, 82, 0.22)' : 'rgba(120, 82, 48, 0.22)';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = 'rgba(72, 46, 24, 0.45)';
    ctx.fillRect(0, y + 30, 256, 2);
  }
  return configureTexture(canvas, 1, 1, true, anisotropy);
}

function createRoofShingleTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#524b47';
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 12; row += 1) {
    const y = row * 22;
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 10; col += 1) {
      const x = col * 32 + offset;
      ctx.fillStyle = (row + col) % 3 === 0 ? '#5f5752' : '#4a433f';
      ctx.fillRect(x + 1, y + 1, 30, 20);
      ctx.fillStyle = 'rgba(20, 18, 16, 0.35)';
      ctx.fillRect(x, y + 20, 32, 2);
    }
  }
  return configureTexture(canvas, 2, 2, true, anisotropy);
}

function createPondCausticsTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#3ea8d1';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 28; i += 1) {
    const x = (i * 59) % 256;
    const y = (i * 97) % 256;
    const r = 18 + (i % 4) * 9;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, 'rgba(195, 244, 255, 0.55)');
    grad.addColorStop(0.65, 'rgba(92, 198, 232, 0.25)');
    grad.addColorStop(1, 'rgba(62, 168, 209, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 18; i += 1) {
    const x = (i * 89 + 20) % 256;
    const y = (i * 43 + 12) % 256;
    ctx.strokeStyle = 'rgba(235, 252, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 5) * 4, 4 + (i % 3), 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  return configureTexture(canvas, 2, 2, true, anisotropy);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(26, 46, 20, 0.42)');
  grad.addColorStop(0.55, 'rgba(26, 46, 20, 0.16)');
  grad.addColorStop(1, 'rgba(26, 46, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyGradientTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#4fa3e3');
  grad.addColorStop(0.35, '#86ccf2');
  grad.addColorStop(0.58, '#d4eefb');
  grad.addColorStop(0.74, '#f7f1de');
  grad.addColorStop(1, '#dcebc8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextureSet {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const grass = createGrassTexture(anisotropy);
  const dirtPath = createDirtPathTexture(anisotropy);
  const plowedSoil = createSoilTexture(false, anisotropy);
  const wateredSoil = createSoilTexture(true, anisotropy);
  const barnSiding = createBarnSidingTexture(anisotropy);
  const siloMetal = createSiloMetalTexture(anisotropy);
  const woodPlank = createWoodPlankTexture(anisotropy);
  const roofShingle = createRoofShingleTexture(anisotropy);
  const pondCaustics = createPondCausticsTexture(anisotropy);
  const contactShadow = createContactShadowTexture();
  const skyGradient = createSkyGradientTexture();

  return {
    grass,
    dirtPath,
    plowedSoil,
    wateredSoil,
    barnSiding,
    siloMetal,
    woodPlank,
    roofShingle,
    pondCaustics,
    contactShadow,
    skyGradient,
    dispose: () => {
      grass.dispose();
      dirtPath.dispose();
      plowedSoil.dispose();
      wateredSoil.dispose();
      barnSiding.dispose();
      siloMetal.dispose();
      woodPlank.dispose();
      roofShingle.dispose();
      pondCaustics.dispose();
      contactShadow.dispose();
      skyGradient.dispose();
    },
  };
}

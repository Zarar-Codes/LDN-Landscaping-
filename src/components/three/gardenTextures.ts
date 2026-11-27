import * as THREE from 'three';

export type PavingOption = 'porcelain' | 'natural-stone' | 'brick' | 'cobblestone';
export type DeckingOption = 'timber' | 'composite';
export type FencingOption = 'timber' | 'composite' | 'wrought-iron';
export type LawnOption = 'natural' | 'artificial';

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export interface MaterialTexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughness: number;
  bumpScale: number;
}

export function createPavingTextures(
  option: PavingOption,
  maxAnisotropy: number,
): MaterialTexturePair {
  const size = 512;
  const [cCanvas, ctx] = createCanvas(size);
  const [bCanvas, bctx] = createCanvas(size);

  if (option === 'porcelain') {
    // Large-format pale limestone-grey porcelain slabs
    ctx.fillStyle = '#CFCBC1';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#D8D8D8';
    bctx.fillRect(0, 0, size, size);

    const cols = 2;
    const rows = 2;
    const w = size / cols;
    const h = size / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shade = 212 + ((r * 7 + c * 11) % 10) - 5;
        ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 9})`;
        ctx.fillRect(c * w + 3, r * h + 3, w - 6, h - 6);

        // Subtle mineral veining
        ctx.strokeStyle = 'rgba(130, 126, 118, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(c * w + 12, r * h + 30 + c * 40);
        ctx.bezierCurveTo(
          c * w + w * 0.4,
          r * h + h * 0.25,
          c * w + w * 0.7,
          r * h + h * 0.65,
          c * w + w - 12,
          r * h + h - 24,
        );
        ctx.stroke();

        bctx.fillStyle = '#EAEAEA';
        bctx.fillRect(c * w + 3, r * h + 3, w - 6, h - 6);
      }
    }
    // Crisp grout lines
    ctx.strokeStyle = '#9E9A90';
    ctx.lineWidth = 5;
    bctx.strokeStyle = '#404040';
    bctx.lineWidth = 6;
    for (let i = 0; i <= cols; i++) {
      ctx.beginPath();
      ctx.moveTo(i * w, 0);
      ctx.lineTo(i * w, size);
      ctx.stroke();
      bctx.beginPath();
      bctx.moveTo(i * w, 0);
      bctx.lineTo(i * w, size);
      bctx.stroke();
    }
    for (let i = 0; i <= rows; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * h);
      ctx.lineTo(size, i * h);
      ctx.stroke();
      bctx.beginPath();
      bctx.moveTo(0, i * h);
      bctx.lineTo(size, i * h);
      bctx.stroke();
    }

    return {
      map: finalizeTexture(cCanvas, 3, 2, true, maxAnisotropy),
      bumpMap: finalizeTexture(bCanvas, 3, 2, false, maxAnisotropy),
      roughness: 0.52,
      bumpScale: 0.015,
    };
  }

  if (option === 'natural-stone') {
    // Warm British sandstone slabs with organic riven variation
    ctx.fillStyle = '#A09582';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#454545';
    bctx.fillRect(0, 0, size, size);

    const blocks = [
      [0, 0, 260, 256],
      [260, 0, 252, 170],
      [260, 170, 252, 342],
      [0, 256, 260, 256],
    ];
    const tones = ['#CBBBA0', '#C2B194', '#D4C5AA', '#BAA88A'];
    blocks.forEach(([x, y, w, h], idx) => {
      ctx.fillStyle = tones[idx % tones.length];
      ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
      bctx.fillStyle = '#DCDCDC';
      bctx.fillRect(x + 4, y + 4, w - 8, h - 8);

      // Riven stone grain speckles
      for (let i = 0; i < 160; i++) {
        const px = x + 6 + ((i * 73 + idx * 31) % Math.max(10, w - 12));
        const py = y + 6 + ((i * 41 + idx * 59) % Math.max(10, h - 12));
        ctx.fillStyle = i % 2 === 0 ? 'rgba(90,74,52,0.09)' : 'rgba(255,250,240,0.09)';
        ctx.fillRect(px, py, 8, 4);
        bctx.fillStyle = i % 2 === 0 ? 'rgba(110,110,110,0.22)' : 'rgba(245,245,245,0.22)';
        bctx.fillRect(px, py, 7, 3);
      }
    });

    return {
      map: finalizeTexture(cCanvas, 3, 2, true, maxAnisotropy),
      bumpMap: finalizeTexture(bCanvas, 3, 2, false, maxAnisotropy),
      roughness: 0.82,
      bumpScale: 0.032,
    };
  }

  if (option === 'brick') {
    // Stretcher-bond warm English clay brick paving
    ctx.fillStyle = '#8C857A';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, size, size);

    const rows = 8;
    const cols = 4;
    const rh = size / rows;
    const cw = size / cols;
    const palette = ['#9C5C47', '#8F503D', '#A76650', '#844A39', '#975A44'];

    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const y = r * rh;
        ctx.fillStyle = palette[(r * 5 + c + 10) % palette.length];
        ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
        bctx.fillStyle = '#DADADA';
        bctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      }
    }

    return {
      map: finalizeTexture(cCanvas, 3.2, 2.2, true, maxAnisotropy),
      bumpMap: finalizeTexture(bCanvas, 3.2, 2.2, false, maxAnisotropy),
      roughness: 0.88,
      bumpScale: 0.036,
    };
  }

  // Cobblestone setts
  ctx.fillStyle = '#6B6A67';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#2B2B2B';
  bctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 8;
  const cell = size / cols;
  const setts = ['#8A8883', '#7E7D78', '#96938C', '#747370', '#8F8B82'];
  for (let r = 0; r < rows; r++) {
    const shift = (r % 2) * (cell * 0.45);
    for (let c = -1; c <= cols; c++) {
      const x = c * cell + shift;
      const y = r * cell;
      ctx.fillStyle = setts[(r * 7 + c * 3 + 16) % setts.length];
      ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
      bctx.fillStyle = '#E4E4E4';
      bctx.fillRect(x + 5, y + 5, cell - 10, cell - 10);
    }
  }

  return {
    map: finalizeTexture(cCanvas, 3.5, 2.5, true, maxAnisotropy),
    bumpMap: finalizeTexture(bCanvas, 3.5, 2.5, false, maxAnisotropy),
    roughness: 0.86,
    bumpScale: 0.045,
  };
}

export function createDeckingTextures(
  option: DeckingOption,
  maxAnisotropy: number,
): MaterialTexturePair {
  const size = 512;
  const [cCanvas, ctx] = createCanvas(size);
  const [bCanvas, bctx] = createCanvas(size);

  const planks = 8;
  const pw = size / planks;

  if (option === 'timber') {
    ctx.fillStyle = '#3C2819';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#262626';
    bctx.fillRect(0, 0, size, size);

    const tones = ['#9B6E46', '#91653E', '#A5784F', '#885D38'];
    for (let i = 0; i < planks; i++) {
      const y = i * pw;
      ctx.fillStyle = tones[i % tones.length];
      ctx.fillRect(0, y + 3, size, pw - 6);
      bctx.fillStyle = '#DADADA';
      bctx.fillRect(0, y + 3, size, pw - 6);

      // Grooved wood grain lines
      for (let g = 0; g < 6; g++) {
        const gy = y + 8 + g * ((pw - 16) / 5);
        ctx.fillStyle = 'rgba(65, 40, 20, 0.16)';
        ctx.fillRect(0, gy, size, 2);
        bctx.fillStyle = '#8A8A8A';
        bctx.fillRect(0, gy, size, 2);
      }
    }

    return {
      map: finalizeTexture(cCanvas, 2, 2.5, true, maxAnisotropy),
      bumpMap: finalizeTexture(bCanvas, 2, 2.5, false, maxAnisotropy),
      roughness: 0.78,
      bumpScale: 0.028,
    };
  }

  // Contemporary charcoal-slate composite decking
  ctx.fillStyle = '#25282A';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, size, size);

  const compTones = ['#4E5356', '#4A4F52', '#53585B', '#484D50'];
  for (let i = 0; i < planks; i++) {
    const y = i * pw;
    ctx.fillStyle = compTones[i % compTones.length];
    ctx.fillRect(0, y + 2, size, pw - 4);
    bctx.fillStyle = '#DFDFDF';
    bctx.fillRect(0, y + 2, size, pw - 4);

    // Subtle brushed composite micro-ribs
    for (let g = 0; g < 8; g++) {
      const gy = y + 6 + g * ((pw - 12) / 7);
      ctx.fillStyle = 'rgba(20, 22, 24, 0.18)';
      ctx.fillRect(0, gy, size, 1.5);
      bctx.fillStyle = '#A0A0A0';
      bctx.fillRect(0, gy, size, 1.5);
    }
  }

  return {
    map: finalizeTexture(cCanvas, 2, 2.5, true, maxAnisotropy),
    bumpMap: finalizeTexture(bCanvas, 2, 2.5, false, maxAnisotropy),
    roughness: 0.62,
    bumpScale: 0.022,
  };
}

export function createLawnTextures(
  option: LawnOption,
  maxAnisotropy: number,
): MaterialTexturePair {
  const size = 512;
  const [cCanvas, ctx] = createCanvas(size);
  const [bCanvas, bctx] = createCanvas(size);

  if (option === 'natural') {
    // Mowed British natural lawn with subtle stripe variation
    ctx.fillStyle = '#4B7438';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, size, size);

    const stripeCount = 4;
    const sw = size / stripeCount;
    for (let s = 0; s < stripeCount; s++) {
      ctx.fillStyle = s % 2 === 0 ? 'rgba(98, 138, 68, 0.25)' : 'rgba(54, 88, 38, 0.2)';
      ctx.fillRect(s * sw, 0, sw, size);
    }

    for (let i = 0; i < 4500; i++) {
      const x = (i * 97) % size;
      const y = (i * 53 + Math.floor(i / 20) * 13) % size;
      const tone = i % 3 === 0 ? '#5D8742' : i % 3 === 1 ? '#3F652D' : '#6A934D';
      ctx.fillStyle = tone;
      ctx.fillRect(x, y, 2, 6);
      bctx.fillStyle = i % 2 === 0 ? '#C8C8C8' : '#585858';
      bctx.fillRect(x, y, 2, 5);
    }

    return {
      map: finalizeTexture(cCanvas, 3, 3, true, maxAnisotropy),
      bumpMap: finalizeTexture(bCanvas, 3, 3, false, maxAnisotropy),
      roughness: 0.92,
      bumpScale: 0.03,
    };
  }

  // Crisp uniform artificial turf
  ctx.fillStyle = '#3F763B';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#A0A0A0';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 5000; i++) {
    const x = (i * 71) % size;
    const y = (i * 37 + Math.floor(i / 17) * 11) % size;
    ctx.fillStyle = i % 4 === 0 ? '#4E8946' : i % 4 === 1 ? '#376833' : '#568B49';
    ctx.fillRect(x, y, 2, 3);
    bctx.fillStyle = i % 2 === 0 ? '#C0C0C0' : '#787878';
    bctx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(cCanvas, 4, 4, true, maxAnisotropy),
    bumpMap: finalizeTexture(bCanvas, 4, 4, false, maxAnisotropy),
    roughness: 0.85,
    bumpScale: 0.02,
  };
}

export function createFenceTextures(
  option: Exclude<FencingOption, 'wrought-iron'>,
  maxAnisotropy: number,
): MaterialTexturePair {
  const size = 512;
  const [cCanvas, ctx] = createCanvas(size);
  const [bCanvas, bctx] = createCanvas(size);

  const slats = 14;
  const sh = size / slats;

  if (option === 'timber') {
    ctx.fillStyle = '#362617';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#1E1E1E';
    bctx.fillRect(0, 0, size, size);

    const cedar = ['#B68657', '#AA7B4D', '#BD8D5D', '#A07246'];
    for (let i = 0; i < slats; i++) {
      const y = i * sh;
      ctx.fillStyle = cedar[i % cedar.length];
      ctx.fillRect(0, y + 3, size, sh - 6);
      bctx.fillStyle = '#E0E0E0';
      bctx.fillRect(0, y + 3, size, sh - 6);
    }

    return {
      map: finalizeTexture(cCanvas, 1.5, 1, true, maxAnisotropy),
      bumpMap: finalizeTexture(bCanvas, 1.5, 1, false, maxAnisotropy),
      roughness: 0.8,
      bumpScale: 0.03,
    };
  }

  // Anthracite composite slatted fencing
  ctx.fillStyle = '#1C1F21';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < slats; i++) {
    const y = i * sh;
    ctx.fillStyle = i % 2 === 0 ? '#3E4347' : '#393E42';
    ctx.fillRect(0, y + 2, size, sh - 4);
    bctx.fillStyle = '#DEDEDE';
    bctx.fillRect(0, y + 2, size, sh - 4);
  }

  return {
    map: finalizeTexture(cCanvas, 1.5, 1, true, maxAnisotropy),
    bumpMap: finalizeTexture(bCanvas, 1.5, 1, false, maxAnisotropy),
    roughness: 0.65,
    bumpScale: 0.022,
  };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 18, 16, 0.42)');
  grad.addColorStop(0.55, 'rgba(15, 18, 16, 0.16)');
  grad.addColorStop(1, 'rgba(15, 18, 16, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

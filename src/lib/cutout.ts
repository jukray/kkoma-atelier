export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지를 불러오지 못했어요.'));
    img.src = src;
  });
}

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function alphaBounds(img: HTMLImageElement): Box | null {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return null;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/**
 * 아이가 그린 그림(투명 PNG)을 펫 스프라이트로 변환한다.
 * - 투명 여백을 잘라내 square 스티커로 정규화
 * - 흰색 스티커 테두리를 합성해 어떤 배경 위에서도 그림이 또렷하게 살아나게 함
 * - 그림 자체(형태/색/선)는 단 1픽셀도 바꾸지 않는다
 */
export async function makePetCutout(renderedDataUrl: string, outSize = 720): Promise<string> {
  const img = await loadImage(renderedDataUrl);
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  const box = alphaBounds(img);
  if (!box || sw === 0 || sh === 0) return renderedDataUrl;

  const side = Math.max(box.w, box.h) * 1.12;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const sx = cx - side / 2;
  const sy = cy - side / 2;

  const layerSize = 900;
  const layer = createCanvas(layerSize, layerSize);
  const lctx = layer.getContext('2d');
  if (!lctx) return renderedDataUrl;
  lctx.drawImage(img, sx, sy, side, side, 0, 0, layerSize, layerSize);

  // 흰색 실루엣 만들기
  const tint = createCanvas(layerSize, layerSize);
  const tctx = tint.getContext('2d');
  if (!tctx) return renderedDataUrl;
  tctx.drawImage(layer, 0, 0);
  tctx.globalCompositeOperation = 'source-in';
  tctx.fillStyle = '#FFFFFF';
  tctx.fillRect(0, 0, layerSize, layerSize);

  const out = createCanvas(outSize, outSize);
  const octx = out.getContext('2d');
  if (!octx) return renderedDataUrl;

  const fit = outSize * 0.84;
  const halo = Math.max(6, outSize * 0.02);
  // 부드러운 그림자 (스티커가 살짝 떠 보이도록)
  const shadow = createCanvas(outSize, outSize);
  const sctx = shadow.getContext('2d');
  if (sctx) {
    sctx.filter = `blur(${Math.round(outSize * 0.012)}px)`;
    sctx.globalAlpha = 0.16;
    sctx.drawImage(tint, (outSize - fit) / 2, (outSize - fit) / 2 + halo * 0.7, fit, fit);
    octx.drawImage(shadow, 0, 0);
  }
  // 흰색 스티커 테두리
  const steps = 24;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    octx.drawImage(
      tint,
      (outSize - fit) / 2 + Math.cos(a) * halo,
      (outSize - fit) / 2 + Math.sin(a) * halo,
      fit,
      fit
    );
  }
  // 원본 그림
  octx.drawImage(layer, (outSize - fit) / 2, (outSize - fit) / 2, fit, fit);
  return out.toDataURL('image/png');
}

/** 투명 PNG를 지정한 배경색 위에 합성한 dataURL (공유/썸네일용) */
export async function flattenOnBackground(src: string, background: string, size = 900): Promise<string> {
  const img = await loadImage(src);
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  if (!ctx) return src;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, size, size);
  const scale = Math.min(size / (img.naturalWidth || size), size / (img.naturalHeight || size));
  const w = (img.naturalWidth || size) * scale;
  const h = (img.naturalHeight || size) * scale;
  ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  return c.toDataURL('image/png');
}

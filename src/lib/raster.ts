export interface RGB {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0, g: 0, b: 0 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 스캔라인 flood fill. 투명 픽셀도 하나의 영역으로 취급하므로
 * 자유 그리기에서 빈 종이를 색으로 채우거나 닫힌 선 안쪽을 칠할 수 있다.
 * 픽셀을 채울 때 위/아래 줄의 같은 색 구간 시작점만 스택에 넣어 빠르게 동작한다.
 */
export function floodFill(
  canvas: HTMLCanvasElement,
  sx: number,
  sy: number,
  colorHex: string,
  tolerance = 38
): boolean {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  const w = canvas.width;
  const h = canvas.height;
  const x0 = Math.max(0, Math.min(w - 1, Math.floor(sx)));
  const y0 = Math.max(0, Math.min(h - 1, Math.floor(sy)));
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  const startIdx = (y0 * w + x0) * 4;
  const sr = data[startIdx];
  const sg = data[startIdx + 1];
  const sb = data[startIdx + 2];
  const sa = data[startIdx + 3];
  const { r, g, b } = hexToRgb(colorHex);

  // 이미 같은 색이면 아무 일도 하지 않는다.
  if (sr === r && sg === g && sb === b && sa === 255) return false;

  const visited = new Uint8Array(w * h);
  const stack: number[] = [x0, y0];
  let changed = false;

  const matchAt = (x: number, y: number): boolean => {
    const p = y * w + x;
    if (visited[p]) return false;
    const i = p * 4;
    return (
      Math.abs(data[i] - sr) <= tolerance &&
      Math.abs(data[i + 1] - sg) <= tolerance &&
      Math.abs(data[i + 2] - sb) <= tolerance &&
      Math.abs(data[i + 3] - sa) <= tolerance
    );
  };

  while (stack.length > 0) {
    const y = stack.pop() as number;
    const x = stack.pop() as number;
    const row = y * w;
    if (visited[row + x] || !matchAt(x, y)) continue;

    let left = x;
    let right = x;
    while (left > 0 && matchAt(left - 1, y)) left--;
    while (right < w - 1 && matchAt(right + 1, y)) right++;

    for (let cx = left; cx <= right; cx++) {
      const p = row + cx;
      const i = p * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
      visited[p] = 1;
      changed = true;
    }

    // 위/아래 줄에서 같은 색 구간이 시작되는 곳만 스택에 넣는다.
    for (const ny of [y - 1, y + 1]) {
      if (ny < 0 || ny >= h) continue;
      let inSpan = false;
      for (let cx = left; cx <= right; cx++) {
        const ok = matchAt(cx, ny);
        if (ok && !inSpan) {
          stack.push(cx, ny);
          inSpan = true;
        } else if (!ok) {
          inSpan = false;
        }
      }
    }
  }
  if (changed) ctx.putImageData(img, 0, 0);
  return changed;
}

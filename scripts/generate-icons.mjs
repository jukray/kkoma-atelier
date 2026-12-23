// 꼬마 아틀리에 PWA 아이콘 생성 스크립트 (sharp 사용)
// 실행: npm run icons
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const iconsDir = path.join(pub, 'icons');
await mkdir(iconsDir, { recursive: true });

/** 팔레트 요정 아이콘 SVG. bleed=true 이면 모서리 없는 풀블리드(마스커블) 버전. */
function buildSvg({ rounded = true, scale = 1 } = {}) {
  const content = `
    <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
      <!-- 부드러운 배경 무늬 -->
      <circle cx="92" cy="420" r="120" fill="#FFE0B8" opacity=".55"/>
      <circle cx="436" cy="96" r="110" fill="#FFD9CF" opacity=".6"/>
      <circle cx="420" cy="430" r="86" fill="#E4DBFB" opacity=".65"/>

      <!-- 팔레트 몸통 -->
      <path d="M 256 96 C 352 96 422 164 422 250 C 422 310 382 334 342 338 C 314 341 300 354 304 378 C 310 412 284 430 248 426 C 160 416 90 346 90 258 C 90 166 160 96 256 96 Z"
            fill="#FF9C82" stroke="#FFFFFF" stroke-width="16" stroke-linejoin="round"/>
      <!-- 팔레트 안쪽 밝은 영역 -->
      <path d="M 256 126 C 338 126 394 182 394 252 C 394 288 366 306 336 310 C 300 315 274 334 278 364 C 281 388 266 400 244 398 C 170 388 118 330 118 258 C 118 182 174 126 256 126 Z"
            fill="#FFB199" opacity=".55"/>

      <!-- 물감 방울들 -->
      <circle cx="160" cy="236" r="27" fill="#FFD166" stroke="#FFFFFF" stroke-width="9"/>
      <circle cx="188" cy="164" r="27" fill="#7FD8C0" stroke="#FFFFFF" stroke-width="9"/>
      <circle cx="264" cy="140" r="27" fill="#72C2F2" stroke="#FFFFFF" stroke-width="9"/>
      <circle cx="338" cy="166" r="27" fill="#B9A4F2" stroke="#FFFFFF" stroke-width="9"/>
      <circle cx="380" cy="236" r="24" fill="#F27FA5" stroke="#FFFFFF" stroke-width="9"/>

      <!-- 엄지 구멍 -->
      <ellipse cx="330" cy="304" rx="27" ry="25" fill="#FFF3E2"/>
      <ellipse cx="330" cy="304" rx="27" ry="25" fill="none" stroke="#FFD9CF" stroke-width="7"/>

      <!-- 얼굴 -->
      <circle cx="196" cy="292" r="14" fill="#4E3B36"/>
      <circle cx="191" cy="287" r="4.5" fill="#FFFFFF"/>
      <circle cx="268" cy="290" r="14" fill="#4E3B36"/>
      <circle cx="263" cy="285" r="4.5" fill="#FFFFFF"/>
      <path d="M 214 334 Q 236 356 260 332" fill="none" stroke="#4E3B36" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="164" cy="326" rx="15" ry="10" fill="#FF6F61" opacity=".42"/>
      <ellipse cx="298" cy="330" rx="15" ry="10" fill="#FF6F61" opacity=".42"/>

      <!-- 사랑 스파클 -->
      <path d="M 430 322 l 8 20 20 8 -20 8 -8 20 -8 -20 -20 -8 20 -8 8 -20 Z" fill="#FFD166" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round" transform="translate(6 8) scale(.96)"/>
      <path d="M 86 108 l 6 15 15 6 -15 6 -6 15 -6 -15 -15 -6 15 -6 6 -15 Z" fill="#FFE08A" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="404" cy="352" r="7" fill="#FFFFFF" opacity=".9"/>
      <circle cx="60" cy="330" r="6" fill="#FFFFFF" opacity=".85"/>
    </g>`;

  const bg = rounded
    ? `<rect x="0" y="0" width="512" height="512" rx="116" fill="url(#bgGrad)"/>`
    : `<rect x="0" y="0" width="512" height="512" fill="url(#bgGrad)"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF8EC"/>
      <stop offset="0.55" stop-color="#FFEBD9"/>
      <stop offset="1" stop-color="#FFD3C4"/>
    </linearGradient>
  </defs>
  ${bg}
  ${content}
</svg>`;
}

// 1) favicon.svg — 모서리가 둥근 기본 아이콘
const standardSvg = buildSvg({ rounded: true, scale: 0.98 });
await writeFile(path.join(pub, 'favicon.svg'), standardSvg, 'utf8');

// 2) 일반 아이콘 (192 / 512) — iOS/안드로이드 홈 화면용
for (const size of [192, 512]) {
  await sharp(Buffer.from(standardSvg)).resize(size, size).png().toFile(path.join(iconsDir, `icon-${size}.png`));
}

// 3) 마스커블 아이콘 — 안전 영역을 위해 여백을 두고 풀블리드 배경
const maskableSvg = buildSvg({ rounded: false, scale: 0.8 });
await sharp(Buffer.from(maskableSvg)).resize(512, 512).png().toFile(path.join(iconsDir, 'icon-maskable-512.png'));

// 4) 애플 터치 아이콘 — iOS가 자체적으로 둥근 모서리를 입히므로 풀블리드로 만든다
const appleSvg = buildSvg({ rounded: false, scale: 0.92 });
await sharp(Buffer.from(appleSvg)).resize(180, 180).png().toFile(path.join(pub, 'apple-touch-icon.png'));

console.log('✓ public/favicon.svg');
console.log('✓ public/apple-touch-icon.png');
console.log('✓ public/icons/icon-192.png');
console.log('✓ public/icons/icon-512.png');
console.log('✓ public/icons/icon-maskable-512.png');

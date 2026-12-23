import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/jua/400.css';
import '@fontsource/gowun-dodum/400.css';
import './index.css';
import App from './App';
import { unlockAudio } from './lib/audio';

// 오프라인에서도 동작하도록 서비스 워커를 등록하고, 새 버전이 준비되면 자동으로 갱신한다.
registerSW({ immediate: true });

// iOS Safari는 사용자 제스처 이후에만 오디오를 재생할 수 있어 첫 상호작용에서 잠금을 풀어 둔다.
const unlock = () => unlockAudio();
window.addEventListener('pointerdown', unlock, { once: true, passive: true });
window.addEventListener('touchstart', unlock, { once: true, passive: true });
window.addEventListener('keydown', unlock, { once: true });

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

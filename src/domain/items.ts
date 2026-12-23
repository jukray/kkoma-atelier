import type { AccessorySlot, ItemDef } from '../types';

export const SLOT_INFO: Record<AccessorySlot, { name: string; emoji: string; hint: string }> = {
  hat: { name: '모자', emoji: '🎩', hint: '머리 위에 쏙' },
  glasses: { name: '안경', emoji: '👓', hint: '눈 위에 반짝' },
  necklace: { name: '목걸이', emoji: '📿', hint: '목에 살랑' },
  outfit: { name: '옷', emoji: '👕', hint: '몸에 쏙' },
  shoes: { name: '신발', emoji: '👟', hint: '발에 폴짝' },
  wings: { name: '날개', emoji: '🦋', hint: '등에 활짝' },
  ornament: { name: '장식품', emoji: '✨', hint: '어디든 반짝' }
};

export const SLOT_ORDER: AccessorySlot[] = ['hat', 'glasses', 'necklace', 'outfit', 'wings', 'shoes', 'ornament'];

export const ITEMS: ItemDef[] = [
  { id: 'ribbon', name: '분홍 리본', slot: 'hat', emoji: '🎀', description: '머리 위에 살랑이는 분홍 리본', source: '기본', bg: 'from-berry-pale to-coral-pale' },
  { id: 'party-hat', name: '파티 모자', slot: 'hat', emoji: '🎉', description: '축하할 때 쓰는 알록달록 모자', source: '기본', bg: 'from-butter-pale to-coral-pale' },
  { id: 'flower-crown', name: '꽃 화관', slot: 'hat', emoji: '🌸', description: '봄바람이 솔솔 부는 꽃 화관', source: '기본', bg: 'from-berry-pale to-mint-pale' },
  { id: 'round-glasses', name: '동그란 안경', slot: 'glasses', emoji: '👓', description: '책 읽는 작가님처럼 동그란 안경', source: '기본', bg: 'from-sky-pale to-lilac-pale' },
  { id: 'star-pendant', name: '별 목걸이', slot: 'necklace', emoji: '🌟', description: '가슴에 반짝이는 작은 별', source: '기본', bg: 'from-butter-pale to-lilac-pale' },
  { id: 'overalls', name: '멜빵 바지', slot: 'outfit', emoji: '👖', description: '아무 때나 편한 파란 멜빵 바지', source: '기본', bg: 'from-sky-pale to-mint-pale' },
  { id: 'sneakers', name: '운동화', slot: 'shoes', emoji: '👟', description: '폴짝폴짝 뛰기 좋은 운동화', source: '기본', bg: 'from-mint-pale to-sky-pale' },
  { id: 'butterfly-wings', name: '나비 날개', slot: 'wings', emoji: '🦋', description: '사뿐사뿐 날아오르는 나비 날개', source: '기본', bg: 'from-lilac-pale to-berry-pale' },
  { id: 'star-brooch', name: '별 브로치', slot: 'ornament', emoji: '✨', description: '어디에나 달 수 있는 반짝이', source: '기본', bg: 'from-butter-pale to-berry-pale' },
  { id: 'flower-brooch', name: '꽃 브로치', slot: 'ornament', emoji: '🌼', description: '노란 꽃 한 송이 장식', source: '기본', bg: 'from-mint-pale to-butter-pale' },

  { id: 'coral-crown', name: '산호 왕관', slot: 'hat', emoji: '🪸', description: '산호바다 거품을 다 터뜨려 받은 왕관', source: '모험', bg: 'from-sky-pale to-coral-pale' },
  { id: 'shell-necklace', name: '조개 목걸이', slot: 'necklace', emoji: '🐚', description: '산호바다 보물상자에서 나온 조개 목걸이', source: '모험', bg: 'from-sky-pale to-butter-pale' },
  { id: 'moon-goggles', name: '별빛 고글', slot: 'glasses', emoji: '🥽', description: '별을 더 잘 보이는 신비한 고글', source: '모험', bg: 'from-lilac-pale to-sky-pale' },
  { id: 'galaxy-wings', name: '은하수 날개', slot: 'wings', emoji: '💫', description: '별빛 우주에서 얻은 반짝이는 날개', source: '모험', bg: 'from-lilac-pale to-butter-pale' },
  { id: 'yellow-boots', name: '노란 장화', slot: 'shoes', emoji: '🥾', description: '모래밭도 첨벙첨벙 신나는 장화', source: '모험', bg: 'from-butter-pale to-mint-pale' },
  { id: 'raincoat', name: '무지개 우비', slot: 'outfit', emoji: '🧥', description: '놀이터에서 신나게 뛰어놀 때 입는 우비', source: '모험', bg: 'from-mint-pale to-lilac-pale' },

  { id: 'leaf-sprout', name: '새싹 모자', slot: 'hat', emoji: '🌱', description: '어린이로 자란 기념 새싹 모자', source: '성장', bg: 'from-mint-pale to-butter-pale' },
  { id: 'gold-crown', name: '반짝 왕관', slot: 'hat', emoji: '👑', description: '어른이 된 펫에게 어울리는 왕관', source: '성장', bg: 'from-butter-pale to-coral-pale' },
  { id: 'artist-beret', name: '화가 베레모', slot: 'hat', emoji: '🎨', description: '첫 그림을 완성해 받은 화가 모자', source: '창작', bg: 'from-coral-pale to-lilac-pale' }
];

export const DEFAULT_UNLOCKED: string[] = [
  'ribbon',
  'party-hat',
  'flower-crown',
  'round-glasses',
  'star-pendant',
  'overalls',
  'sneakers',
  'butterfly-wings',
  'star-brooch',
  'flower-brooch'
];

export function getItem(id?: string | null): ItemDef | undefined {
  if (!id) return undefined;
  return ITEMS.find((i) => i.id === id);
}

export function itemsBySlot(items: ItemDef[], slot: AccessorySlot): ItemDef[] {
  return items.filter((i) => i.slot === slot);
}

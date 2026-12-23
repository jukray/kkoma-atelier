import type { CategoryId, PaletteTheme, ThemeId, ThemeKey } from '../../types';

type ThemeColors = Record<ThemeKey, string>;

const META: Record<ThemeId, { name: string; emoji: string; description: string }> = {
  natural: { name: '자연스러운 색', emoji: '🌿', description: '사물 본래의 색을 닮은 차분한 배색' },
  rainbow: { name: '알록달록', emoji: '🌈', description: '신나고 쨍한 무지개 빛깔' },
  pastel: { name: '파스텔', emoji: '🍑', description: '몽글몽글 부드러운 파스텔 톤' },
  sparkle: { name: '반짝이는', emoji: '✨', description: '별가루가 반짝이는 꿈같은 색' }
};

const ORDER: ThemeId[] = ['natural', 'rainbow', 'pastel', 'sparkle'];

function toPalettes(sets: Record<ThemeId, ThemeColors>): PaletteTheme[] {
  return ORDER.map((id) => ({ id, ...META[id], colors: sets[id] }));
}

const animal: Record<ThemeId, ThemeColors> = {
  natural: { main: '#F4C98B', second: '#E8AD6B', accent: '#F59AA8', warm: '#F9B4BE', deep: '#57433D', light: '#FFF4E3', bg: '#FFF7EC', extra1: '#9ED9C6', extra2: '#F8D977' },
  rainbow: { main: '#FFB84D', second: '#6FD6C2', accent: '#FF7D8A', warm: '#B79CFF', deep: '#4B3B55', light: '#FFF7D6', bg: '#F2F9FF', extra1: '#7CC8F5', extra2: '#FF9F5A' },
  pastel: { main: '#FBD5C8', second: '#F7C6D9', accent: '#FFB5C2', warm: '#FFD7DE', deep: '#7B6060', light: '#FFF8F2', bg: '#FFF6FA', extra1: '#CDE8F7', extra2: '#FFE8A8' },
  sparkle: { main: '#C9B6FF', second: '#8ED9F2', accent: '#FFD166', warm: '#FFC2DE', deep: '#4A3C72', light: '#F6F1FF', bg: '#F4F0FF', extra1: '#FF9AC2', extra2: '#9EF0DC' }
};

const sea: Record<ThemeId, ThemeColors> = {
  natural: { main: '#66C7E6', second: '#3FA5D4', accent: '#FF9A76', warm: '#FFC0B5', deep: '#2F4B66', light: '#F0FBFF', bg: '#CFF3FC', extra1: '#83D9C4', extra2: '#FFD166' },
  rainbow: { main: '#FF9F5A', second: '#5CC8F0', accent: '#FF6F91', warm: '#FFD36E', deep: '#3F3A5C', light: '#FFF8E8', bg: '#E9F8FF', extra1: '#8FE0C8', extra2: '#B99CFF' },
  pastel: { main: '#A9DDF5', second: '#C7C3F7', accent: '#FFC2CF', warm: '#FFD9DE', deep: '#5B5A7A', light: '#FFFBF7', bg: '#EFF9FF', extra1: '#BFEFE0', extra2: '#FFE6A7' },
  sparkle: { main: '#7FE3E0', second: '#8CA8FF', accent: '#FFD166', warm: '#FFC2E2', deep: '#33386B', light: '#F3FBFF', bg: '#E3F6FF', extra1: '#FF9CCB', extra2: '#FFF08A' }
};

const dino: Record<ThemeId, ThemeColors> = {
  natural: { main: '#8BD17C', second: '#5DBB72', accent: '#FFB25C', warm: '#FFD0B0', deep: '#384C3B', light: '#F2FBEA', bg: '#E8F6DF', extra1: '#F6D96B', extra2: '#F49B7A' },
  rainbow: { main: '#7ED9A0', second: '#63C7F0', accent: '#FF8C7A', warm: '#FFD36E', deep: '#3E3B58', light: '#FFF8E8', bg: '#EBFAF5', extra1: '#B99CFF', extra2: '#FFA45C' },
  pastel: { main: '#BFE6B8', second: '#B7DFEF', accent: '#FFC9B8', warm: '#FFDDE2', deep: '#5D576B', light: '#FFFBF5', bg: '#F3FAF0', extra1: '#D9CDF8', extra2: '#FFE5A3' },
  sparkle: { main: '#8EE6BC', second: '#8FA8FF', accent: '#FFD166', warm: '#FFC0D8', deep: '#2F3A5C', light: '#F4FFF9', bg: '#E9FAF7', extra1: '#FF9DD1', extra2: '#FFF08A' }
};

const space: Record<ThemeId, ThemeColors> = {
  natural: { main: '#5B5FBF', second: '#8A66D9', accent: '#FFD166', warm: '#FF9EBB', deep: '#26234F', light: '#EEF0FF', bg: '#34317A', extra1: '#67D8E8', extra2: '#FFE08A' },
  rainbow: { main: '#FF8B73', second: '#5BC8F0', accent: '#FFD166', warm: '#B99CFF', deep: '#2B2856', light: '#FFF5E8', bg: '#39327E', extra1: '#7FE0C0', extra2: '#FF9AC2' },
  pastel: { main: '#B7B4F5', second: '#F3B7D8', accent: '#FFE08A', warm: '#FFD5DE', deep: '#4E4A7A', light: '#FFF9FF', bg: '#4B478A', extra1: '#A9E3F5', extra2: '#C4F0DD' },
  sparkle: { main: '#8E7DFF', second: '#5FBCFF', accent: '#FFE066', warm: '#FFB7DD', deep: '#231F55', light: '#F2F0FF', bg: '#2D2870', extra1: '#7BF0DB', extra2: '#FF9B7A' }
};

const vehicle: Record<ThemeId, ThemeColors> = {
  natural: { main: '#FF8A73', second: '#5BB9E8', accent: '#FFD166', warm: '#FFC1B5', deep: '#3E4959', light: '#F2FBFF', bg: '#E4F5FF', extra1: '#7ED9C2', extra2: '#FFE08A' },
  rainbow: { main: '#FF9F43', second: '#6FD6C2', accent: '#FF6F91', warm: '#FFD36E', deep: '#413B5C', light: '#FFF8E8', bg: '#EDF9FF', extra1: '#6EC6F5', extra2: '#B99CFF' },
  pastel: { main: '#FFC4B5', second: '#B6DDF5', accent: '#FFE29A', warm: '#FFD7DF', deep: '#65586A', light: '#FFFBF6', bg: '#F5FAFF', extra1: '#C5EBDF', extra2: '#D9CDF8' },
  sparkle: { main: '#FF8FA8', second: '#7EA8FF', accent: '#FFE066', warm: '#FFC2DF', deep: '#3B3665', light: '#F5F5FF', bg: '#EAF2FF', extra1: '#7BEBD6', extra2: '#FFE58A' }
};

const food: Record<ThemeId, ThemeColors> = {
  natural: { main: '#FF7F8E', second: '#7FC97F', accent: '#FFD166', warm: '#FFC1C7', deep: '#5A3B45', light: '#FFF7E8', bg: '#FFF3E2', extra1: '#B7E4C7', extra2: '#FFE08A' },
  rainbow: { main: '#FF8A5C', second: '#7ED9C2', accent: '#B99CFF', warm: '#FFD36E', deep: '#4C3B58', light: '#FFF8E8', bg: '#FFF4F7', extra1: '#6EC6F5', extra2: '#FF9AC2' },
  pastel: { main: '#FFC1CB', second: '#BDE5C8', accent: '#FFE29A', warm: '#FFD7DF', deep: '#6B5560', light: '#FFFBF5', bg: '#FFF7FA', extra1: '#C9E7F7', extra2: '#E6D8FB' },
  sparkle: { main: '#FF8FB3', second: '#7FE3CF', accent: '#FFE066', warm: '#FFC3DF', deep: '#45375F', light: '#FFF5FB', bg: '#FFF0F8', extra1: '#9DB7FF', extra2: '#FFF08A' }
};

const plant: Record<ThemeId, ThemeColors> = {
  natural: { main: '#FFD45E', second: '#77C66E', accent: '#FF9D6C', warm: '#FFBFB0', deep: '#4A5537', light: '#FFF9E3', bg: '#EEF8E3', extra1: '#A7DB8E', extra2: '#FFE28A' },
  rainbow: { main: '#FFB84D', second: '#69D2B5', accent: '#FF7A9A', warm: '#FFD36E', deep: '#3F4A55', light: '#FFF8E8', bg: '#F2FBF2', extra1: '#8BC8F5', extra2: '#C3A6FF' },
  pastel: { main: '#FFE39B', second: '#B9E3B0', accent: '#FFC0B0', warm: '#FFD9DE', deep: '#635E50', light: '#FFFCF2', bg: '#F7FBF1', extra1: '#C8E8D8', extra2: '#E4D6FA' },
  sparkle: { main: '#FFE066', second: '#7EE0B4', accent: '#FF9CCB', warm: '#FFC6DE', deep: '#3B3F5E', light: '#FFFBE8', bg: '#F4FBF4', extra1: '#8FC2FF', extra2: '#FFF3A6' }
};

const object: Record<ThemeId, ThemeColors> = {
  natural: { main: '#F7D9A8', second: '#E3A76F', accent: '#FF8B73', warm: '#FFC7B8', deep: '#54413B', light: '#FFF8EC', bg: '#FFF3DE', extra1: '#8DD5E8', extra2: '#FFD166' },
  rainbow: { main: '#FFE29A', second: '#E89B6B', accent: '#FF7A8A', warm: '#FFD36E', deep: '#463D5C', light: '#FFF9EC', bg: '#F3F9FF', extra1: '#74C8F0', extra2: '#B99CFF' },
  pastel: { main: '#FFE5C2', second: '#EBC3AA', accent: '#FFB8B0', warm: '#FFD7DF', deep: '#6B5A58', light: '#FFFCF6', bg: '#FFF7F0', extra1: '#BFE2F2', extra2: '#E8D8FA' },
  sparkle: { main: '#FFD98A', second: '#C9A6FF', accent: '#FF8FAE', warm: '#FFC3DF', deep: '#443A68', light: '#FFF9FF', bg: '#F7F1FF', extra1: '#7CD9EE', extra2: '#FFE66E' }
};

export const CATEGORY_THEMES: Record<CategoryId, PaletteTheme[]> = {
  animals: toPalettes(animal),
  sea: toPalettes(sea),
  dinosaurs: toPalettes(dino),
  space: toPalettes(space),
  vehicles: toPalettes(vehicle),
  food: toPalettes(food),
  plants: toPalettes(plant),
  objects: toPalettes(object)
};

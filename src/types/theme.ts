export type ThemePalette = 'champagne' | 'titanium' | 'terracotta';

export interface ThemeConfig {
  id: ThemePalette;
  name: string;
  accent: string;
  accentHover: string;
  bgMain: string;
  bgSurface: string;
  bgCard: string;
  border: string;
}

export const themes: Record<ThemePalette, ThemeConfig> = {
  champagne: {
    id: 'champagne',
    name: 'Champagne Bronze',
    accent: '#C8A97E',
    accentHover: '#D8BA90',
    bgMain: '#0E1013',
    bgSurface: '#15181E',
    bgCard: '#1A1E24',
    border: 'rgba(200, 169, 126, 0.2)'
  },
  titanium: {
    id: 'titanium',
    name: 'Titanium Ice',
    accent: '#CBD5E1',
    accentHover: '#F1F5F9',
    bgMain: '#0B0C0E',
    bgSurface: '#121417',
    bgCard: '#181A1F',
    border: 'rgba(203, 213, 225, 0.18)'
  },
  terracotta: {
    id: 'terracotta',
    name: 'Terracotta Warm',
    accent: '#E07A5F',
    accentHover: '#E8927B',
    bgMain: '#0D0E11',
    bgSurface: '#15161A',
    bgCard: '#1C1D22',
    border: 'rgba(224, 122, 95, 0.2)'
  }
};

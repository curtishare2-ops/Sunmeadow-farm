import { SeasonId, SeasonPreference } from './types';

export interface SeasonTheme {
  id: SeasonId;
  label: string;
  shortLabel: string;
  monthsLabel: string;
  accentHex: string;
  groundColor: string;
  hillColor: string;
  foliageColors: string[];
  fogColor: string;
  skyTintHex: string;
  roofSnow: boolean;
  stringLights?: 'christmas' | 'halloween' | 'harvest';
  particleMode: 'none' | 'snow' | 'leaves' | 'petals' | 'mist';
  particleColor: string;
  showChristmasTree?: boolean;
  showPumpkins?: boolean;
  showHarvestBunting?: boolean;
  showSunflowers?: boolean;
  showAppleCrates?: boolean;
  twilightBias?: number; // 0..0.35 subtle dusk lean for October Halloween
}

export const SEASON_THEMES: Record<SeasonId, SeasonTheme> = {
  winter: {
    id: 'winter',
    label: 'Deep Winter',
    shortLabel: 'Winter',
    monthsLabel: 'Jan – Feb',
    accentHex: '#6ca0dc',
    groundColor: '#dde8ef',
    hillColor: '#c9dae5',
    foliageColors: ['#4a6b62', '#3d5a54', '#5b7a73'],
    fogColor: '#dce8f2',
    skyTintHex: '#b8d4ec',
    roofSnow: true,
    particleMode: 'snow',
    particleColor: '#ffffff',
  },
  spring: {
    id: 'spring',
    label: 'Spring Blossom',
    shortLabel: 'Spring',
    monthsLabel: 'Mar – May',
    accentHex: '#e67da3',
    groundColor: '#7eb856',
    hillColor: '#70a84a',
    foliageColors: ['#f2a6be', '#f7c1d2', '#64aa4a'],
    fogColor: '#d9eff5',
    skyTintHex: '#9ad6f0',
    roofSnow: false,
    particleMode: 'petals',
    particleColor: '#ffd1e0',
  },
  summer: {
    id: 'summer',
    label: 'Sunlit Summer',
    shortLabel: 'Summer',
    monthsLabel: 'Jun – Aug',
    accentHex: '#e8b923',
    groundColor: '#6ca847',
    hillColor: '#5e963d',
    foliageColors: ['#438d38', '#529c40', '#387d30'],
    fogColor: '#cde8f6',
    skyTintHex: '#6ec0f2',
    roofSnow: false,
    particleMode: 'none',
    particleColor: '#fff5b0',
    showSunflowers: true,
  },
  early_autumn: {
    id: 'early_autumn',
    label: 'Early Autumn',
    shortLabel: 'Autumn',
    monthsLabel: 'Sep',
    accentHex: '#d98a2b',
    groundColor: '#8ba848',
    hillColor: '#7c963d',
    foliageColors: ['#e09f2b', '#c96b28', '#839e38'],
    fogColor: '#e9e2d2',
    skyTintHex: '#96c6de',
    roofSnow: false,
    particleMode: 'leaves',
    particleColor: '#e39632',
    showAppleCrates: true,
  },
  halloween: {
    id: 'halloween',
    label: 'Halloween',
    shortLabel: 'Spooky',
    monthsLabel: 'Oct',
    accentHex: '#e37222',
    groundColor: '#6b7d42',
    hillColor: '#5b6b37',
    foliageColors: ['#d96526', '#b84b1f', '#8c5220'],
    fogColor: '#c9b8cf',
    skyTintHex: '#8d7ba8',
    roofSnow: false,
    stringLights: 'halloween',
    particleMode: 'mist',
    particleColor: '#dfd3eb',
    showPumpkins: true,
    twilightBias: 0.28,
  },
  thanksgiving: {
    id: 'thanksgiving',
    label: 'Harvest Thanksgiving',
    shortLabel: 'Harvest',
    monthsLabel: 'Nov',
    accentHex: '#c85a26',
    groundColor: '#918e4d',
    hillColor: '#7f7c40',
    foliageColors: ['#c45724', '#de8b26', '#9e4422'],
    fogColor: '#ebd9c3',
    skyTintHex: '#a5bdd1',
    roofSnow: false,
    stringLights: 'harvest',
    particleMode: 'leaves',
    particleColor: '#cc6828',
    showHarvestBunting: true,
  },
  christmas: {
    id: 'christmas',
    label: 'Christmas Winter',
    shortLabel: 'Christmas',
    monthsLabel: 'Dec',
    accentHex: '#c83532',
    groundColor: '#e6eff5',
    hillColor: '#d4e2ec',
    foliageColors: ['#2d5e3b', '#3a6e47', '#264d32'],
    fogColor: '#dfebf4',
    skyTintHex: '#a8cae6',
    roofSnow: true,
    stringLights: 'christmas',
    particleMode: 'snow',
    particleColor: '#ffffff',
    showChristmasTree: true,
  },
};

export const SEASON_ORDER: SeasonId[] = [
  'christmas',
  'winter',
  'spring',
  'summer',
  'early_autumn',
  'halloween',
  'thanksgiving',
];

export function detectSeasonForMonth(monthIndex: number = new Date().getMonth()): SeasonId {
  // monthIndex: 0 = Jan, ..., 11 = Dec
  if (monthIndex === 11) return 'christmas';
  if (monthIndex === 10) return 'thanksgiving';
  if (monthIndex === 9) return 'halloween';
  if (monthIndex === 8) return 'early_autumn';
  if (monthIndex >= 5 && monthIndex <= 7) return 'summer';
  if (monthIndex >= 2 && monthIndex <= 4) return 'spring';
  return 'winter'; // Jan - Feb
}

export function resolveActiveSeason(preference: SeasonPreference): SeasonTheme {
  const id = preference === 'auto' ? detectSeasonForMonth() : preference;
  return SEASON_THEMES[id];
}

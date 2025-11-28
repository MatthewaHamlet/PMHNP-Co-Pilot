const lightColors = {
  primary: '#6B8E7F',
  secondary: '#F5E6D3',
  accent: '#E8865F',
  success: '#A8D5BA',
  warning: '#D4A574',
  error: '#D17B6E',
  background: '#F8F6F1',
  surface: '#FFFFFF',
  surfaceAlt: '#FAF8F3',
  text: {
    primary: '#333333',
    secondary: '#666666',
    tertiary: '#999999',
    light: '#CCCCCC',
  },
  border: '#E8E5DD',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

const darkColors = {
  primary: '#8FAA9D',
  secondary: '#3D4A3A',
  accent: '#E8865F',
  success: '#6FA57D',
  warning: '#D4A574',
  error: '#D17B6E',
  background: '#1A1A1A',
  surface: '#2A2A2A',
  surfaceAlt: '#333333',
  text: {
    primary: '#E8E8E8',
    secondary: '#B8B8B8',
    tertiary: '#888888',
    light: '#555555',
  },
  border: '#3A3A3A',
  overlay: 'rgba(0, 0, 0, 0.7)',
};

export const getColors = (isDark: boolean) => isDark ? darkColors : lightColors;
export const colors = lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
};

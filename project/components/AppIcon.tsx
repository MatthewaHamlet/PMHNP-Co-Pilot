import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import { colors } from '@/constants/colors';

export function BrainLeafIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <Circle cx="50" cy="50" r="45" fill={colors.primary} opacity="0.1" />
      <Path
        d="M30 50C30 38.954 38.954 30 50 30C55.523 30 60.609 32.089 64.393 35.607"
        stroke={colors.primary}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="M50 30C50 30 55 25 60 30C65 35 60 45 55 50C50 55 45 60 50 70"
        stroke={colors.accent}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="50" cy="50" r="8" fill={colors.success} />
    </Svg>
  );
}

export function BookBrainIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <Rect x="20" y="35" width="60" height="50" rx="4" fill={colors.secondary} />
      <Rect x="25" y="40" width="50" height="40" rx="2" fill={colors.surface} />
      <Path
        d="M35 52C35 48 37 45 40 45C42 45 43 46 44 47C45 46 46 45 48 45C51 45 53 48 53 52"
        stroke={colors.primary}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx="44" cy="58" r="2" fill={colors.accent} />
      <Path
        d="M38 63C38 63 41 66 44 66C47 66 50 63 50 63"
        stroke={colors.primary}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx="60" cy="25" r="15" fill={colors.primary} opacity="0.15" />
      <Path
        d="M55 25C55 22 57 20 60 20C63 20 65 22 65 25C65 28 63 30 60 30C57 30 55 28 55 25Z"
        fill={colors.primary}
      />
    </Svg>
  );
}

export function MindGrowthIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <Circle cx="50" cy="55" r="20" fill={colors.primary} />
      <Path
        d="M50 35V25M50 25L45 30M50 25L55 30"
        stroke={colors.accent}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="35" cy="50" r="6" fill={colors.success} opacity="0.6" />
      <Circle cx="65" cy="50" r="6" fill={colors.success} opacity="0.6" />
      <Path
        d="M45 55C45 55 47 58 50 58C53 58 55 55 55 55"
        stroke={colors.surface}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Circle cx="46" cy="52" r="2" fill={colors.surface} />
      <Circle cx="54" cy="52" r="2" fill={colors.surface} />
      <Path
        d="M30 70C30 70 35 75 50 75C65 75 70 70 70 70"
        stroke={colors.primary}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.3"
      />
    </Svg>
  );
}

export function StudyHeartIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <Path
        d="M50 75L25 55C20 50 20 40 27 35C34 30 42 32 50 40C58 32 66 30 73 35C80 40 80 50 75 55L50 75Z"
        fill={colors.accent}
        opacity="0.2"
      />
      <Path
        d="M50 70L28 52C24 48 24 42 29 38C34 34 40 36 50 45C60 36 66 34 71 38C76 42 76 48 72 52L50 70Z"
        fill={colors.accent}
      />
      <Circle cx="50" cy="45" r="12" fill={colors.surface} />
      <Rect x="45" y="38" width="10" height="14" rx="1" fill={colors.primary} />
      <Rect x="48" y="35" width="4" height="20" rx="1" fill={colors.primary} />
    </Svg>
  );
}

export function NeuronNetworkIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <Circle cx="50" cy="30" r="8" fill={colors.primary} />
      <Circle cx="30" cy="55" r="7" fill={colors.accent} />
      <Circle cx="70" cy="55" r="7" fill={colors.accent} />
      <Circle cx="50" cy="75" r="9" fill={colors.success} />
      <Path
        d="M50 38L30 48M50 38L70 48M30 62L50 66M70 62L50 66"
        stroke={colors.primary}
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.4"
      />
      <Circle cx="50" cy="30" r="12" stroke={colors.primary} strokeWidth="1.5" opacity="0.3" fill="none" />
      <Circle cx="50" cy="75" r="13" stroke={colors.success} strokeWidth="1.5" opacity="0.3" fill="none" />
    </Svg>
  );
}

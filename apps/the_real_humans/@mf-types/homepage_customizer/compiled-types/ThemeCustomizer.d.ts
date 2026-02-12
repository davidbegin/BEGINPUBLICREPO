import type { ProfileTheme } from '@real-humans/domain/theme';

interface ThemeCustomizerProps {
  currentTheme: ProfileTheme | null;
  onPreview: (theme: ProfileTheme) => void;
  onApply: (theme: ProfileTheme) => void;
  onReset: () => void;
}

declare const ThemeCustomizer: (props: ThemeCustomizerProps) => import("react/jsx-runtime").JSX.Element;
export default ThemeCustomizer;

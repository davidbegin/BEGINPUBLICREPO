import type { CSSProperties } from 'react';
import type { ProfileTheme } from '@real-humans/domain/theme';

export function themeToStyle(theme: ProfileTheme | null): CSSProperties {
  if (!theme) return {};

  const style: CSSProperties = {
    backgroundColor: theme.backgroundColor,
    color: theme.textColor,
    borderColor: theme.borderColor,
    fontFamily: theme.fontFamily,
    fontSize: `${theme.fontSize}px`,
    borderStyle: theme.borderStyle,
    borderWidth: theme.borderStyle !== 'none' ? '2px' : undefined,
    padding: `${theme.padding}px`,
    borderRadius: `${theme.borderRadius}px`,
  };

  if (theme.backgroundGradient) {
    style.background = theme.backgroundGradient;
  }

  if (theme.animation && theme.animation !== 'none') {
    switch (theme.animation) {
      case 'sparkle':
        style.animation = 'sparkle 2s ease-in-out infinite';
        break;
      case 'rainbow':
        style.animation = 'rainbow 4s linear infinite';
        break;
      case 'pulse':
        style.animation = 'pulse 2s ease-in-out infinite';
        break;
      case 'marquee':
        style.animation = 'marquee 8s linear infinite';
        break;
    }
  }

  return style;
}

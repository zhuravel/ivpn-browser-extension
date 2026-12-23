import { GlobalThemeOverrides } from 'naive-ui';

// naive-ui derives shades from the common colors, so these can't be CSS variables.
// Keep them in step with :root in main.css.
const card = '#222226';
const surface = '#29292e';
const border = '#3d3d42';
const textStrong = '#fff';
const accent = '#449cf8';
const accentHover = '#398fe6';
const success = '#21d074';
const error = '#ff3344';
const errorText = '#ff6268';
const warning = '#ffd646';

export const themeOverrides: GlobalThemeOverrides = {
  common: {
    cardColor: card,
    inputColor: surface,
    popoverColor: surface,
    borderColor: border,
    dividerColor: border,
    textColorBase: textStrong,
    textColor1: textStrong,
    textColor2: 'rgba(255, 255, 255, 0.8)',
    textColor3: 'rgba(255, 255, 255, 0.5)',
    primaryColor: accent,
    primaryColorHover: accentHover,
    primaryColorPressed: accentHover,
    primaryColorSuppl: accent,
    infoColor: accent,
    infoColorHover: accentHover,
    infoColorPressed: accentHover,
    infoColorSuppl: accent,
    successColor: success,
    successColorHover: success,
    successColorPressed: success,
    successColorSuppl: success,
    errorColor: error,
    errorColorHover: errorText,
    errorColorPressed: error,
    errorColorSuppl: error,
    warningColor: warning,
    warningColorHover: warning,
    warningColorPressed: warning,
    warningColorSuppl: warning,
    fontSize: '1rem',
    lineHeight: '1.4',
  },
  Avatar: {
    color: 'transparent',
  },
  Card: {
    actionColor: 'transparent',
    borderRadius: '8px',
  },
  Drawer: {
    color: 'var(--bg)',
  },
  Input: {
    // The dark theme has no input border, and the input's fill is close to the card's
    border: '1px solid var(--border-strong)',
    placeholderColor: 'rgba(255, 255, 255, 0.62)',
  },
  Switch: {
    railColorActive: 'var(--accent)',
  },
  Checkbox: {
    colorChecked: 'var(--accent)',
    checkMarkColor: 'var(--bg)',
    border: '1px solid var(--text-muted)',
    borderChecked: '1px solid var(--accent)',
  },
  Tabs: {
    tabFontSizeLarge: '1.12rem',
    tabFontWeight: '600',
    tabFontWeightActive: '600',
    tabColor: 'var(--surface)',
    tabTextColorLine: 'var(--text-muted)',
    tabTextColorHoverLine: 'var(--text-strong)',
    tabTextColorActiveLine: 'var(--text-strong)',
    tabBorderColor: 'var(--border)',
    barColor: 'var(--text-strong)',
  },
};

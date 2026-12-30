import {
  Add,
  ArrowRight,
  CaretDown,
  ChartBar,
  Checkmark,
  Close,
  Folder,
  Logout,
  Menu,
  Moon,
  Screen,
  Security,
  Subtract,
  Sun,
  UserMultiple,
  View,
  ViewOff,
  WarningFilled,
  type CarbonIconType,
} from "@carbon/icons-react";

/**
 * Central icon registry. Every icon in the app renders through this
 * component so size and color stay consistent site-wide.
 *
 * Icons come from `@carbon/icons-react` (tree-shaken — only the glyphs
 * listed here are bundled) and inherit `currentColor`, so they re-theme
 * automatically. No SVG image files are shipped.
 */

const registry = {
  menu: Menu,
  close: Close,
  chevron: CaretDown,
  minus: Subtract,
  plus: Add,
  invalid: WarningFilled,
  eye: View,
  eyeOff: ViewOff,
  add: Add,
  folder: Folder,
  arrow: ArrowRight,
  logout: Logout,
  check: Checkmark,
  sun: Sun,
  moon: Moon,
  monitor: Screen,
  users: UserMultiple,
  shield: Security,
  chart: ChartBar,
} as const satisfies Record<string, CarbonIconType>;

export type IconName = keyof typeof registry;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const Glyph = registry[name];
  return <Glyph data-icon size={size} aria-hidden="true" />;
}

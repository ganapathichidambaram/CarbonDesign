/**
 * Central icon registry. Every icon in the app renders through this
 * component so size, stroke and color stay consistent site-wide.
 * Icons inherit `currentColor` — style them with text tokens
 * (e.g. `text-icon-secondary`), never with hard-coded colors.
 */

const assets = {
  menu: 'fbdf0e9c9adbef30',
  close: '0c18253195cacb1d',
  chevron: '96b808d0107bb2f1',
  minus: 'a9a3a054bc0e3636',
  plus: '1fb46b9eacb71ab4',
  invalid: 'da71daf85305cae2',
  eye: '306b523f2f46d457',
  add: '26804daa2e8b8e8d',
  refresh: '5feda3910680fee7',
  search: 'd2b73b3cf98e4232',
  previous: '65092e6d1650c9fd',
  next: '5837730545e5faf0',
} as const;

const strokes = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  folder: 'M3 6h7l2 3h9v10H3z',
  sliders: 'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-7 0v6',
  layers: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  logout: 'M10 4H4v16h6m4-13 5 5-5 5m-5-5h10',
  check: 'm5 12 4 4L19 6',
  launch: 'M13 4h7v7m0-7-9 9m7 0v7H4V6h7',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-13v3m0 10v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10 2.1 2.1m0-14.2-2.1 2.1m-10 10-2.1 2.1',
  moon: 'M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9Z',
  monitor: 'M3 4h18v12H3zM8 20h8m-4-4v4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  shield: 'M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10Zm-3.5-9.5 2.5 2.5 4.5-5',
  chart: 'M3 3v18h18M8 17v-6m5 6V7m5 10v-9',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7.6 7.6 0 0 0-2-1.2L14.6 3H9.4L9 5.7a7.6 7.6 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5a7.4 7.4 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-1a7.6 7.6 0 0 0 2 1.2l.4 2.7h5.2l.4-2.7a7.6 7.6 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.06-.4.1-.8.1-1.2Z',
} as const;

export type IconName = keyof typeof assets | keyof typeof strokes;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  if (name in assets) {
    const id = assets[name as keyof typeof assets];
    const assetSize = name === 'menu' || name === 'close' ? 20 : 16;
    if (name === 'invalid') return <img alt="" width={assetSize} height={assetSize} src={`/assets/${id}.svg`} />;
    return (
      <span
        aria-hidden="true"
        className="block shrink-0 bg-current"
        style={{ width: assetSize, height: assetSize, mask: `url(/assets/${id}.svg) center / auto no-repeat` }}
      />
    );
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="shrink-0"
    >
      <path d={strokes[name as keyof typeof strokes]} />
    </svg>
  );
}

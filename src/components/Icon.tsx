import type { IconName } from '../data/views'

const PATHS: Record<IconName | 'map' | 'bag' | 'back-arrow', string[]> = {
  forward: ['M12 4v16M5 11l7-7 7 7'],
  right: ['M4 12h16M13 5l7 7-7 7'],
  left: ['M20 12H4M11 5l-7 7 7 7'],
  back: ['M9 14L4 9l5-5', 'M4 9h10a6 6 0 010 12h-3'],
  'back-arrow': ['M9 14L4 9l5-5', 'M4 9h10a6 6 0 010 12h-3'],
  door: ['M6 3h12v18H6z', 'M14 12h.01'],
  eye: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', 'M12 9a3 3 0 100 6 3 3 0 000-6z'],
  map: ['M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z', 'M9 4v14M15 6v14'],
  bag: ['M4 9h16v11H4z', 'M8 9V6a4 4 0 018 0v3M4 13h16'],
}

export function Icon({ name, size = 18 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}

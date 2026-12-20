const paths = {
  down: 'M6 9l6 6 6-6',
  check: 'M4 13l5 5L20 6',
  forward: 'M2 12h19m-7-7 7 7-7 7',
  jump: 'M12 3v17m-7-7 7 7 7-7',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2',
  download: 'M12 2v13m-6-6 6 6 6-6M3 17v4h18v-4',
  file: 'M3 1h12l6 6v16H3zM15 1v6h6M8 13h8m-8 4h8',
}

export function Icon({ name, size = 18 }: { name: keyof typeof paths, size?: number }) {
  return (
    <svg aria-hidden="true" className={'icon icon-' + name} width={size} height={size}
      viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={name === 'down' || name === 'check' ? 2.8 : 1.9}
      strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

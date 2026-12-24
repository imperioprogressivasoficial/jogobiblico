const s = (d: string, v = 24) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${d}</svg>`;
const l = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
export const I = {
  fome: s(`<path ${l} d="M7 3v7a2.5 2.5 0 0 1-5 0V3M4.5 12.5V21M17 21v-7M17 14c-3 0-4-3-4-6s1.5-5 4-5 4 2 4 5-1 6-4 6Z"/>`),
  banho: s(`<path fill="currentColor" d="M12 2.5c4 5 7 8.400 7 12a7 7 0 0 1-14 0c0-3.600 3-7 7-12Z"/>`),
  alegria: s(`<path fill="currentColor" d="M12 21S3 15.300 3 9.200A4.900 4.900 0 0 1 12 6.500a4.900 4.900 0 0 1 9 2.700C21 15.300 12 21 12 21Z"/>`),
  sono: s(`<path fill="currentColor" d="M20.500 14.500A9 9 0 0 1 9.500 3.500a9 9 0 1 0 11 11Z"/>`),
  quintal: s(`<path fill="currentColor" d="M12 2a6 6 0 0 0-5.700 7.900A4.600 4.600 0 0 0 8 18.700h2.700V22h2.600v-3.300H16a4.600 4.600 0 0 0 1.700-8.800A6 6 0 0 0 12 2Z"/>`),
  orar: s(`<path fill="currentColor" d="M10 2h4v5.500h5.500v4H14V22h-4V11.500H4.500v-4H10Z"/>`),
  pata: s(`<g fill="#8a5230"><ellipse cx="12" cy="15.800" rx="5.200" ry="4.500"/><ellipse cx="5" cy="10.300" rx="2.100" ry="2.800"/><ellipse cx="9.500" cy="6.400" rx="2.100" ry="2.900"/><ellipse cx="14.500" cy="6.400" rx="2.100" ry="2.900"/><ellipse cx="19" cy="10.300" rx="2.100" ry="2.800"/></g>`),
  rua: s(`<path fill="currentColor" d="M12 2.500 2.500 10.500h2.700V21h5v-6h3.600v6h5V10.500h2.700Z"/>`),
  sino: s(`<path fill="currentColor" d="M12 2a1.800 1.800 0 0 0-1.800 1.900C7 4.700 5.300 7.300 5.300 10.500c0 4-1 5.300-2.300 6.500v1.300h18V17c-1.300-1.200-2.300-2.500-2.300-6.500 0-3.200-1.700-5.800-4.900-6.600A1.800 1.800 0 0 0 12 2ZM9.300 19.600a2.700 2.700 0 0 0 5.400 0Z"/>`),
  mao: s(`<path fill="#fff" stroke="#4a2c1a" stroke-width="1.300" stroke-linejoin="round" d="M8.500 11.500V4.200a1.700 1.700 0 0 1 3.400 0v5l.100.900a1.500 1.500 0 0 1 2.900 0v.700a1.500 1.500 0 0 1 2.700.300v.800a1.400 1.400 0 0 1 2.400 1v3.600c0 3.300-2.200 5.700-5.600 5.700-3 0-4.500-1-6-3.300l-3.200-4.700c-1-1.600 1-3.100 2.300-1.800l1 1Z"/>`),
  loja: s(`<path ${l} d="M8.500 3 3 6.500 5 11l2.500-1V21h9V10l2.500 1 2-4.500L15.500 3a3.500 3.500 0 0 1-7 0Z"/>`),
  som: s(`<path fill="currentColor" d="M3 9v6h4l5 4.500v-15L7 9H3Z"/><path ${l} d="M16 8.500a5 5 0 0 1 0 7M18.800 5.800a9 9 0 0 1 0 12.400"/>`),
  mudo: s(`<path fill="currentColor" d="M3 9v6h4l5 4.500v-15L7 9H3Z"/><path ${l} d="m16.500 9.500 5 5m0-5-5 5"/>`),
  fechar: s(`<path ${l} d="m6 6 12 12M18 6 6 18"/>`),
  moeda: s(`<circle cx="12" cy="12" r="10" fill="#f6b51e"/><circle cx="12" cy="12" r="7" fill="#ffd65a"/><path fill="#d98a06" d="M12 7.500c-1.700 0-3.700 1.900-3.700 4.700S10 16.500 12 16.500s3.700-1.500 3.700-4.300S13.700 7.500 12 7.500Z"/>`),
  vida: s(`<path fill="#ff5a68" d="M12 21S3 15.300 3 9.200A4.900 4.900 0 0 1 12 6.500a4.900 4.900 0 0 1 9 2.700C21 15.300 12 21 12 21Z"/>`),
};

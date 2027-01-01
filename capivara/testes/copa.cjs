/** Nos testes: puxa a barrinha das comidas antes de tocar numa delas. `const copa = require('./copa.cjs')` e `await copa(p)`. */
module.exports = async (p) => {
  const abriu = await p.evaluate(() => { const b = document.querySelector('#puxador'); if (!document.querySelector('footer').classList.contains('gaveta') || !b.offsetParent || b.getAttribute('aria-expanded') === 'true') return false; b.click(); return true; });
  if (abriu) await p.waitForTimeout(700); // a fila sobe e assenta
};

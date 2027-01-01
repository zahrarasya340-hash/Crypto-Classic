var CC = globalThis.CC || (globalThis.CC = { ciphers: {} });
CC.clean = s => s.toUpperCase().replace(/[^A-Z]/g, '');
CC.num = c => c.charCodeAt(0) - 65;
CC.chr = n => String.fromCharCode(((n % 26) + 26) % 26 + 65);
CC.need = (v, msg) => { if (!v) throw new Error(msg); return v; };
CC.textKey = k => CC.need(CC.clean(k.text), 'Kunci harus berisi minimal satu huruf A–Z.');

(() => {
  const run = (text, k, sign) => {
    const key = CC.textKey(k);
    return [...text].map((c, i) => CC.chr(CC.num(c) + sign * CC.num(key[i % key.length]))).join('');
  };
  CC.ciphers.vigenere = {
    name: 'Vigenere Cipher', desc: 'Substitusi polialfabetik dengan kunci berulang.',
    encrypt: (t, k) => run(t, k, 1), decrypt: (t, k) => run(t, k, -1),
    info: ['Cipher substitusi polialfabetik 26 huruf.', 'Kunci diulang sepanjang pesan; tiap huruf digeser sebesar huruf kunci.',
      'C = (P + K) mod 26', 'P = (C − K + 26) mod 26', 'Huruf sama bisa menjadi huruf berbeda; rentan analisis Kasiski.', 'ATTACKATDAWN, kunci LEMON → LXFOPVEFRNHR']
  };
})();

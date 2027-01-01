(() => {
  const square = k => [...new Set((CC.textKey(k) + 'ABCDEFGHIKLMNOPQRSTUVWXYZ').replace(/J/g, 'I'))];
  const pairs = t => {
    const s = t.replace(/J/g, 'I'), out = [];
    for (let i = 0; i < s.length;) {
      const a = s[i], b = s[i + 1];
      if (!b || a === b) { out.push(a + (a === 'X' ? 'Q' : 'X')); i++; }
      else { out.push(a + b); i += 2; }
    }
    return out;
  };
  const run = (list, k, d) => {
    const m = square(k);
    return list.map(([a, b]) => {
      const p = m.indexOf(a), q = m.indexOf(b);
      const r = p / 5 | 0, c = p % 5, s = q / 5 | 0, e = q % 5;
      if (r === s) return m[r * 5 + (c + d) % 5] + m[s * 5 + (e + d) % 5];
      if (c === e) return m[(r + d) % 5 * 5 + c] + m[(s + d) % 5 * 5 + e];
      return m[r * 5 + e] + m[s * 5 + c];
    }).join('');
  };
  CC.ciphers.playfair = {
    name: 'Playfair Cipher', desc: 'Substitusi pasangan huruf pada matriks 5×5.', square,
    prepare: t => pairs(t).join(''),
    encrypt: (t, k) => run(pairs(t), k, 1),
    decrypt: (t, k) => {
      const s = t.replace(/J/g, 'I'), list = s.match(/../g) || [];
      CC.need(s.length % 2 === 0 && list.every(p => p[0] !== p[1]), 'Ciphertext Playfair harus berjumlah genap tanpa pasangan huruf kembar.');
      return run(list, k, 4);
    },
    info: ['Cipher digraf dengan matriks 5×5 (I dan J digabung).', 'Huruf kembar dalam satu pasangan disisipi X (XX disisipi Q); jumlah ganjil ditambah X. Huruf sisipan tetap muncul setelah dekripsi.',
      'Baris sama: kanan. Kolom sama: bawah. Persegi: tukar kolom.', 'Baris sama: kiri. Kolom sama: atas. Persegi: tukar kolom.', 'Mengenkripsi dua huruf sekaligus.', 'Kunci PLAYFAIR EXAMPLE, HIDE → BMOD']
  };
})();

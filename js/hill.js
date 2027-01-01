(() => {
  const det = m => m.length === 2 ? m[0][0] * m[1][1] - m[0][1] * m[1][0]
    : m[0].reduce((s, v, j) => s + v * (m[1][(j+1)%3] * m[2][(j+2)%3] - m[1][(j+2)%3] * m[2][(j+1)%3]), 0);
  const inverse = m => {
    const d = CC.mod(det(m)), di = CC.inverse(d);
    CC.need(di, `Matriks tidak invertible mod 26 (det = ${d}). Determinan harus ganjil dan bukan kelipatan 13.`);
    const adj = m.length === 2 ? [[m[1][1], -m[0][1]], [-m[1][0], m[0][0]]]
      : m.map((_, i) => m.map((_, j) => // adjoin = transpos kofaktor
          m[(j+1)%3][(i+1)%3] * m[(j+2)%3][(i+2)%3] - m[(j+1)%3][(i+2)%3] * m[(j+2)%3][(i+1)%3]));
    return adj.map(r => r.map(v => CC.mod(v * di)));
  };
  const mul = (t, m) => {
    const n = m.length; let out = '';
    for (let i = 0; i < t.length; i += n)
      for (const row of m) out += CC.chr(row.reduce((s, v, j) => s + v * CC.num(t[i + j]), 0));
    return out;
  };
  const prepare = (t, k) => t + 'X'.repeat((k.matrix.length - t.length % k.matrix.length) % k.matrix.length);
  CC.ciphers.hill = {
    name: 'Hill Cipher', desc: 'Enkripsi blok dengan perkalian matriks mod 26.', inverse, prepare,
    encrypt: (t, k) => { inverse(k.matrix); return mul(prepare(t, k), k.matrix); },
    decrypt: (t, k) => {
      const inv = inverse(k.matrix);
      CC.need(t.length % k.matrix.length === 0, 'Panjang ciphertext harus kelipatan ukuran matriks.');
      return mul(t, inv);
    },
    info: ['Cipher blok berbasis aljabar linear.', 'Plaintext dibagi menjadi vektor kolom berukuran 2 atau 3, lalu dikalikan matriks kunci. Kekurangan blok diisi X.',
      'C = K · P mod 26', 'P = K⁻¹ · C mod 26', 'K harus invertible mod 26.', 'K = [[3,3],[2,5]]: HELP → HIAT']
  };
})();

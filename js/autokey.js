(() => {
  const run = (text, k, decrypt) => {
    const key = [...CC.textKey(k)];
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const r = CC.chr(CC.num(text[i]) + (decrypt ? -1 : 1) * CC.num(key[i]));
      out += r;
      key.push(decrypt ? r : text[i]); // kelanjutan kunci selalu PLAINTEXT
    }
    return out;
  };
  CC.ciphers.autokey = {
    name: 'Auto-Key Vigenere', desc: 'Kunci awal disambung dengan plaintext.',
    encrypt: (t, k) => run(t, k, false), decrypt: (t, k) => run(t, k, true),
    info: ['Varian Vigenere tanpa pengulangan kunci.', 'Setelah kunci awal habis, huruf plaintext dipakai sebagai kunci. Saat dekripsi, plaintext dibangun satu per satu.',
      'Cᵢ = (Pᵢ + Kᵢ) mod 26', 'Pᵢ = (Cᵢ − Kᵢ + 26) mod 26', 'Tidak periodik, tetapi kunci mengandung pola bahasa.', 'ATTACKATDAWN, kunci QUEENLY → QNXEPVYTWTWP']
  };
})();

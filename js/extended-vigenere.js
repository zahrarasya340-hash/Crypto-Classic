(() => {
  const run = (data, key, sign) => {
    CC.need(key.length, 'Kunci tidak boleh kosong.');
    const out = new Uint8Array(data.length);
    for (let i = 0; i < data.length; i++) out[i] = (data[i] + sign * key[i % key.length] + 256) % 256;
    return out;
  };
  CC.toHex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join(' ').toUpperCase();
  CC.fromHex = s => {
    const h = s.replace(/\s/g, '');
    CC.need(/^([0-9a-f]{2})+$/i.test(h), 'Hex tidak valid: gunakan pasangan 0–9/A–F.');
    return Uint8Array.from(h.match(/../g), x => parseInt(x, 16));
  };
  // Latin-1: satu karakter = satu byte
  CC.toLatin = b => { let s = ''; for (const x of b) s += String.fromCharCode(x); return s; };
  CC.fromLatin = s => Uint8Array.from(s, c => {
    CC.need(c.charCodeAt(0) < 256, 'Ciphertext teks berisi karakter di luar 0–255. Gunakan format Hex.');
    return c.charCodeAt(0);
  });
  CC.ciphers.extended = {
    name: 'Extended Vigenere', desc: 'Vigenere 256 nilai byte, untuk teks dan file biner.', binary: true,
    encrypt: (d, k) => run(d, k.bytes, 1), decrypt: (d, k) => run(d, k.bytes, -1),
    info: ['Vigenere pada rentang byte 0–255.', 'Setiap byte dijumlahkan dengan byte kunci yang berulang. Tidak ada karakter yang dibuang. Teks ketikan dibaca sebagai UTF-8.',
      'C = (P + K) mod 256', 'P = (C − K + 256) mod 256', 'Mendukung semua jenis file; gunakan Hex untuk menyalin ciphertext dengan aman.', '"ABC", kunci "KEY" → 8C 87 9C']
  };
})();

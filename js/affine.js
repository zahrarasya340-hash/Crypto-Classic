(() => {
  CC.mod = (n, m = 26) => ((n % m) + m) % m;
  CC.inverse = a => { for (let x = 1; x < 26; x++) if (CC.mod(a * x) === 1) return x; return null; };
  const params = k => {
    CC.need(/^-?\d+$/.test(k.a) && /^-?\d+$/.test(k.b), 'a dan b harus diisi bilangan bulat.');
    const a = CC.mod(+k.a), b = CC.mod(+k.b), inv = CC.inverse(a);
    CC.need(inv, `a = ${k.a} tidak relatif prima dengan 26. Pilih 1,3,5,7,9,11,15,17,19,21,23, atau 25.`);
    return { a, b, inv };
  };
  const map = (t, f) => [...t].map(c => CC.chr(f(CC.num(c)))).join('');
  CC.ciphers.affine = {
    name: 'Affine Cipher', desc: 'Substitusi linear dengan dua kunci a dan b.',
    encrypt: (t, k) => { const { a, b } = params(k); return map(t, p => a * p + b); },
    decrypt: (t, k) => { const { b, inv } = params(k); return map(t, c => inv * (c - b)); },
    info: ['Cipher substitusi monoalfabetik berbasis fungsi linear.', 'Huruf diubah ke 0–25, dikali a, lalu ditambah b.',
      'C = (aP + b) mod 26', 'P = a⁻¹(C − b) mod 26', 'a harus relatif prima dengan 26.', 'a=5, b=8: AFFINECIPHER → IHHWVCSWFRCP']
  };
})();

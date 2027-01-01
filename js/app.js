const $ = id => document.getElementById(id);
const PAGES = { dashboard: ['Dashboard', 'Ringkasan aplikasi'], history: ['Riwayat', 'Proses yang tersimpan di browser ini'], about: ['Tentang Aplikasi', 'Informasi proyek'] };
const C = CC.ciphers;
let active = 'vigenere', file = null, result = null, loading = 0;

function show(page) {
  const c = C[page];
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + (c ? 'work' : page)));
  document.querySelectorAll('nav button, #tabs button').forEach(b => b.classList.toggle('on', b.dataset.page === page));
  [$('title').textContent, $('desc').textContent] = c ? [c.name, c.desc] : PAGES[page];
  $('side').classList.remove('open');
  $('tabs').hidden = !c;
  if (page === 'history') renderHistory();
  if (c && page !== active) { active = page; reset(); }
}

function keyForm() {
  if (active === 'affine') $('keys').innerHTML = '<label>a <input id="a" type="number" value="5"></label><label>b <input id="b" type="number" value="8"></label>';
  else if (active === 'hill') {
    $('keys').innerHTML = '<label>Ukuran <select id="size"><option value="2">2 × 2</option><option value="3">3 × 3</option></select></label><br><div id="matrix" class="mat"></div><div id="inv" class="mat"></div>';
    $('size').onchange = matrixForm; matrixForm();
  } else {
    $('keys').innerHTML = '<input id="key" placeholder="Masukkan kunci" size="40">' + (active === 'extended' ? ' <select id="keyFmt"><option value="text">Teks</option><option value="hex">Byte (hex)</option></select>' : '') + '<div id="grid" class="mat"></div>';
    if (active === 'playfair') $('key').oninput = () => {
      const k = $('key').value;
      grid($('grid'), CC.clean(k) ? C.playfair.square({ text: k }) : [], 5);
    };
  }
}

function grid(el, values, n) {
  el.style.gridTemplateColumns = `repeat(${n},auto)`;
  el.replaceChildren(...values.map(v => Object.assign(document.createElement('span'), { textContent: v })));
}

function matrixForm() {
  const n = +$('size').value, def = n === 2 ? [3,3,2,5] : [6,24,1,13,16,10,20,17,15];
  $('matrix').style.gridTemplateColumns = `repeat(${n},auto)`;
  $('matrix').innerHTML = def.map((v, i) => `<input type="number" value="${v}" aria-label="Elemen ${i+1}">`).join('');
  $('inv').replaceChildren();
  $('matrix').oninput = () => $('inv').replaceChildren();
}

function readKey() {
  if (active === 'affine') return { a: $('a').value, b: $('b').value, label: `a=${$('a').value}, b=${$('b').value}` };
  if (active === 'hill') {
    const n = +$('size').value;
    const v = [...$('matrix').children].map(i => { CC.need(/^-?\d+$/.test(i.value), 'Isi semua elemen matriks dengan bilangan bulat.'); return CC.mod(+i.value); });
    const matrix = Array.from({ length: n }, (_, r) => v.slice(r * n, r * n + n));
    return { matrix, label: JSON.stringify(matrix) };
  }
  const text = $('key').value;
  CC.need(text, 'Kunci tidak boleh kosong.');
  const k = { text, label: text };
  if (active === 'extended') k.bytes = $('keyFmt').value === 'hex' ? CC.fromHex(text) : new TextEncoder().encode(text);
  return k;
}

const short = s => s.length > 40 ? s.slice(0, 40) + '…' : s;
const preview = s => s.length > 5000 ? s.slice(0, 5000) + `\n… (dipotong; total ${s.length} karakter)` : s;
const utf8 = b => new TextDecoder().decode(b);
// hasil dekripsi ditampilkan sebagai UTF-8, ciphertext sebagai Latin-1
const outText = () => !result.binary ? result.out
  : $('view').value === 'hex' ? CC.toHex(result.out) : result.dec ? utf8(result.out) : CC.toLatin(result.out);

function message(text, error) { $('msg').textContent = text; $('msg').className = error ? 'err' : ''; }
function hideResult() { result = null; $('result').hidden = true; message(''); }

function process(dec) {
  hideResult();
  try {
    CC.need(!loading, 'File masih dibaca, tunggu sebentar.');
    const c = C[active], key = readKey();
    let input, shown;
    if (c.binary) {
      const typed = $('text').value;
      input = file ? file.bytes : $('fmt').value === 'hex' ? CC.fromHex(typed) : dec ? CC.fromLatin(typed) : new TextEncoder().encode(typed);
      shown = file ? `File ${file.name} (${input.length} byte)\n${CC.toHex(input.slice(0, 256))}` : typed;
    } else {
      shown = file ? utf8(file.bytes) : $('text').value;
      input = CC.clean(shown);
    }
    CC.need(input.length, 'Pesan kosong. Ketik pesan atau pilih file (cipher 26 huruf memerlukan huruf A–Z).');
    const out = c[dec ? 'decrypt' : 'encrypt'](input, key);
    result = { out, dec, binary: c.binary, name: file && file.name };

    $('meta').textContent = `${dec ? 'Dekripsi' : 'Enkripsi'} berhasil. Algoritma: ${c.name}. Kunci: ${key.label}`;
    $('rIn').textContent = preview(shown) + (c.binary ? '' : `\n\nSetelah normalisasi:\n${preview(input)}`);
    $('outLabel').textContent = dec ? 'Hasil dekripsi (plaintext)' : 'Ciphertext';
    $('viewBox').hidden = !c.binary;
    $('view').value = dec ? 'text' : 'hex';
    $('rOut').textContent = preview(outText());
    $('verifyBox').hidden = dec;
    if (!dec) {
      const back = c.decrypt(out, key);
      const expected = c.prepare ? c.prepare(input, key) : input;
      const same = c.binary ? back.length === input.length && back.every((v, i) => v === input[i]) : back === expected;
      $('rVer').textContent = (same ? 'Cocok dengan plaintext yang diproses\n' : 'Tidak cocok\n') + preview(c.binary ? utf8(back) : back);
    }
    const brief = v => preview(c.binary ? CC.toHex(v.slice(0, 32)) + (v.length > 32 ? ' …' : '') : v);
    $('sum').textContent = `Plaintext  : ${brief(dec ? out : input)}\nCiphertext : ${brief(dec ? input : out)}\nKunci      : ${key.label}`;
    $('extra').replaceChildren();
    if (active === 'hill') {
      grid($('inv'), c.inverse(key.matrix).flat(), key.matrix.length);
      $('inv').prepend(Object.assign(document.createElement('b'), { textContent: 'Invers K⁻¹ mod 26', style: 'grid-column:1/-1' }));
    }
    $('result').hidden = false;
    CC.history.add({ time: new Date().toLocaleString('id-ID'), algo: c.name, key: short(key.label), op: dec ? 'Dekripsi' : 'Enkripsi',
      input: file ? file.name : short(shown), out: short(c.binary ? CC.toHex(out.slice(0, 20)) : out) });
    renderHistory();
  } catch (e) { message(e.message, true); }
}

function removeFile() {
  loading = 0; file = null; $('file').value = '';
  $('fileInfo').textContent = 'Belum ada file';
  $('removeFile').hidden = true; $('text').disabled = false;
}
function clearAll() { removeFile(); $('text').value = ''; hideResult(); }
function reset() {
  clearAll(); keyForm(); $('menc').checked = true; renderHistory(); $('fmt').value = 'text';
  $('fmtBox').hidden = !C[active].binary;
  $('info').replaceChildren(...['Pengertian', 'Cara kerja', 'Rumus enkripsi', 'Rumus dekripsi', 'Karakteristik', 'Contoh'].flatMap((h, i) =>
    [Object.assign(document.createElement('dt'), { innerHTML: `<b>${h}</b>` }), Object.assign(document.createElement('dd'), { textContent: C[active].info[i] })]));
}

function renderHistory() {
  const all = CC.history.all();
  for (const [id, list] of [['hist', all], ['recent', all.slice(0, 5)]]) {
    $(id).replaceChildren(...list.map((h, i) => {
      const tr = document.createElement('tr');
      for (const v of [i + 1, h.algo, h.op, h.key || '-', h.input, h.out, h.time]) tr.insertCell().textContent = v;
      return tr;
    }));
    if (!list.length) $(id).innerHTML = '<tr><td colspan="7">Belum ada riwayat.</td></tr>';
  }
}

const button = (page, html) => { const b = document.createElement('button'); b.innerHTML = html; b.dataset.page = page; b.onclick = () => show(page); return b; };
const paths = {
  dashboard: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
  vigenere: 'M4 5l8 14 8-14',
  autokey: 'M4 9a8 8 0 0 1 14-3l2 2M20 3v5h-5M20 15a8 8 0 0 1-14 3l-2-2M4 21v-5h5',
  extended: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7',
  playfair: 'M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16',
  affine: 'M4 3v17h17M6 17L19 6',
  hill: 'M8 4H4v16h4M16 4h4v16h-4M9 9h.01M15 9h.01M9 15h.01M15 15h.01',
  history: 'M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 4v4h4',
  about: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7.5h.01'
};
const icons = Object.fromEntries(Object.entries(paths).map(([k, d]) => [k, `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]));
$('nav').append(button('dashboard', icons.dashboard + 'Beranda'), ...Object.keys(C).map(id => button(id, `${icons[id]} ${C[id].name}`)), button('history', icons.history + 'Riwayat'), button('about', icons.about + 'Tentang Aplikasi'));
$('tabs').append(...Object.keys(C).map(id => button(id, `${icons[id]} ${C[id].name}`)));
$('cards').append(...Object.keys(C).map(id => button(id, `${icons[id]} <b>${C[id].name}</b><br>${C[id].desc}`)));

$('file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  removeFile(); hideResult();
  const id = loading = Date.now();
  try {
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (id !== loading) return;
    file = { name: f.name, bytes }; loading = 0;
    $('fileInfo').textContent = `${f.name} (${f.size.toLocaleString('id-ID')} byte)`;
    $('removeFile').hidden = false; $('text').disabled = true;
  } catch { loading = 0; message('File tidak dapat dibaca.', true); }
};
$('removeFile').onclick = () => { removeFile(); hideResult(); };
$('run').onclick = () => process($('mdec').checked);
$('clear').onclick = clearAll;
$('reset').onclick = reset;
$('view').onchange = () => $('rOut').textContent = preview(outText());
$('menu').onclick = () => $('side').classList.toggle('open');
$('wipe').onclick = () => { CC.history.clear(); renderHistory(); };
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(outText()); message('Hasil disalin.'); }
  catch { message('Browser menolak menyalin. Blok teks hasil lalu tekan Ctrl+C.', true); }
};
$('download').onclick = () => {
  const { out, dec, binary, name } = result;
  const filename = !name || !binary ? (dec ? 'hasil-dekripsi.txt' : 'ciphertext.txt')
    : !dec ? name + '.enc' : name.endsWith('.enc') ? name.slice(0, -4) : 'dekripsi-' + name;
  const url = URL.createObjectURL(new Blob([out], { type: 'application/octet-stream' }));
  Object.assign(document.createElement('a'), { href: url, download: binary && !name ? filename.replace('.txt', '.bin') : filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('reuse').onclick = () => {
  const { out, binary } = result;
  clearAll();
  if (binary) $('fmt').value = 'hex';
  $('text').value = binary ? CC.toHex(out) : out;
};

reset(); show('dashboard');

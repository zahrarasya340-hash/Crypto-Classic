# CRYPTOCLASSIC
Implementasi enkripsi dan dekripsi enam algoritma kriptografi klasik (HTML, CSS, JavaScript murni).

## Menjalankan
Ekstrak ZIP, lalu buka `index.html` di Chrome, Edge, atau Firefox. Tidak perlu server, instalasi, atau internet.

## Penggunaan
Pilih algoritma, ketik pesan atau pilih file, isi kunci, pilih mode Enkripsi atau Dekripsi, lalu tekan Proses.
- Cipher 26 huruf membuang angka, spasi, tanda baca, dan karakter non-A–Z. File biner bisa dibaca, tetapi hanya hurufnya yang diproses sehingga file asli tidak dapat dipulihkan. Untuk file biner gunakan Extended Vigenere.
- Extended Vigenere dengan file: pilih mode Enkripsi, Proses, lalu Download (`nama.ext.enc`). Unggah `.enc`, pilih mode Dekripsi dengan kunci sama, Proses, lalu Download.
- Extended Vigenere dengan ketikan: untuk dekripsi, pakai format Hexadecimal agar tidak ada byte yang berubah saat disalin.

## Contoh pengujian
| Algoritma | Plaintext | Kunci | Ciphertext | Hasil dekripsi |
|---|---|---|---|---|
| Vigenere | ATTACKATDAWN | LEMON | LXFOPVEFRNHR | ATTACKATDAWN |
| Auto-Key | ATTACKATDAWN | QUEENLY | QNXEPVYTWTWP | ATTACKATDAWN |
| Extended | ABC | KEY | 8C 87 9C | ABC |
| Playfair | HIDE THE GOLD IN THE TREE STUMP | PLAYFAIR EXAMPLE | BMODZBXDNABEKUDMUIXMMOUVIF | HIDETHEGOLDINTHETREXESTUMP |
| Affine | AFFINECIPHER | a=5, b=8 | IHHWVCSWFRCP | AFFINECIPHER |
| Hill 2×2 | HELP | 3 3 / 2 5 | HIAT | HELP |
| Hill 3×3 | ACT | 6 24 1 / 13 16 10 / 20 17 15 | POH | ACT |

Uji kesalahan: Affine a=13, atau Hill 2 4 / 2 4, harus menampilkan peringatan.

## Struktur
`index.html`, `css/style.css`, `js/` (satu file per algoritma, `history.js`, `app.js`).

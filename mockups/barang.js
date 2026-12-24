// Barang contoh untuk mockup mebel. Nama, harga, dan foto sama dengan src/demo.
// Ukuran l × d × t (cm) sebagian karangan. Scalev tidak punya kolom ukuran,
// jadi di toko asli angka ini harus diisi sendiri oleh pemilik toko.
// Varian: [nama, warna, harga, lebar].
{
  const f = id => `https://cdn.stocksnap.io/img-thumbs/960w/${id}.jpg`;
  const satu = [['Standar']];
  window.BARANG = [
    { slug: 'dipan-laci', nama: 'Dipan Laci', harga: 4350000, jenis: 'kasur', l: 96, d: 206, t: 60, foto: f('EGXWIV409M'), posisi: '14% 50%', ringkas: 'Tempat tidur satu orang dengan laci di bawahnya.', bahan: 'Papan lapis', varian: satu },
    { slug: 'meja-kerja-laci', nama: 'Meja Kerja Laci', harga: 2850000, jenis: 'kerja', l: 140, d: 60, t: 75, foto: f('EGXWIV409M'), posisi: '88% 50%', ringkas: 'Meja panjang dengan laci susun di satu sisi.', bahan: 'Papan lapis', varian: satu },
    { slug: 'kursi-kayu-kuning', nama: 'Kursi Kayu Kuning', harga: 1890000, jenis: 'kursi', l: 66, d: 72, t: 78, foto: f('BI0P6D3WL9'), posisi: '86% 50%', ringkas: 'Rangka kayu dengan dudukan kain kuning.', bahan: 'Kayu dan kain', varian: satu },
    { slug: 'sofa-hijau', nama: 'Sofa Hijau', harga: 5900000, jenis: 'sofa', l: 165, d: 76, t: 82, foto: f('TQNWBTLHLY'), ringkas: 'Sofa dua dudukan warna hijau lembut.', bahan: 'Rangka kayu, kain', varian: satu },
    { slug: 'meja-tamu-putih', nama: 'Meja Tamu Putih', harga: 1650000, jenis: 'meja', l: 80, d: 60, t: 42, foto: f('8JQITZ05LX'), posisi: '75% 50%', ringkas: 'Meja rendah mengilap dengan rangka logam.', bahan: 'Papan lapis, logam', opsi: 'Lebar', varian: [['80 cm', '', 1650000, 80], ['100 cm', '', 1950000, 100]] },
    { slug: 'kursi-lengan-motif', nama: 'Kursi Lengan Motif', harga: 2450000, jenis: 'kursi', l: 72, d: 78, t: 85, foto: f('XCOZ3XTV7M'), posisi: '45% 50%', ringkas: 'Kursi baca berlapis kain motif dengan kaki kayu.', bahan: 'Rangka kayu, kain', varian: satu },
    { slug: 'ranjang-besi', nama: 'Ranjang Besi', harga: 3600000, jenis: 'kasur', l: 164, d: 206, t: 110, foto: f('UJCTKDCTXC'), posisi: '20% 50%', ringkas: 'Kepala ranjang besi lengkung bergaya klasik.', bahan: 'Besi cat bubuk', varian: satu },
    { slug: 'sofa-putih', nama: 'Sofa Putih', harga: 6400000, jenis: 'sofa', l: 155, d: 92, t: 96, foto: f('WP7CVEDSVY'), posisi: '50% 100%', ringkas: 'Sofa empuk dengan sandaran kepala.', bahan: 'Rangka kayu, kulit sintetis', opsi: 'Dudukan', varian: [['2 dudukan', '', 6400000, 155], ['3 dudukan', '', 7800000, 205]] },
    { slug: 'kursi-lengan-abu', nama: 'Kursi Lengan Abu', harga: 2750000, jenis: 'kursi', l: 82, d: 80, t: 84, foto: f('HIH67XC5G0'), posisi: '92% 50%', ringkas: 'Kursi tunggal berkancing dengan busa tebal.', bahan: 'Rangka kayu, kain', varian: satu },
    { slug: 'sofa-abu-panjang', nama: 'Sofa Abu Panjang', harga: 8600000, jenis: 'sofa', l: 230, d: 95, t: 78, foto: f('NF6P1OX124'), posisi: '22% 50%', ringkas: 'Sofa rendah berlapis kain abu untuk ruang luas.', bahan: 'Rangka kayu, kain', varian: satu },
    { slug: 'lampu-meja-kuningan', nama: 'Lampu Meja Kuningan', harga: 540000, jenis: 'kecil', l: 26, d: 26, t: 48, foto: f('CGPGQOOQ4I'), posisi: '30% 40%', ringkas: 'Tiang kuningan dengan kap putih.', bahan: 'Logam', varian: satu },
    { slug: 'vas-putih', nama: 'Vas Putih', harga: 129000, jenis: 'kecil', l: 10, d: 10, t: 18, foto: f('ZKZXT11OGH'), ringkas: 'Bentuk ramping untuk beberapa tangkai bunga.', bahan: 'Keramik', opsi: 'Ukuran', varian: [['Kecil', '', 129000], ['Besar', '', 179000]] },
    { slug: 'vas-botol-hijau', nama: 'Vas Botol Hijau', harga: 159000, jenis: 'kecil', l: 12, d: 12, t: 24, foto: f('JKJS3BCD7N'), ringkas: 'Keramik glasir hijau berleher sempit.', bahan: 'Keramik glasir', opsi: 'Ukuran', varian: [['Kecil', '', 159000], ['Besar', '', 219000]] },
    { slug: 'nampan-kayu-bulat', nama: 'Nampan Kayu Bulat', harga: 210000, jenis: 'kecil', l: 34, d: 34, t: 3, foto: f('M235DH8I3H'), posisi: '50% 60%', ringkas: 'Irisan kayu dengan tepi alami.', bahan: 'Kayu', varian: satu },
    { slug: 'lilin-toples', nama: 'Lilin Toples', harga: 78000, jenis: 'kecil', l: 8, d: 8, t: 10, foto: f('SHPHVPLC7T'), ringkas: 'Lilin beraroma dalam toples bertutup.', bahan: 'Lilin, kaca', opsi: 'Aroma', varian: [['Kayu manis', '', 78000], ['Vanila', '', 78000], ['Kopi', '', 82000]] },
  ].map(p => ({ ...p, ukuran: `${p.l} × ${p.d} × ${p.t} cm` }));
}

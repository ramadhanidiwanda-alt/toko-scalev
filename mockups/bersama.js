// Bagian yang sama untuk semua mockup: produk contoh, gambar, keranjang, dan halaman.
// Mockup mebel memuat barang.js lebih dulu, isinya menggantikan PRODUK di bawah.
// Semua data di sini karangan. Belum ada panggilan ke Scalev.
(() => {
  const PRODUK = window.BARANG || [
    { slug: 'lampu-jamur', nama: 'Lampu Jamur', harga: 420000, kategori: 'Lampu', bentuk: 'lampu', latar: '#1f3a34', tinta: '#eef5ee',
      ringkas: 'Cahaya hangat untuk meja samping.', bahan: 'Baja lapis bubuk', ukuran: '28 × 34 cm',
      varian: [['Jingga', '#e2572b'], ['Gading', '#e6dfcf'], ['Hijau', '#4f7a5f']] },
    { slug: 'vas-lengkung', nama: 'Vas Lengkung', harga: 245000, kategori: 'Dekorasi', bentuk: 'vas', latar: '#dbe6ea', tinta: '#14303f',
      ringkas: 'Leher sempit, cukup untuk satu tangkai.', bahan: 'Keramik glasir', ukuran: '18 × 24 cm',
      varian: [['Biru', '#3f6b8c'], ['Bata', '#b4543a']] },
    { slug: 'cangkir-tanah', nama: 'Cangkir Tanah', harga: 89000, kategori: 'Dapur', bentuk: 'cangkir', latar: '#5a1f1a', tinta: '#fbe6dc',
      ringkas: 'Muat 250 ml, gagangnya lega untuk dua jari.', bahan: 'Tanah liat bakar', ukuran: '9 × 10 cm',
      varian: [['Terakota', '#d98b6a'], ['Abu', '#98a09f'], ['Biru', '#3f6b8c']] },
    { slug: 'teko-air', nama: 'Teko Air', harga: 310000, kategori: 'Dapur', bentuk: 'teko', latar: '#cfd8b8', tinta: '#1d2b20',
      ringkas: 'Satu liter teh untuk satu meja.', bahan: 'Keramik glasir', ukuran: '22 × 19 cm',
      varian: [['Hijau tua', '#2f5a45'], ['Kuning', '#e0ab35']] },
    { slug: 'mangkuk-saji', nama: 'Mangkuk Saji', harga: 135000, kategori: 'Dapur', bentuk: 'mangkuk', latar: '#27406b', tinta: '#eef2fb',
      ringkas: 'Lebar dan rendah, pas untuk buah atau salad.', bahan: 'Keramik glasir', ukuran: '26 × 11 cm',
      varian: [['Kuning', '#e9b949'], ['Putih', '#e8e8e2']] },
    { slug: 'lilin-senja', nama: 'Lilin Senja', harga: 98000, kategori: 'Dekorasi', bentuk: 'lilin', latar: '#3b2a4a', tinta: '#f1eaf7',
      ringkas: 'Aroma kayu manis, menyala sekitar 40 jam.', bahan: 'Lilin kedelai', ukuran: '8 × 10 cm',
      varian: [['Ungu', '#b39cc8'], ['Merah muda', '#dc9a96']] },
    { slug: 'nampan-kayu', nama: 'Nampan Kayu', harga: 175000, kategori: 'Dapur', bentuk: 'nampan', latar: '#ead9c6', tinta: '#3c2413',
      ringkas: 'Bibir rendah supaya gelas tidak tergelincir.', bahan: 'Kayu mahoni', ukuran: '34 cm',
      varian: [['Mahoni', '#a8683f'], ['Gelap', '#5d3a26']] },
    { slug: 'paket-minum-pagi', nama: 'Paket Minum Pagi', harga: 365000, kategori: 'Paket', bentuk: 'paket', latar: '#f0c7bd', tinta: '#3a1a16',
      ringkas: 'Satu teko dan satu cangkir, lebih hemat Rp34.000.', bahan: 'Keramik glasir', ukuran: '2 barang',
      varian: [['Biru', '#3f6b8c'], ['Hijau tua', '#2f5a45']] },
  ];

  const badan = (d, c) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#bayang)"/>`;
  const alas = (y, rx) => `<ellipse cx="200" cy="${y}" rx="${rx}" ry="${rx / 7}" fill="url(#lantai)"/>`;
  const cangkir = c => `<path d="M256 182C322 172 322 262 250 258" fill="none" stroke="${c}" stroke-width="19"/><path d="M256 182C322 172 322 262 250 258" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="19"/>
    ${badan('M120 150V248Q120 304 172 304H208Q260 304 260 248V150Z', c)}<ellipse cx="190" cy="150" rx="70" ry="15" fill="${c}"/><ellipse cx="190" cy="152" rx="61" ry="11" fill="#2b1710" fill-opacity=".72"/>`;
  const teko = c => `<path d="M262 192C348 172 350 292 268 284" fill="none" stroke="${c}" stroke-width="18"/><path d="M262 192C348 172 350 292 268 284" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="18"/>
    ${badan('M128 262C84 248 90 196 54 176L74 160C116 176 104 206 140 214Z', c)}${badan('M140 160C92 196 96 314 146 316H254C304 314 308 196 260 160Z', c)}
    ${badan('M140 162C144 132 256 132 260 162Q200 178 140 162Z', c)}<circle cx="200" cy="128" r="13" fill="${c}"/><circle cx="196" cy="124" r="4" fill="#fff" fill-opacity=".45"/>`;
  const BENTUK = {
    lampu: c => `${alas(322, 118)}${badan('M184 200H216L224 316H176Z', c)}<ellipse cx="200" cy="316" rx="62" ry="12" fill="${c}"/><ellipse cx="200" cy="316" rx="62" ry="12" fill="url(#bayang)"/>
      ${badan('M84 204C84 122 134 78 200 78C266 78 316 122 316 204Z', c)}<ellipse cx="200" cy="204" rx="116" ry="15" fill="#ffe9b8"/><ellipse cx="200" cy="205" rx="80" ry="8" fill="#fffaf0"/>`,
    vas: c => `${alas(324, 108)}<g fill="none" stroke="#5c6b4a" stroke-width="4" stroke-linecap="round"><path d="M201 96C198 66 214 44 226 18"/><path d="M203 66C190 56 182 48 178 34"/></g>
      <g fill="#7d8f62"><ellipse cx="230" cy="20" rx="8" ry="17" transform="rotate(28 230 20)"/><ellipse cx="176" cy="32" rx="8" ry="16" transform="rotate(-28 176 32)"/><ellipse cx="225" cy="52" rx="7" ry="15" transform="rotate(62 225 52)"/></g>
      ${badan('M170 92C176 146 108 168 108 242C108 300 150 326 200 326C250 326 292 300 292 242C292 168 224 146 230 92Z', c)}<ellipse cx="200" cy="92" rx="30" ry="7" fill="${c}"/><ellipse cx="200" cy="92" rx="25" ry="5" fill="#000" fill-opacity=".6"/>`,
    cangkir: c => `${alas(304, 104)}${cangkir(c)}`,
    teko: c => `${alas(316, 126)}${teko(c)}`,
    mangkuk: c => `${alas(306, 112)}${badan('M76 190C78 268 142 308 172 308H228C258 308 322 268 324 190Z', c)}<ellipse cx="200" cy="190" rx="124" ry="27" fill="${c}"/><ellipse cx="200" cy="193" rx="113" ry="22" fill="#000" fill-opacity=".24"/>`,
    lilin: c => `${alas(314, 98)}<path d="M200 60C222 92 216 116 200 116C184 116 178 92 200 60Z" fill="#ffc861"/><path d="M200 84C210 100 207 114 200 114C193 114 190 100 200 84Z" fill="#fff6da"/><path d="M200 112V156" stroke="#2a2222" stroke-width="4"/>
      ${badan('M126 152V292Q126 316 152 316H248Q274 316 274 292V152Z', c)}<ellipse cx="200" cy="152" rx="74" ry="15" fill="${c}"/><ellipse cx="200" cy="154" rx="65" ry="11" fill="#fff" fill-opacity=".5"/><rect x="162" y="208" width="76" height="58" fill="#fff" fill-opacity=".9"/><path d="M176 230H224M184 244H216" stroke="#3a3038" stroke-width="3"/>`,
    nampan: c => `${alas(292, 160)}<ellipse cx="200" cy="252" rx="156" ry="52" fill="${c}"/><ellipse cx="200" cy="252" rx="156" ry="52" fill="url(#bayang)"/><ellipse cx="200" cy="238" rx="156" ry="52" fill="${c}"/><ellipse cx="200" cy="241" rx="138" ry="42" fill="#000" fill-opacity=".17"/>
      <g fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2"><path d="M80 232Q200 216 322 236M70 246Q200 232 330 250M96 262Q200 250 306 264"/></g>`,
    paket: c => `${alas(312, 164)}<g transform="translate(-28 14) scale(.92)">${teko(c)}</g><g transform="translate(218 176) scale(.45)">${cangkir('#d98b6a')}</g>`,
  };

  const rp = n => 'Rp' + n.toLocaleString('id-ID');
  const cari = slug => PRODUK.find(p => p.slug === slug);
  const hargaVarian = (p, v = 0) => p.varian[v][2] ?? p.harga;
  const gambar = (p, v = 0) => p.foto ? `<img class="gambar" src="${p.foto}" alt="${p.nama}" style="object-position:${p.posisi || '50% 50%'}">` : `<svg class="gambar" viewBox="0 0 400 400" role="img" aria-label="${p.nama}, ${p.varian[v][0]}">${BENTUK[p.bentuk](p.varian[v][1])}</svg>`;

  // --- keranjang ---
  const KUNCI = window.BARANG ? 'mockup-keranjang-mebel' : 'mockup-keranjang';
  let isi = {};
  try { isi = JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { /* mulai kosong */ }
  const baris = () => Object.entries(isi).flatMap(([kunci, n]) => {
    const [slug, v] = kunci.split('|'); const p = cari(slug);
    return p && p.varian[v] ? [{ kunci, n, p, v: +v }] : [];
  });
  const jumlah = () => baris().reduce((a, b) => a + b.n, 0);
  const total = () => baris().reduce((a, b) => a + b.n * hargaVarian(b.p, b.v), 0);
  function ubah(kunci, n) {
    const baru = (isi[kunci] || 0) + n;
    if (baru > 0) isi[kunci] = baru; else delete isi[kunci];
    try { localStorage.setItem(KUNCI, JSON.stringify(isi)); } catch { /* tetap jalan tanpa simpan */ }
    gambarKeranjang();
  }

  const htmlBaris = b => `<li class="k-baris"><a class="k-gambar" href="#/produk/${b.p.slug}" tabindex="-1" aria-hidden="true">${gambar(b.p, b.v)}</a>
    <div><strong>${b.p.nama}</strong><span>${b.p.varian[b.v][0]}</span>
    <div class="jumlah"><button data-ubah="${b.kunci}" data-n="-1" aria-label="Kurangi ${b.p.nama}">−</button><output>${b.n}</output><button data-ubah="${b.kunci}" data-n="1" aria-label="Tambah ${b.p.nama}">+</button></div></div>
    <b>${rp(b.n * hargaVarian(b.p, b.v))}</b></li>`;
  function gambarKeranjang() {
    const html = jumlah()
      ? `<ul class="k-daftar">${baris().map(htmlBaris).join('')}</ul><div class="k-kaki"><p><span>Subtotal</span><b>${rp(total())}</b></p><small>Ongkir dihitung saat checkout.</small><a class="tombol" href="#/checkout">Checkout</a></div>`
      : `<p class="k-kosong">Keranjang masih kosong. Barang yang kamu pilih akan muncul di sini.</p>`;
    document.querySelectorAll('[data-keranjang]').forEach(el => { el.innerHTML = html; });
    document.querySelectorAll('[data-jumlah]').forEach(el => { el.textContent = jumlah(); });
    const r = document.querySelector('[data-ringkasan]');
    if (r) r.innerHTML = ringkasan();
  }

  // --- halaman ---
  const htmlDetail = p => `<article class="detail"><div class="detail-gambar">${gambar(p)}</div><div class="detail-info">
    <a class="kembali" href="#/">← Semua barang</a><h1>${p.nama}</h1><p class="harga">${rp(hargaVarian(p))}</p><p class="ringkas">${p.ringkas}</p>
    <fieldset class="varian"${p.varian.length > 1 ? '' : ' hidden'}><legend>${p.opsi || 'Warna'}</legend>${p.varian.map((v, i) => `<label><input type="radio" name="varian" value="${i}" ${i ? '' : 'checked'}>${v[1] ? `<i style="background:${v[1]}"></i>` : ''}${v[0]}</label>`).join('')}</fieldset>
    <button class="tombol" data-tambah="${p.slug}">Tambah ke keranjang</button>
    <dl><div><dt>Bahan</dt><dd>${p.bahan}</dd></div><div><dt>Ukuran</dt><dd>${p.ukuran}</dd></div><div><dt>Stok</dt><dd>Tersedia</dd></div></dl></div></article>`;

  const KIRIM = [['Reguler', '2–4 hari', 18000], ['Kilat', '1 hari', 34000]];
  let kirim = 0;
  // Mockup mebel: pengiriman reguler gratis mulai Rp2.000.000, sama seperti toko.config.ts.
  const ongkir = i => window.BARANG && i === 0 && total() >= 2000000 ? 0 : KIRIM[i][2];
  const BAYAR = window.BARANG ? ['QRIS', 'Virtual account', 'E-wallet', 'Transfer bank', 'COD'] : ['QRIS', 'Virtual account', 'Transfer bank'];
  const ringkasan = () => jumlah()
    ? `<h2>Pesanan</h2><ul>${baris().map(b => `<li><span>${b.n} × ${b.p.nama}, ${b.p.varian[b.v][0]}</span><b>${rp(b.n * hargaVarian(b.p, b.v))}</b></li>`).join('')}</ul>
      <ul><li><span>Subtotal</span><b>${rp(total())}</b></li><li><span>Ongkir</span><b>${rp(ongkir(kirim))}</b></li><li class="total"><span>Total</span><b>${rp(total() + ongkir(kirim))}</b></li></ul><button class="tombol">Buat pesanan</button><p role="status" data-pesan></p>`
    : `<h2>Pesanan</h2><p>Keranjang masih kosong.</p><a class="tombol" href="#/">Lihat barang</a>`;
  const htmlCheckout = () => `<form class="checkout" novalidate><div><a class="kembali" href="#/">← Lanjut belanja</a><h1>Checkout</h1>
    <fieldset><legend>Penerima</legend><label>Nama<input name="nama" autocomplete="off" placeholder="Nama penerima"></label><label>Nomor WhatsApp<input name="wa" inputmode="tel" autocomplete="off" placeholder="08…"></label><label class="lebar">Email<input name="email" type="email" autocomplete="off" placeholder="nama@contoh.com"></label></fieldset>
    <fieldset><legend>Alamat</legend><label>Kecamatan atau kota<input name="lokasi" autocomplete="off" placeholder="Contoh: Cempaka Putih"></label><label>Kode pos<input name="kodepos" inputmode="numeric" autocomplete="off" placeholder="5 angka"></label><label class="lebar">Alamat lengkap<textarea name="alamat" rows="3" placeholder="Jalan, nomor rumah, patokan"></textarea></label></fieldset>
    <fieldset class="opsi"><legend>Pengiriman</legend>${KIRIM.map((k, i) => `<label><input type="radio" name="kirim" value="${i}" ${i === kirim ? 'checked' : ''}><span>${k[0]}<small>${k[1]}</small></span><b>${ongkir(i) ? rp(ongkir(i)) : 'Gratis'}</b></label>`).join('')}</fieldset>
    <fieldset class="opsi"><legend>Pembayaran</legend>${BAYAR.map((m, i) => `<label><input type="radio" name="bayar" ${i ? '' : 'checked'}><span>${m}</span></label>`).join('')}</fieldset>
    </div><aside data-ringkasan>${ringkasan()}</aside></form>`;

  function mulai({ beranda, detail = htmlDetail, setelah = () => {}, laci = () => true }) {
    document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <linearGradient id="bayang"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".26" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient>
      <radialGradient id="lantai"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs></svg>`);
    document.body.insertAdjacentHTML('beforeend', `<dialog id="laci" aria-label="Keranjang"><header><h2>Keranjang</h2><button data-tutup>Tutup</button></header><div data-keranjang></div></dialog>`);
    const utama = document.querySelector('main'); const dialog = document.querySelector('#laci');
    const nama = document.title;
    function tampil() {
      const [, hal, slug] = location.hash.split('/'); const p = hal === 'produk' && cari(slug);
      const halaman = p ? 'detail' : hal === 'checkout' ? 'checkout' : 'beranda';
      document.body.dataset.halaman = halaman;
      utama.innerHTML = p ? detail(p) : halaman === 'checkout' ? htmlCheckout() : beranda();
      document.title = p ? `${p.nama} · ${nama}` : nama;
      if (dialog.open) dialog.close();
      scrollTo(0, 0); gambarKeranjang(); setelah(halaman, p);
    }
    document.addEventListener('click', e => {
      const t = e.target.closest('button, a'); if (!t) { if (e.target === dialog) dialog.close(); return; }
      const d = t.dataset;
      if (d.tambah) {
        const v = d.v ?? (t.closest('.detail')?.querySelector('[name=varian]:checked')?.value || 0);
        ubah(`${d.tambah}|${v}`, 1);
        if (laci()) dialog.showModal();
      }
      if (d.ubah) {
        const induk = t.closest('[data-keranjang]'); ubah(d.ubah, +d.n);
        induk.querySelector(`[data-ubah="${d.ubah}"][data-n="${d.n}"]`)?.focus();
      }
      if ('bukaKeranjang' in d) dialog.showModal();
      if ('tutup' in d) dialog.close();
    });
    document.addEventListener('change', e => {
      if (e.target.name === 'varian') {
        const p = cari(location.hash.split('/')[2]), v = +e.target.value;
        document.querySelector('.detail-gambar').innerHTML = gambar(p, v);
        document.querySelector('.detail-info .harga').textContent = rp(hargaVarian(p, v));
      }
      if (e.target.name === 'kirim') { kirim = +e.target.value; gambarKeranjang(); }
    });
    document.addEventListener('submit', e => {
      e.preventDefault();
      const s = document.querySelector('[data-pesan]');
      if (s) s.textContent = 'Ini masih mockup. Nanti tombol ini membuka halaman bayar dari Scalev.';
    });
    addEventListener('hashchange', tampil); tampil();
  }
  window.Toko = { PRODUK, gambar, rp, cari, mulai, ubah, hargaVarian };
})();

// NusaStat views: hash router plus one renderer per section. Every page
// is reached by a link in the header, and every control on a page works:
// the year picker re-renders the figures, the province search filters the
// table live, column headers sort it, the island buttons filter it, and
// the economy tabs switch panels.

import { META, YEARLY, AGE_GROUPS_2024, PROVINCES, SECTORS_2024, TRADE_2024, HEALTH_2024, EDUCATION_2024, yearlyRow, fmtNum } from './data.js';
import { lineChart, barChart, donutChart } from './charts.js';

const ISLAND = {
  'Jawa Barat': 'Jawa', 'Jawa Timur': 'Jawa', 'Jawa Tengah': 'Jawa', 'Banten': 'Jawa', 'DKI Jakarta': 'Jawa',
  'Sumatera Utara': 'Sumatera', 'Lampung': 'Sumatera', 'Sumatera Selatan': 'Sumatera', 'Riau': 'Sumatera',
  'Sulawesi Selatan': 'Sulawesi',
};

const state = {
  year: 2024,
  query: '',
  sortKey: 'pop',
  sortDir: -1,
  island: 'Semua',
  econTab: 'pdb',
};

const NAV = [
  ['#/', 'Beranda'],
  ['#/penduduk', 'Penduduk'],
  ['#/ekonomi', 'Ekonomi'],
  ['#/kesehatan', 'Kesehatan'],
  ['#/pendidikan', 'Pendidikan'],
  ['#/daerah', 'Daerah'],
  ['#/metodologi', 'Metodologi'],
];

function navHtml(active) {
  return `<header class="site-header"><div class="wrap header-in">
    <a class="brand" href="#/"><span class="brand-mark" aria-hidden="true">N</span><span>Nusa<strong>Stat</strong></span></a>
    <nav class="main-nav" aria-label="Navigasi utama">${NAV.map(([href, label]) => `<a href="${href}"${href === active ? ' aria-current="page" class="active"' : ''}>${label}</a>`).join('')}</nav>
  </div></header>`;
}

function yearPicker() {
  return `<label class="year-picker">Tahun data
    <select id="year-select" aria-label="Pilih tahun data">${META.years.map((y) => `<option value="${y}"${y === state.year ? ' selected' : ''}>${y}</option>`).join('')}</select>
  </label>`;
}

function sourceLine(text) {
  return `<p class="source">Sumber: ${text}</p>`;
}

function kpiCard(value, label, sub) {
  return `<div class="kpi"><p class="kpi-value">${value}</p><p class="kpi-label">${label}</p><p class="kpi-sub">${sub}</p></div>`;
}

function provinceRows() {
  let rows = PROVINCES.map((p) => ({ ...p, island: ISLAND[p.name] ?? 'Lainnya' }));
  if (state.island !== 'Semua') rows = rows.filter((p) => p.island === state.island);
  if (state.query) {
    const q = state.query.toLowerCase();
    rows = rows.filter((p) => p.name.toLowerCase().includes(q));
  }
  const key = state.sortKey;
  rows.sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    if (typeof av === 'string') return state.sortDir * av.localeCompare(bv, 'id');
    return state.sortDir * (av - bv);
  });
  if (!rows.length) return `<tr><td colspan="5" class="empty">Tidak ada provinsi yang cocok dengan “${state.query || state.island}”. Coba kata kunci lain.</td></tr>`;
  return rows.map((p, i) => `<tr>
    <td>${i + 1}</td><td><strong>${p.name}</strong><br><span class="muted">${p.island}</span></td>
    <td class="num">${fmtNum(p.pop)}</td><td class="num">${p.density.toLocaleString('id-ID')}</td><td class="num">${fmtNum(p.gdpShare, 1)}%</td>
  </tr>`).join('');
}

function provinceTable() {
  const arrow = (key) => (state.sortKey === key ? (state.sortDir === 1 ? ' ▲' : ' ▼') : '');
  return `<div class="table-tools">
    <label class="search">Cari provinsi <input id="prov-search" type="search" placeholder="mis. Jawa" value="${state.query}" aria-label="Cari provinsi"></label>
    <div class="chip-row" role="group" aria-label="Filter pulau">
      ${['Semua', 'Jawa', 'Sumatera', 'Sulawesi'].map((isle) => `<button type="button" class="chip${state.island === isle ? ' on' : ''}" data-island="${isle}">${isle}</button>`).join('')}
    </div>
  </div>
  <div class="table-scroll"><table class="data-table">
    <thead><tr>
      <th>#</th>
      <th><button type="button" class="sort" data-sort="name">Provinsi${arrow('name')}</button></th>
      <th class="num"><button type="button" class="sort" data-sort="pop">Penduduk (juta)${arrow('pop')}</button></th>
      <th class="num"><button type="button" class="sort" data-sort="density">Kepadatan (jiwa/km²)${arrow('density')}</button></th>
      <th class="num"><button type="button" class="sort" data-sort="gdpShare">Pangsa PDB (%)${arrow('gdpShare')}</button></th>
    </tr></thead>
    <tbody>${provinceRows()}</tbody>
  </table></div>
  <p class="table-note">Klik judul kolom untuk mengurutkan. 10 provinsi terbesar dari 38 provinsi di Indonesia.</p>`;
}

function viewHome() {
  const row = yearlyRow(state.year);
  const popPoints = YEARLY.map((r) => ({ label: String(r.year), value: r.population }));
  const gdpPoints = YEARLY.map((r) => ({ label: String(r.year), value: r.gdpRp }));
  return `<section class="hero"><div class="wrap">
    <p class="eyebrow">Portal Statistik Indonesia &middot; ${META.sourceName}</p>
    <h1>Statistik Indonesia,<br>dalam satu tempat.</h1>
    <p class="lede">Penduduk, ekonomi, kesehatan, dan pendidikan — angka resmi terbaru dengan sumber dan tahun yang jelas, siap dipakai untuk belajar, bekerja, dan mengambil keputusan.</p>
    <div class="hero-actions">${yearPicker()}<a class="btn" href="#/daerah">Lihat data daerah &rarr;</a></div>
  </div></section>
  <section class="wrap"><div class="kpi-grid">
    ${kpiCard(fmtNum(row.population) + ' jt', 'Penduduk', `Perkiraan pertengahan ${state.year}`)}
    ${kpiCard('Rp' + fmtNum(row.gdpRp, 0) + ' T', 'PDB nominal', `Tumbuh ${fmtNum(row.gdpGrowth, 2)}% di ${state.year}`)}
    ${kpiCard('Rp' + fmtNum(row.gdpPerCapita, 1) + ' jt', 'PDB per kapita', `Tahun ${state.year}`)}
    ${kpiCard(fmtNum(row.inflation, 2) + '%', 'Inflasi (yoy)', `Desember ${state.year}`)}
    ${kpiCard(fmtNum(row.unemployment, 2) + '%', 'Pengangguran terbuka', `Agustus ${state.year}`)}
    ${kpiCard(fmtNum(row.poverty, 2) + '%', 'Penduduk miskin', `September ${state.year}`)}
  </div>
  ${sourceLine(`${META.sourceName}, Berita Resmi Statistik ${state.year}. Ubah tahun di atas untuk melihat angka tahun lain.`)}</section>
  <section class="wrap split">
    <article class="card"><h2>Pertumbuhan penduduk 2019–2024</h2>
      ${lineChart(popPoints, { label: 'Penduduk Indonesia 2019-2024, juta jiwa' })}
      <p>Indonesia bertambah sekitar 14 juta jiwa dalam lima tahun — dari 267,7 juta (2019) menjadi 281,6 juta (2024).</p>
      ${sourceLine('BPS, Proyeksi Penduduk 2020–2024.')}</article>
    <article class="card"><h2>PDB nominal 2019–2024</h2>
      ${lineChart(gdpPoints, { label: 'PDB nominal Indonesia 2019-2024, triliun rupiah' })}
      <p>PDB menembus Rp22.139 triliun pada 2024, pulih penuh dari kontraksi −2,07% di 2020.</p>
      ${sourceLine('BPS, PDB menurut lapangan usaha.')}</article>
  </section>
  <section class="wrap"><article class="card"><h2>Provinsi terpadat penduduknya</h2>
    ${barChart(PROVINCES.slice(0, 6).map((p) => ({ label: p.name, value: p.pop, suffix: ' jt' })), { label: 'Enam provinsi terbesar, juta jiwa, 2024' })}
    <p><a href="#/daerah">Buka tabel lengkap 10 provinsi &rarr;</a></p>
    ${sourceLine('BPS, estimasi penduduk pertengahan 2024.')}</article></section>
  <section class="wrap quick-links"><h2>Jelajahi berdasarkan topik</h2><div class="link-grid">
    <a href="#/penduduk"><strong>Penduduk</strong><span>Struktur umur &amp; sebaran daerah</span></a>
    <a href="#/ekonomi"><strong>Ekonomi</strong><span>PDB, sektor &amp; perdagangan</span></a>
    <a href="#/kesehatan"><strong>Kesehatan</strong><span>Harapan hidup &amp; stunting</span></a>
    <a href="#/pendidikan"><strong>Pendidikan</strong><span>Melek huruf &amp; lama sekolah</span></a>
  </div></section>`;
}

function viewPenduduk() {
  const row = yearlyRow(state.year);
  const ageSlices = AGE_GROUPS_2024.map((g, i) => ({ label: `${g.group} — ${g.note}`, value: g.share, color: ['#0e7c6b', '#2f5d7a', '#e8a317'][i] }));
  return `<section class="wrap page-head"><h1>Penduduk</h1>
    <p class="lede">Siapa tinggal di mana, dan bagaimana komposisinya berubah.</p>${yearPicker()}</section>
  <section class="wrap"><div class="kpi-grid">
    ${kpiCard(fmtNum(row.population) + ' jt', 'Total penduduk', `${state.year}, perkiraan BPS`)}
    ${kpiCard('147', 'Jiwa per km²', 'Kepadatan nasional 2024')}
    ${kpiCard('68,0%', 'Usia produktif', '15–64 tahun, 2024')}
    ${kpiCard('38', 'Provinsi', 'Termasuk 4 provinsi baru di Papua')}
  </div></section>
  <section class="wrap split">
    <article class="card"><h2>Pertumbuhan penduduk 2019–2024</h2>
      ${lineChart(YEARLY.map((r) => ({ label: String(r.year), value: r.population })), { label: 'Penduduk 2019-2024' })}
      ${sourceLine('BPS, Proyeksi Penduduk.')}</article>
    <article class="card"><h2>Struktur umur 2024</h2>
      ${donutChart(ageSlices, { centre: '68,0%', centreSub: 'usia produktif', label: 'Struktur umur penduduk 2024' })}
      <p>Dua dari tiga penduduk Indonesia berada di usia produktif — bonus demografi yang puncaknya diperkirakan pada 2030-an.</p>
      ${sourceLine('BPS, Sensus Penduduk 2020 &amp; proyeksi 2024.')}</article>
  </section>
  <section class="wrap"><article class="card"><h2>Provinsi terbesar</h2>${provinceTable()}${sourceLine('BPS, estimasi penduduk pertengahan 2024.')}</article></section>`;
}

function viewEkonomi() {
  const row = yearlyRow(state.year);
  const pdbPanel = `<div class="kpi-grid">
    ${kpiCard('Rp' + fmtNum(row.gdpRp, 0) + ' T', 'PDB nominal', `Tahun ${state.year}`)}
    ${kpiCard(fmtNum(row.gdpGrowth, 2) + '%', 'Pertumbuhan ekonomi', `Tahun ${state.year} (yoy)`)}
    ${kpiCard('Rp' + fmtNum(row.gdpPerCapita, 1) + ' jt', 'PDB per kapita', `Tahun ${state.year}`)}
    ${kpiCard(fmtNum(row.inflation, 2) + '%', 'Inflasi', `Desember ${state.year} (yoy)`)}
  </div>
  <div class="split">
    <article class="card"><h2>Pertumbuhan ekonomi 2019–2024</h2>
      ${lineChart(YEARLY.map((r) => ({ label: String(r.year), value: r.gdpGrowth })), { label: 'Pertumbuhan ekonomi 2019-2024, persen' })}
      ${sourceLine('BPS, pertumbuhan PDB riil.')}</article>
    <article class="card"><h2>PDB menurut sektor 2024</h2>
      ${barChart(SECTORS_2024.map((s) => ({ label: s.sector, value: s.share, suffix: '%' })), { label: 'Pangsa PDB menurut sektor 2024' })}
      ${sourceLine('BPS, PDB atas dasar harga berlaku.')}</article>
  </div>`;
  const tradePanel = `<div class="kpi-grid">
    ${kpiCard('US$' + fmtNum(TRADE_2024.exports, 1) + ' M', 'Ekspor 2024', TRADE_2024.topExport)}
    ${kpiCard('US$' + fmtNum(TRADE_2024.imports, 1) + ' M', 'Impor 2024', 'Bahan baku &amp; barang modal')}
    ${kpiCard('US$' + fmtNum(TRADE_2024.surplus, 1) + ' M', 'Surplus dagang', 'Neraca perdagangan 2024')}
    ${kpiCard(fmtNum(row.unemployment, 2) + '%', 'Pengangguran', `Agustus ${state.year}`)}
  </div>
  <article class="card"><h2>Perdagangan luar negeri</h2>
    <p>Indonesia mencatat surplus perdagangan <strong>US$31,0 miliar</strong> pada 2024 — tahun kelima berturut-turut surplus sejak 2020. Mitra dagang terbesar: ${TRADE_2024.topPartner}. Komoditas ekspor utama: ${TRADE_2024.topExport.toLowerCase()}.</p>
    <p>Pengangguran terbuka turun ke <strong>${fmtNum(row.unemployment, 2)}%</strong> pada Agustus ${state.year}, terendah sejak sebelum pandemi, sementara penduduk miskin tercatat <strong>${fmtNum(row.poverty, 2)}%</strong> pada September ${state.year}.</p>
    ${sourceLine('BPS, Statistik Perdagangan Luar Negeri &amp; Sakernas 2024.')}</article>`;
  return `<section class="wrap page-head"><h1>Ekonomi</h1>
    <p class="lede">Seberapa besar ekonominya, dari mana datangnya, dan ke mana barangnya pergi.</p>${yearPicker()}</section>
  <section class="wrap"><div class="tabs" role="tablist" aria-label="Topik ekonomi">
    <button type="button" role="tab" class="${state.econTab === 'pdb' ? 'on' : ''}" data-tab="pdb" aria-selected="${state.econTab === 'pdb'}">Pertumbuhan &amp; PDB</button>
    <button type="button" role="tab" class="${state.econTab === 'dagang' ? 'on' : ''}" data-tab="dagang" aria-selected="${state.econTab === 'dagang'}">Perdagangan &amp; tenaga kerja</button>
  </div>
  <div class="tab-panel">${state.econTab === 'pdb' ? pdbPanel : tradePanel}</div></section>`;
}

function viewKesehatan() {
  return `<section class="wrap page-head"><h1>Kesehatan</h1>
    <p class="lede">Berapa lama orang hidup sehat, dan seberapa jauh layanan kesehatan menjangkau.</p>${yearPicker()}</section>
  <section class="wrap"><div class="kpi-grid">
    ${kpiCard(fmtNum(HEALTH_2024.lifeExpectancy, 2) + ' thn', 'Harapan hidup', 'Angka harapan hidup 2024')}
    ${kpiCard(fmtNum(HEALTH_2024.stunting, 1) + '%', 'Stunting balita', 'SSGI 2024 — turun dari 27,7% (2019)')}
    ${kpiCard(fmtNum(HEALTH_2024.infantMortality, 1), 'Kematian bayi /1.000', 'Per 1.000 kelahiran hidup, 2024')}
    ${kpiCard(HEALTH_2024.hospitals.toLocaleString('id-ID'), 'Rumah sakit', 'Seluruh Indonesia, 2024')}
  </div></section>
  <section class="wrap split">
    <article class="card"><h2>Stunting terus turun</h2>
      ${lineChart(HEALTH_2024.stuntingSeries.map((s) => ({ label: String(s.year), value: s.value })), { label: 'Prevalensi stunting balita, persen' })}
      <p>Prevalensi stunting turun 7,9 poin dalam lima tahun, tapi masih hampir 1 dari 5 balita.</p>
      ${sourceLine('Kementerian Kesehatan, SSGI 2019–2024.')}</article>
    <article class="card"><h2>Fasilitas &amp; tenaga kesehatan</h2>
      <dl class="facts">
        <div><dt>Puskesmas</dt><dd>${HEALTH_2024.puskesmas.toLocaleString('id-ID')} unit</dd></div>
        <div><dt>Rumah sakit</dt><dd>${HEALTH_2024.hospitals.toLocaleString('id-ID')} unit</dd></div>
        <div><dt>Dokter</dt><dd>${HEALTH_2024.doctorsPer100k} per 100.000 penduduk</dd></div>
        <div><dt>Harapan hidup</dt><dd>${fmtNum(HEALTH_2024.lifeExpectancy, 2)} tahun</dd></div>
      </dl>
      <p>Angka harapan hidup naik dari 71,6 tahun (2020) menjadi 74,2 tahun (2024) seiring membaiknya layanan dasar.</p>
      ${sourceLine('BPS &amp; Kementerian Kesehatan, Profil Kesehatan Indonesia 2024.')}</article>
  </section>`;
}

function viewPendidikan() {
  const e = EDUCATION_2024;
  return `<section class="wrap page-head"><h1>Pendidikan</h1>
    <p class="lede">Siapa bisa membaca, berapa lama sekolah, dan berapa banyak yang lanjut.</p>${yearPicker()}</section>
  <section class="wrap"><div class="kpi-grid">
    ${kpiCard(fmtNum(e.literacy, 1) + '%', 'Melek huruf 15+', `Tahun ${e.literacyYear}`)}
    ${kpiCard(fmtNum(e.meanSchooling, 2) + ' thn', 'Rata-rata lama sekolah', 'Penduduk 25+, 2024')}
    ${kpiCard(fmtNum(e.expectedSchooling, 2) + ' thn', 'Harapan lama sekolah', 'Anak usia sekolah, 2024')}
    ${kpiCard(e.universities.toLocaleString('id-ID'), 'Perguruan tinggi', 'Aktif di seluruh Indonesia')}
  </div></section>
  <section class="wrap split">
    <article class="card"><h2>Partisipasi sekolah (APM) 2024</h2>
      ${barChart([
        { label: 'SD / sederajat', value: e.netEnrolmentSD, suffix: '%' },
        { label: 'SMP / sederajat', value: e.netEnrolmentSMP, suffix: '%' },
        { label: 'SMA / sederajat', value: e.netEnrolmentSMA, suffix: '%' },
      ], { label: 'Angka partisipasi murni menurut jenjang, 2024' })}
      <p>Hampir semua anak usia SD bersekolah, tapi 3 dari 10 anak usia SMA tidak lagi di bangku sekolah.</p>
      ${sourceLine('BPS, Statistik Pendidikan 2024.')}</article>
    <article class="card"><h2>Membaca data pendidikan</h2>
      <p><strong>Melek huruf 96,5%</strong> berarti sekitar 3–4 dari 100 penduduk usia 15 tahun ke atas belum bisa membaca dan menulis — sebagian besar tinggal di daerah pedesaan dan kelompok usia tua.</p>
      <p><strong>Rata-rata lama sekolah 9,05 tahun</strong> setara dengan tamat SMP. Targetnya: 12 tahun, setara tamat SMA.</p>
      <p><strong>Harapan lama sekolah 13,21 tahun</strong> menunjukkan anak yang masuk sekolah hari ini diperkirakan menempuh pendidikan hingga tingkat diploma.</p>
      ${sourceLine('BPS, Indikator Pendidikan &amp; IPM 2024.')}</article>
  </section>`;
}

function viewDaerah() {
  return `<section class="wrap page-head"><h1>Daerah</h1>
    <p class="lede">Bandingkan provinsi: penduduk, kepadatan, dan pangsa ekonominya.</p></section>
  <section class="wrap"><article class="card"><h2>10 provinsi terbesar, 2024</h2>
    ${provinceTable()}
    ${sourceLine('BPS, estimasi penduduk pertengahan 2024; pangsa PDB atas dasar harga berlaku.')}</article></section>
  <section class="wrap"><article class="card"><h2>Yang perlu diperhatikan</h2>
    <p><strong>Jawa menampung 56% penduduk</strong> di 7% luas daratan — kepadatan DKI Jakarta (16.147 jiwa/km²) lebih dari 100 kali rata-rata nasional.</p>
    <p><strong>DKI Jakarta</strong> menyumbang 16,9% PDB nasional dengan hanya 3,8% penduduk — pusat jasa keuangan dan pemerintahan.</p>
    <p><strong>Kalimantan, Sulawesi, dan Papua</strong> luas tapi jarang penduduk: tantangannya pemerataan layanan, bukan kepadatan.</p>
  </article></section>`;
}

function viewMetodologi() {
  return `<section class="wrap page-head"><h1>Metodologi &amp; sumber</h1>
    <p class="lede">Dari mana angka-angka di situs ini berasal, dan bagaimana membacanya.</p></section>
  <section class="wrap"><article class="card"><h2>Sumber data</h2>
    <dl class="facts">
      <div><dt>Penduduk &amp; demografi</dt><dd>BPS — Sensus Penduduk 2020, Proyeksi Penduduk, Statistik Indonesia</dd></div>
      <div><dt>Ekonomi &amp; perdagangan</dt><dd>BPS — Berita Resmi Statistik, PDB menurut lapangan usaha, Statistik Perdagangan</dd></div>
      <div><dt>Kesehatan</dt><dd>Kementerian Kesehatan — SSGI 2019–2024, Profil Kesehatan Indonesia; BPS — IPM</dd></div>
      <div><dt>Pendidikan</dt><dd>BPS — Statistik Pendidikan, Indikator Pendidikan, IPM 2024</dd></div>
    </dl>
    <h2>Catatan pembaca</h2>
    <ul class="notes">
      <li>Angka 2024 adalah angka resmi terakhir yang dirilis BPS sampai situs ini dibuat (November 2026); angka dapat direvisi pada rilis berikutnya.</li>
      <li>Pemilih tahun mengubah kartu indikator dan grafik tren; angka sektoral dan daerah memakai tahun rilis terakhirnya (2024).</li>
      <li>Seluruh angka dibulatkan untuk dibaca di layar; nilai aslinya ada di publikasi sumber yang disebut di bawah setiap grafik.</li>
      <li>NusaStat adalah situs independen buatan penggemar data — bukan situs resmi BPS. Untuk data mentah, unduh langsung dari publikasi BPS.</li>
    </ul>
    <p><a href="#/">Kembali ke Beranda &rarr;</a></p>
  </article></section>`;
}

const ROUTES = {
  '/': viewHome,
  '/penduduk': viewPenduduk,
  '/ekonomi': viewEkonomi,
  '/kesehatan': viewKesehatan,
  '/pendidikan': viewPendidikan,
  '/daerah': viewDaerah,
  '/metodologi': viewMetodologi,
};

export function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : '/';
}

export function render() {
  const route = currentRoute();
  const view = ROUTES[route]();
  const app = document.getElementById('app');
  app.innerHTML = navHtml('#' + route) + `<main>${view}</main>` + footerHtml();
  bindControls();
  window.scrollTo(0, 0);
}

function footerHtml() {
  return `<footer class="site-footer"><div class="wrap">
    <p><strong>NusaStat</strong> — portal statistik Indonesia yang independen. Angka dari ${META.sourceName} dan Kementerian Kesehatan; situs ini bukan publikasi resmi pemerintah.</p>
    <p><a href="#/metodologi">Metodologi &amp; sumber</a> &middot; Data terakhir diperbarui ${META.updated} &middot; Semua grafik digambar dari data di situs ini, tanpa unduhan eksternal.</p>
  </div></footer>`;
}

function bindControls() {
  const yearSelect = document.getElementById('year-select');
  if (yearSelect) yearSelect.addEventListener('change', (event) => { state.year = Number(event.target.value); render(); });
  const search = document.getElementById('prov-search');
  if (search) search.addEventListener('input', (event) => { state.query = event.target.value; renderTableOnly(); });
  document.querySelectorAll('[data-island]').forEach((btn) => btn.addEventListener('click', () => { state.island = btn.dataset.island; render(); }));
  document.querySelectorAll('[data-sort]').forEach((btn) => btn.addEventListener('click', () => {
    const key = btn.dataset.sort;
    if (state.sortKey === key) state.sortDir *= -1;
    else { state.sortKey = key; state.sortDir = key === 'name' ? 1 : -1; }
    render();
  }));
  document.querySelectorAll('[data-tab]').forEach((btn) => btn.addEventListener('click', () => { state.econTab = btn.dataset.tab; render(); }));
}

// Re-render only the table body while typing, so the search box keeps focus.
function renderTableOnly() {
  const tbody = document.querySelector('.data-table tbody');
  if (tbody) tbody.innerHTML = provinceRows();
}

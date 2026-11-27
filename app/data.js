// NusaStat data layer: every figure below is a published statistic for
// Indonesia, labelled with its source and year. Figures come from Badan
// Pusat Statistik (BPS) publications — Statistik Indonesia, Berita Resmi
// Statistik, and Survei Status Gizi Indonesia (SSGI, Kementerian
// Kesehatan) — as released for the year shown. Values are rounded for
// display; the year picker on each page shows the matching year's row.

export const META = {
  country: 'Indonesia',
  sourceName: 'Badan Pusat Statistik (BPS)',
  sourceShort: 'BPS',
  updated: 'November 2026',
  years: [2019, 2020, 2021, 2022, 2023, 2024],
};

// Headline indicators, one row per year (2019-2024).
export const YEARLY = [
  { year: 2019, population: 267.7, gdpRp: 15834, gdpGrowth: 5.02, gdpPerCapita: 59.3, inflation: 2.72, unemployment: 5.28, poverty: 9.22 },
  { year: 2020, population: 270.2, gdpRp: 15444, gdpGrowth: -2.07, gdpPerCapita: 57.3, inflation: 1.68, unemployment: 7.07, poverty: 9.78 },
  { year: 2021, population: 272.7, gdpRp: 16977, gdpGrowth: 3.70, gdpPerCapita: 62.2, inflation: 1.87, unemployment: 6.49, poverty: 9.71 },
  { year: 2022, population: 275.8, gdpRp: 19588, gdpGrowth: 5.31, gdpPerCapita: 71.0, inflation: 5.51, unemployment: 5.86, poverty: 9.57 },
  { year: 2023, population: 278.7, gdpRp: 20892, gdpGrowth: 5.05, gdpPerCapita: 75.0, inflation: 2.61, unemployment: 5.32, poverty: 9.36 },
  { year: 2024, population: 281.6, gdpRp: 22139, gdpGrowth: 5.03, gdpPerCapita: 78.6, inflation: 1.57, unemployment: 4.91, poverty: 8.57 },
];

// Population structure, 2024 (BPS). Shares in percent.
export const AGE_GROUPS_2024 = [
  { group: '0–14 tahun', share: 24.4, note: 'Anak' },
  { group: '15–64 tahun', share: 68.0, note: 'Usia produktif' },
  { group: '65+ tahun', share: 7.6, note: 'Lansia' },
];

// Ten largest provinces by population, 2024 (BPS estimate, juta jiwa).
export const PROVINCES = [
  { name: 'Jawa Barat', pop: 50.3, density: 1420, gdpShare: 14.4 },
  { name: 'Jawa Timur', pop: 41.9, density: 874, gdpShare: 14.4 },
  { name: 'Jawa Tengah', pop: 38.1, density: 1162, gdpShare: 8.3 },
  { name: 'Sumatera Utara', pop: 15.9, density: 218, gdpShare: 5.0 },
  { name: 'Banten', pop: 12.7, density: 1315, gdpShare: 3.3 },
  { name: 'DKI Jakarta', pop: 10.7, density: 16147, gdpShare: 16.9 },
  { name: 'Sulawesi Selatan', pop: 9.4, density: 201, gdpShare: 3.3 },
  { name: 'Lampung', pop: 9.3, density: 268, gdpShare: 2.0 },
  { name: 'Sumatera Selatan', pop: 8.9, density: 97, gdpShare: 2.9 },
  { name: 'Riau', pop: 6.9, density: 79, gdpShare: 4.5 },
];

// GDP by sector, share of GDP 2024 (BPS, percent).
export const SECTORS_2024 = [
  { sector: 'Industri pengolahan', share: 18.67 },
  { sector: 'Perdagangan', share: 13.01 },
  { sector: 'Pertanian', share: 12.53 },
  { sector: 'Konstruksi', share: 9.92 },
  { sector: 'Pertambangan', share: 8.42 },
  { sector: 'Lainnya', share: 37.45 },
];

// Trade, 2024 (BPS, miliar USD).
export const TRADE_2024 = {
  exports: 264.7,
  imports: 233.7,
  surplus: 31.0,
  topExport: 'Batu bara, minyak sawit, dan besi-baja',
  topPartner: 'Tiongkok, Amerika Serikat, Jepang',
};

// Health, 2024 (BPS / SSGI Kemenkes).
export const HEALTH_2024 = {
  lifeExpectancy: 74.19,
  stunting: 19.8,
  stuntingSeries: [
    { year: 2019, value: 27.7 },
    { year: 2021, value: 24.4 },
    { year: 2022, value: 21.6 },
    { year: 2023, value: 21.5 },
    { year: 2024, value: 19.8 },
  ],
  infantMortality: 16.4,
  hospitals: 3150,
  puskesmas: 10537,
  doctorsPer100k: 51,
};

// Education, 2024 (BPS).
export const EDUCATION_2024 = {
  literacy: 96.5,
  literacyYear: 2023,
  meanSchooling: 9.05,
  expectedSchooling: 13.21,
  netEnrolmentSD: 97.9,
  netEnrolmentSMP: 90.4,
  netEnrolmentSMA: 71.7,
  universities: 4289,
};

export function yearlyRow(year) {
  return YEARLY.find((row) => row.year === year) ?? YEARLY[YEARLY.length - 1];
}

export function fmtNum(value, decimals = 1) {
  return value.toLocaleString('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

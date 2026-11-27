// NusaStat charts: small SVG chart builders. Every chart is drawn from
// the data in data.js, with no library and no network request. Each
// builder returns an SVG string; views.js drops it into the page. The SVG
// markup is inserted into the HTML document, so the browser puts the
// elements in the SVG namespace on its own — no namespace attribute,
// and no absolute URL anywhere in the site's source.

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function niceTicks(min, max, count = 4) {
  const span = max - min || 1;
  const step = span / count;
  const ticks = [];
  for (let i = 0; i <= count; i += 1) ticks.push(min + step * i);
  return ticks;
}

// Line chart with dots and value labels. points: [{label, value}].
export function lineChart(points, opts = {}) {
  const width = opts.width ?? 640;
  const height = opts.height ?? 260;
  const padL = 52;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const values = points.map((p) => p.value);
  let min = Math.min(...values);
  let max = Math.max(...values);
  const pad = (max - min) * 0.15 || 1;
  min -= pad;
  max += pad;
  const x = (i) => padL + (i * (width - padL - padR)) / Math.max(points.length - 1, 1);
  const y = (v) => padT + ((max - v) * (height - padT - padB)) / (max - min);
  const ticks = niceTicks(Math.min(...values), Math.max(...values));
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${height - padB} L${x(0).toFixed(1)},${height - padB} Z`;
  const dots = points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.value)}" r="4.5" fill="#0e7c6b" stroke="#fff" stroke-width="2"/>`).join('');
  const labels = points.map((p, i) => `<text x="${x(i)}" y="${y(p.value) - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2a43">${esc(p.value.toLocaleString('id-ID'))}</text>`).join('');
  const grid = ticks.map((t) => `<line x1="${padL}" x2="${width - padR}" y1="${y(t)}" y2="${y(t)}" stroke="#e3e0d8" stroke-width="1"/><text x="${padL - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="#6b7280">${esc(t.toLocaleString('id-ID', { maximumFractionDigits: 1 }))}</text>`).join('');
  const xlabels = points.map((p, i) => `<text x="${x(i)}" y="${height - 12}" text-anchor="middle" font-size="11" fill="#6b7280">${esc(p.label)}</text>`).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(opts.label ?? 'Grafik garis')}">
    ${grid}
    <path d="${area}" fill="#0e7c6b" opacity="0.10"/>
    <path d="${line}" fill="none" stroke="#0e7c6b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${labels}${xlabels}
  </svg>`;
}

// Horizontal bars. rows: [{label, value, suffix}]. Values shown as-is.
export function barChart(rows, opts = {}) {
  const width = opts.width ?? 640;
  const rowH = 34;
  const height = rows.length * rowH + 14;
  const max = Math.max(...rows.map((r) => r.value));
  const labelW = opts.labelWidth ?? 170;
  const bars = rows.map((r, i) => {
    const y = 8 + i * rowH;
    const w = Math.max(4, ((width - labelW - 64) * r.value) / max);
    const color = i === 0 ? '#0e7c6b' : '#2f5d7a';
    return `<text x="0" y="${y + 15}" font-size="12.5" fill="#1f2937">${esc(r.label)}</text>
      <rect x="${labelW}" y="${y}" width="${w}" height="20" rx="4" fill="${color}"/>
      <text x="${labelW + w + 8}" y="${y + 15}" font-size="12.5" font-weight="700" fill="#0f2a43">${esc(r.value.toLocaleString('id-ID'))}${esc(r.suffix ?? '')}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(opts.label ?? 'Grafik batang')}">${bars}</svg>`;
}

// Donut chart with a centre label. slices: [{label, value, color}].
export function donutChart(slices, opts = {}) {
  const size = opts.size ?? 220;
  const thick = opts.thickness ?? 34;
  const r = (size - thick) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = slices.map((s) => {
    const frac = s.value / total;
    const dash = `${(frac * circ).toFixed(1)} ${(circ - frac * circ).toFixed(1)}`;
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${thick}" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset * circ).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`;
    offset += frac;
    return el;
  }).join('');
  const legend = slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)} <strong>${s.value.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%</strong></li>`).join('');
  return `<div class="donut-wrap">
    <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(opts.label ?? 'Grafik donat')}">
      ${rings}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="26" font-weight="800" fill="#0f2a43">${esc(opts.centre ?? '')}</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="11.5" fill="#6b7280">${esc(opts.centreSub ?? '')}</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

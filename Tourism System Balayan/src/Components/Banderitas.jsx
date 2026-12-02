// Fiesta banderitas (bunting): the one decorative motif of the site, taken from the
// Parada ng Lechon street photo. Drawn once as an SVG tile and repeated across the width.
const COLORS = ['#e0313f', '#f5b43c', '#0e5a75', '#ffffff', '#2f8a5b'];
const W = 200;
const SAG = 12;
const y = (x) => {
  const t = x / W;
  return 3 + 2 * SAG * t * (1 - t);
};
const r = (n) => n.toFixed(1);

const flags = COLORS.map((fill, i) => {
  const cx = 20 + i * 40;
  const left = cx - 13;
  const right = cx + 13;
  return `<path d="M${r(left)} ${r(y(left))}L${r(right)} ${r(y(right))}L${cx} ${r(y(cx) + 22)}Z" fill="${fill}" stroke="#14252c" stroke-opacity=".14"/>`;
}).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="36" viewBox="0 0 ${W} 36"><path d="M0 3Q${W / 2} ${3 + SAG * 2} ${W} 3" fill="none" stroke="#14252c" stroke-opacity=".4"/>${flags}</svg>`;
const tile = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

export default function Banderitas({ className = '' }) {
  return <div className={`banderitas ${className}`} style={{ backgroundImage: tile }} aria-hidden="true" />;
}

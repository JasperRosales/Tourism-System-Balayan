// Simpleng SVG charts (walang dagdag na npm package). May axis, labels at tooltip kapag hinover o pinindot.
import { useState } from 'react';

const W = 640;
const H = 280;
const PAD = { top: 20, right: 16, bottom: 44, left: 48 };
const INNER_W = W - PAD.left - PAD.right;
const INNER_H = H - PAD.top - PAD.bottom;

// Pumipili ng buong bilang na hakbang sa y-axis (1, 2, 5, 10, 20, 50...) na hindi lalampas sa 5 guhit
function axisScale(max) {
  const m = Math.max(max, 1);
  for (let p = 1; ; p *= 10) {
    for (const s of [1, 2, 5]) {
      const step = s * p;
      if (Math.ceil(m / step) <= 5) return { step, top: Math.ceil(m / step) * step };
    }
  }
}

function Tooltip({ x, y, lines }) {
  const width = Math.max(...lines.map((l) => l.length)) * 6.8 + 18;
  const height = lines.length * 16 + 12;
  const left = Math.min(Math.max(x - width / 2, 4), W - width - 4);
  const top = y - height - 12 < 4 ? y + 14 : y - height - 12;

  return (
    <g pointerEvents="none">
      <rect x={left} y={top} width={width} height={height} rx="6" className="chart-tip-box" />
      {lines.map((line, i) => (
        <text key={line} x={left + 9} y={top + 18 + i * 16} className={i === 0 ? 'chart-tip-title' : 'chart-tip-text'}>
          {line}
        </text>
      ))}
    </g>
  );
}

function Axes({ top, step, yTitle }) {
  const ticks = [];
  for (let t = 0; t <= top; t += step) ticks.push(t);
  const y = (v) => PAD.top + INNER_H - (v / top) * INNER_H;

  return (
    <>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="chart-grid" />
          <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="chart-axis-text">{t}</text>
        </g>
      ))}
      <text
        transform={`rotate(-90) translate(${-(PAD.top + INNER_H / 2)} 13)`}
        textAnchor="middle"
        className="chart-axis-title"
      >
        {yTitle}
      </text>
    </>
  );
}

// data: [{ label, value, tip: ['Pamagat', 'detalye'] }]
export function LineChart({ data, yTitle = 'Appointments', ariaLabel }) {
  const [active, setActive] = useState(null);
  const { step, top } = axisScale(Math.max(0, ...data.map((d) => d.value)));

  const x = (i) => PAD.left + (data.length === 1 ? INNER_W / 2 : (i / (data.length - 1)) * INNER_W);
  const y = (v) => PAD.top + INNER_H - (v / top) * INNER_H;
  const baseline = PAD.top + INNER_H;

  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i)} ${y(d.value)}`).join(' ');
  const area = `${line} L${x(data.length - 1)} ${baseline} L${x(0)} ${baseline} Z`;
  const every = Math.ceil(data.length / 8); // hanggang walong label lang sa x-axis para hindi magsiksikan
  const colWidth = INNER_W / Math.max(data.length, 1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={ariaLabel}>
      <Axes top={top} step={step} yTitle={yTitle} />
      <path d={area} className="chart-area" />
      <path d={line} className="chart-line" />

      {data.map((d, i) => (
        <g key={i}>
          {(data.length <= 40 || active === i) && (
            <circle cx={x(i)} cy={y(d.value)} r={active === i ? 5.5 : 3.5} className="chart-dot" />
          )}
          {i % every === 0 && (
            <text x={x(i)} y={H - 18} textAnchor="middle" className="chart-axis-text">{d.label}</text>
          )}
          <rect
            x={x(i) - colWidth / 2}
            y={PAD.top}
            width={colWidth}
            height={INNER_H}
            fill="transparent"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onClick={() => setActive(active === i ? null : i)}
          >
            <title>{d.tip.join(' – ')}</title>
          </rect>
        </g>
      ))}

      {active !== null && data[active] && (
        <Tooltip x={x(active)} y={y(data[active].value)} lines={data[active].tip} />
      )}
    </svg>
  );
}

// data: [{ label, value, tip, highlight? }]
export function BarChart({ data, yTitle = 'Appointments', ariaLabel }) {
  const [active, setActive] = useState(null);
  const { step, top } = axisScale(Math.max(0, ...data.map((d) => d.value)));

  const slot = INNER_W / Math.max(data.length, 1);
  const barWidth = Math.min(slot * 0.62, 56);
  const y = (v) => PAD.top + INNER_H - (v / top) * INNER_H;
  const every = Math.ceil(data.length / 12);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={ariaLabel}>
      <Axes top={top} step={step} yTitle={yTitle} />

      {data.map((d, i) => {
        const cx = PAD.left + slot * i + slot / 2;
        const barTop = y(d.value);
        return (
          <g
            key={i}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onClick={() => setActive(active === i ? null : i)}
          >
            <rect x={cx - slot / 2} y={PAD.top} width={slot} height={INNER_H} fill="transparent" />
            <rect
              x={cx - barWidth / 2}
              y={barTop}
              width={barWidth}
              height={Math.max(PAD.top + INNER_H - barTop, 0)}
              rx="4"
              className={`chart-bar${d.highlight ? ' highlight' : ''}${active === i ? ' active' : ''}`}
            >
              <title>{d.tip.join(' – ')}</title>
            </rect>
            {d.value > 0 && (
              <text x={cx} y={barTop - 6} textAnchor="middle" className="chart-value-text">{d.value}</text>
            )}
            {i % every === 0 && (
              <text x={cx} y={H - 18} textAnchor="middle" className="chart-axis-text">{d.label}</text>
            )}
          </g>
        );
      })}

      {active !== null && data[active] && (
        <Tooltip x={PAD.left + slot * active + slot / 2} y={y(data[active].value)} lines={data[active].tip} />
      )}
    </svg>
  );
}

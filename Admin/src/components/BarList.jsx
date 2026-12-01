import '../surveyCharts.css';

const BarList = ({ items }) => {
  const max = Math.max(1, ...items.map((item) => item.total));
  const sum = items.reduce((total, item) => total + item.total, 0);

  if (items.length === 0) return <p className="bar-list-empty">No data.</p>;

  return (
    <ul className="bar-list">
      {items.map((item) => {
        const percent = sum ? Math.round((item.total / sum) * 1000) / 10 : 0;

        return (
          <li
            key={item.label}
            className={item.total > 0 && item.total === max ? 'top' : ''}
            title={`${item.label}: ${item.total} (${percent}%)`}
          >
            <span className="bar-list-name">{item.label}</span>
            <span className="bar-list-track">
              <span className="bar-list-fill" style={{ width: `${(item.total / max) * 100}%` }} />
            </span>
            <span className="bar-list-value">{item.total} · {percent}%</span>
          </li>
        );
      })}
    </ul>
  );
};

export default BarList;

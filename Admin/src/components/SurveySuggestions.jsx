import { useEffect, useState } from 'react';
import { getSurveySuggestions } from '../api.js';
import '../surveyAnalytics.css';

const NO_FILTERS = { from: '', to: '', search: '' };

const SurveySuggestions = () => {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const badRange = filters.from && filters.to && filters.from > filters.to;

  useEffect(() => {
    if (badRange) return;

    let ignore = false;
    setLoading(true);
    setError('');

    getSurveySuggestions(filters)
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((e) => {
        if (!ignore) setError(e.message || 'Unable to load the client suggestions.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [filters, badRange]);

  const changeFilter = (name, value) => {
    setFilters({ ...filters, [name]: value });
  };

  return (
    <section className="survey-summary">
      <h2>Client suggestions</h2>
      <p className="sub">Suggestions written by clients in the satisfaction survey.</p>

      <div className="survey-filters">
        <label>
          From
          <input type="date" value={filters.from} onChange={(e) => changeFilter('from', e.target.value)} />
        </label>

        <label>
          To
          <input type="date" value={filters.to} onChange={(e) => changeFilter('to', e.target.value)} />
        </label>

        <label>
          Search
          <input
            type="text"
            placeholder="Search suggestions"
            value={filters.search}
            onChange={(e) => changeFilter('search', e.target.value)}
          />
        </label>

        <button type="button" className="btn btn-light btn-sm" onClick={() => setFilters(NO_FILTERS)}>
          Clear filters
        </button>
      </div>

      {badRange && <div className="alert">The start date must not be later than the end date.</div>}
      {error && <div className="alert">{error}</div>}
      {loading && !data && <div className="card analytics-state">Loading suggestions...</div>}

      {data && data.total === 0 && (
        <div className="card analytics-state">
          <strong>No suggestions found.</strong>
          <p>Try a different period or search word.</p>
        </div>
      )}

      {data && data.total > 0 && (
        <div className="card">
          <p className="analytics-range"><strong>{data.total}</strong> suggestion(s)</p>

          {data.suggestions.map((item) => (
            <article key={item.id} className="suggestion-item">
              <small>{item.date}</small>
              <p>{item.suggestions}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default SurveySuggestions;
